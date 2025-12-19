const Order = require("../models/order");

exports.showMyOrders = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const orders = await Order.find({ userId })
      .populate("items.menuItemId")
      .sort({ createdAt: -1 });

    res.render("myOrders", { user: req.session.user, orders });
  } catch (err) {
    console.error("Error loading orders:", err);
    res.status(500).send("Server Error");
  }
};

exports.trackOrderPage = async(req,res) => {
  try {
    const {orderId} = req.params;
    const order = await Order.findById(orderId);

    if(!order) 
      return res.status(404).send("order not found");

    res.render("order-track" , {order});
  } catch(err) {
    console.error(err);
    res.status(500).send("Error loading tracking page");
  }
};

