// controllers/checkoutController.js
const Cart = require("../models/cart");
const Order = require("../models/order");
const Coupon = require("../models/coupon");
const User = require("../models/user");


const computeSubtotal = (cart) =>
  cart.items.reduce((sum, i) => sum + (i.menuItemId.price || 0) * (i.quantity || 0), 0);

// -------------------- Show Checkout Page --------------------
exports.showCheckOutPage = async (req, res) => {
  try {
    const userId = req.session.user.id;

    // Fetch cart data
    const cart = await Cart.findOne({ userId }).populate("items.menuItemId");

    if (!cart || cart.items.length === 0) {
      req.session.discountAmount = 0;
      req.session.appliedCoupon = null;
      return res.render("checkout", { cart: null });
    }

    // Fetch user address directly from database
    const user = await User.findById(userId).lean();
    const prefillAddress = user?.address || [];

    const totalAmount = computeSubtotal(cart);
    const discountAmount = req.session.appliedCoupon ? (req.session.discountAmount || 0) : 0;
    const couponMessage = req.session.couponMessage || null;
    const couponSuccess = req.session.couponSuccess || false;

    res.render("checkout", {
      cart: {
        items: cart.items,
        totalAmount,
        discountAmount,
        appliedCoupon: req.session.appliedCoupon || null,
        couponMessage,
        couponSuccess,
      },
      prefillAddress,
      selectedPayment: req.session.selectedPayment || "",
    });

    // clear one-time messages
    req.session.couponMessage = null;
    req.session.couponSuccess = null;
  } catch (error) {
    console.error("Error loading checkout page:", error);
    res.status(500).send("Server error");
  }
};


// -------------------- Apply Coupon --------------------
exports.applyCoupon = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const couponCodeRaw = (req.body.couponCode || "").toString().trim();
    if (!couponCodeRaw) {
      req.session.couponMessage = "Please enter a coupon code.";
      req.session.couponSuccess = false;
      req.session.discountAmount = 0;
      req.session.appliedCoupon = null;
      return res.redirect("/cart/checkout");
    }

    const couponCode = couponCodeRaw.toUpperCase();

    const cart = await Cart.findOne({ userId }).populate("items.menuItemId");
    if (!cart || cart.items.length === 0) {
      req.session.couponMessage = "Cart is empty.";
      req.session.couponSuccess = false;
      req.session.discountAmount = 0;
      req.session.appliedCoupon = null;
      return res.redirect("/cart/checkout");
    }

    const totalAmount = computeSubtotal(cart);

    const coupon = await Coupon.findOne({ code: couponCode });
    if (!coupon) {
      req.session.couponMessage = "Invalid coupon code.";
      req.session.couponSuccess = false;
      req.session.discountAmount = 0;
      req.session.appliedCoupon = null;
      return res.redirect("/cart/checkout");
    }

    // already used?
    if (coupon.usedBy && coupon.usedBy.includes(userId)) {
      req.session.couponMessage = "Coupon already used.";
      req.session.couponSuccess = false;
      req.session.discountAmount = 0;
      req.session.appliedCoupon = null;
      return res.redirect("/cart/checkout");
    }

    // Determine discount rules (add new rules here if needed).
    let discount = 0;
    if (coupon.code === "WELCOME50") {
      discount = totalAmount * 0.5;
    } else if (coupon.code === "FREEDINE") {
      if (totalAmount >= 499) discount = totalAmount * 0.1;
      else {
        req.session.couponMessage = "FREEDINE requires minimum ₹499 cart.";
        req.session.couponSuccess = false;
        req.session.discountAmount = 0;
        req.session.appliedCoupon = null;
        return res.redirect("/cart/checkout");
      }
    } else if (coupon.code === "MEAL10") {
      discount = totalAmount * 0.1;
    } else {
      // fallback for unknown rule
      req.session.couponMessage = "Coupon not applicable.";
      req.session.couponSuccess = false;
      req.session.discountAmount = 0;
      req.session.appliedCoupon = null;
      return res.redirect("/cart/checkout");
    }

    // Round discount to 2 decimals (optional).
    discount = Math.round(discount * 100) / 100;

    // Save to session
    req.session.appliedCoupon = coupon.code;
    req.session.discountAmount = discount;
    req.session.couponMessage = `Coupon applied! You saved ₹${discount}`;
    req.session.couponSuccess = true;

    return res.redirect("/cart/checkout");
  } catch (error) {
    console.error("Error applying coupon:", error);
    req.session.couponMessage = "Error applying coupon.";
    req.session.couponSuccess = false;
    req.session.discountAmount = 0;
    req.session.appliedCoupon = null;
    return res.redirect("/cart/checkout");
  }
};

// -------------------- Place Order --------------------
exports.placeOrder = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { address, paymentMethod } = req.body;

    const cart = await Cart.findOne({ userId }).populate("items.menuItemId");
    if (!cart || cart.items.length === 0) {
      // ensure sessions cleared
      req.session.discountAmount = 0;
      req.session.appliedCoupon = null;
      return res.redirect("/cart");
    }

    const subtotal = computeSubtotal(cart);

    const discount = req.session.appliedCoupon ? (req.session.discountAmount || 0) : 0;
    const appliedCouponCode = req.session.appliedCoupon || null;
    const finalAmount = Math.round((subtotal - discount) * 100) / 100;

    // Server-side validation: ensure coupon still valid and mark used.
    if (appliedCouponCode) {
      const coupon = await Coupon.findOne({ code: appliedCouponCode });
      if (coupon) {
        if (!coupon.usedBy) coupon.usedBy = [];
        if (!coupon.usedBy.includes(userId)) {
          coupon.usedBy.push(userId);
          await coupon.save();
        }
      } else {
        // coupon disappeared — fallback.
        // we still create order with discount as 0 to be safe.
      }
    }

    const newOrder = new Order({
      userId,
      items: cart.items.map((i) => ({
        menuItemId: i.menuItemId._id,
        quantity: i.quantity || 1,
      })),
      totalAmount: subtotal,
      discount,
      finalAmount,
      appliedCoupon: appliedCouponCode,
      address,
      paymentMethod : "Online" ? "Online" : "COD",
    });

    await newOrder.save();

    // remove cart
    await Cart.deleteOne({ userId });

    await User.findByIdAndUpdate(userId, {
      $push: {
        notifications: {
          message: `Your order ${newOrder._id.toString().slice(0,8)} has been placed successfully!`,
          read: false
        }
      }
    });

    // Clear coupon session only AFTER order creation (so data is persisted).
    req.session.discountAmount = 0;
    req.session.appliedCoupon = null;

    // If online, keep finalAmount in session to pass to mock pay page (optional).
    if (paymentMethod === "Online") {
      req.session.finalAmount = finalAmount;
      return res.redirect(`/cart/checkout/mock-pay/${newOrder._id}`);
    }

    // COD: completed immediately.
    return res.render("order-success", {
      user: req.session.user,
      order: newOrder,
      message: "Order placed successfully with Cash on Delivery!",
    });
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).send("Server error");
  }
};

// -------------------- Mock Payment Page --------------------
exports.mockPaymentPage = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = await Order.findById(orderId).populate("items.menuItemId");
    if (!order) return res.status(404).send("Order not found");

    // finalAmount can be stored in session (from placeOrder) or taken from DB.
    const finalAmount = typeof req.session.finalAmount !== "undefined" ? req.session.finalAmount : order.finalAmount;

    return res.render("mock-pay", {
      user: req.session.user,
      order,
      finalAmount,
    });
  } catch (err) {
    console.error("Error loading mock payment page:", err);
    res.status(500).send("Error showing payment page");
  }
};

// -------------------- Mock Payment Success --------------------
exports.mockPaymentSuccess = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).send("Order not found");

    // mark payment success
    order.status = "Payment Successful";
    await order.save();

    // clear session final amount (safe)
    req.session.finalAmount = 0;

    return res.render("order-success", {
      user: req.session.user,
      order,
      message: "Payment completed successfully!",
    });
  } catch (err) {
    console.error("Error during mock payment success:", err);
    res.status(500).send("Error completing payment");
  }
};
