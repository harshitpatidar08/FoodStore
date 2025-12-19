const User = require("../models/user");
const Order = require("../models/order");


exports.getProfilePage = async (req, res) => {

  try {
    const userId = req.session.user.id;

    const user = await User.findById(userId);

    const orders = await Order.find({ userId }).sort({ createdAt: -1 });

    res.render("profile", {
      user,
      orders
    });
  } catch (err) {
    console.error("Error loading profile page:", err);
    res.status(500).send("Error loading profile");
  }
}; 

// controllers/userController.js (partial)
exports.showNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id).lean();
    const notifications = (user && user.notifications) ? user.notifications.slice().reverse() : [];
    res.render("notifications", {
      user,
      notifications
    });
  } catch (err) {
    console.error("Error loading notifications:", err);
    res.status(500).send("Server Error");
  }
};



exports.logoutUser = (req, res) => {
  req.session.destroy(err => {
    if (err)
      console.error("Logout error", err);
    res.clearCookie("foodapp.sid");
    return res.redirect("/")
  });
};

exports.getCouponsPage = (req, res) => {
  const coupons = [
    { code: "WELCOME50", discount: "50% off for first order" },
    { code: "FREEDINE", discount: "Flat 10% off on orders above ₹499" },
    { code: "MEAL10", discount: "10% off on any meal" },
  ];
  res.render("coupons", { user: req.session.user, coupons });
};


exports.showAddressPage = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id).lean();

    // Since address is an array, pick the first saved address if it exists
    const userAddress = (user && user.address && user.address.length > 0)
      ? user.address[0]
      : {};

    res.render("manageAddress", {
      user,
      userAddress,
      message: null
    });

  } catch (error) {
    console.error("Error showing address page:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.saveAddress = async (req, res) => {
  try {
    const { name, mobile, pincode, locality, addressLine, city, state, landmark, altPhone, addressType } = req.body;

    await User.findByIdAndUpdate(req.session.user.id, {
      address: { name, mobile, pincode, locality, addressLine, city, state, landmark, altPhone, addressType }
    })
    res.redirect("/user/profile");
  } catch (error) {
    console.error("Error saving address:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.updateAddress = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { location } = req.body;
    await User.findByIdAndUpdate(userId, { location });
    req.session.user.location = location;

    res.render('manageAddress', {
      user: req.session.user,
      message: "Address updated successfully!"
    });
  } catch (err) {
    console.error(err);
    res.render('manageAddress', {
      user: req.session.user,
      message: "Something went wrong, please try again."
    });
  }
};