const express = require("express");
const router = express.Router();
const {updateOrderStatus , viewAllOrders , getAnalytics} = require("../controllers/adminController");
const { isAuth, isAdmin } = require("../middleware/authMiddleware");
const { showAddForm, addRestaurant } = require("../controllers/restaurantController");

// ✅ Admin Dashboard
router.get("/dashboard", isAuth, isAdmin, (req, res) => {
  res.render("adminDashboard", { user: req.session.user });
});

// ✅ Add Restaurant Page
router.get("/restaurants/add", isAuth, isAdmin, showAddForm);

// ✅ Add Restaurant Handler
router.post("/restaurants/add", isAuth, isAdmin, addRestaurant);

// Update order details
router.get("/orders", isAuth, isAdmin, viewAllOrders);
router.post("/order/:orderId", isAuth, isAdmin, updateOrderStatus);

// Analitycs and performance of restaurants

router.get("/analytics", isAuth , isAdmin, getAnalytics);


module.exports = router;
