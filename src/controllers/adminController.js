const User = require("../models/user");
const Order = require("../models/order");
const bcrypt = require("bcrypt");
const restaurant = require("./restaurantController");
const moment = require("moment");

exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 🔹 Find admin only (not normal users)
    const admin = await User.findOne({ email, role: "admin" });
    if (!admin) return res.send("No admin found with this email.");

    // 🔹 Verify password
    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.send("Invalid password.");

    // 🔹 Set session and redirect
    req.session.user = admin;
    console.log(" Admin logged in:", admin.name);
    res.redirect("/restaurants");
  } catch (err) {
    console.error(" Admin login error:", err);
    res.status(500).send("Internal Server Error");
  }
};

exports.viewAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId")
      .populate("items.menuItemId");

    res.render("adminOrders", { orders, User: req.session.user });
  } catch (err) {
    console.error("Error loading orders:", err);
    res.status(500).send("Server Error");
  }
};



exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const updatedOrder = await Order.findByIdAndUpdate(orderId,{ status },{ new: true });

    if (!updatedOrder) {
      return res.status(404).send("Order not found");
    }

    if(req.io) {
      req.io.emit("orderStatusUpdated" , {
        orderId,
        status,
      });
    }

    await User.findByIdAndUpdate(updatedOrder.userId, {
      $push: {
        notifications: {
          message: `Your order ${updatedOrder._id.toString().slice(0,8)} is now "${status}".`,
          read: false
        }
      }
    });

    console.log("Order status updated to:", updatedOrder.status);
    res.redirect("/admin/orders");
  } catch (err) {
    console.error("Error updating order status:", err);
    res.status(500).send("Error updating order status");
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    // Total Sales & Orders
    const totalStats = await Order.aggregate([
      { $group: { _id: null, totalSales: { $sum: "$finalAmount" }, totalOrders: { $sum: 1 } } }
    ]);

    // Restaurant-wise sales
    const restaurantSales = await Order.aggregate([
      {
        $lookup: {
          from: "restaurants",
          localField: "items.menuItemId",
          foreignField: "_id",
          as: "restaurantData"
        }
      },
      { $unwind: "$restaurantData" },
      { $group: { _id: "$restaurantData.name", totalSales: { $sum: "$finalAmount" }, totalOrders: { $sum: 1 } } },
      { $sort: { totalSales: -1 } }
    ]);

    // Identify colors for chart: top=green, low=red, rest=teal
    const salesValues = restaurantSales.map(r => r.totalSales);
    const maxSales = Math.max(...salesValues);
    const minSales = Math.min(...salesValues);

    const restaurantChartData = restaurantSales.map(r => {
      let color = 'rgba(0, 201, 167, 0.7)'; // default teal
      if (r.totalSales === maxSales) color = 'rgba(40, 167, 69, 0.8)'; // green
      if (r.totalSales === minSales) color = 'rgba(220, 53, 69, 0.8)'; // red
      return { name: r._id, sales: r.totalSales, color };
    });

    // Monthly sales (last 6 months)
    const sixMonthsAgo = moment().subtract(5, "months").startOf("month").toDate();
    const monthlySales = await Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } }, totalSales: { $sum: "$finalAmount" } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const monthlyChartData = monthlySales.map(m => ({ label: `${m._id.month}-${m._id.year}`, sales: m.totalSales }));

    res.render("restaurantReports", {
      totalSales: totalStats[0]?.totalSales || 0,
      totalOrders: totalStats[0]?.totalOrders || 0,
      restaurantStats: restaurantSales,
      topRestaurants: restaurantSales.slice(0, 3),
      lowRestaurants: restaurantSales.slice(-3),
      restaurantChartData,
      monthlyChartData
    });

  } catch (err) {
    console.error("Analytics Error:", err);
    res.status(500).send("Internal Server Error");
  }
};