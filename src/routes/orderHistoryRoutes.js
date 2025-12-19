const express = require("express");
const router = express.Router();
const { isAuth } = require("../middleware/authMiddleware");
const { showMyOrders , trackOrderPage } = require("../controllers/orderHistoryController");

router.get("/my-orders", isAuth, showMyOrders);
router.get("/order-track/:orderId" ,isAuth ,trackOrderPage);


module.exports = router;
