const express = require("express");
const router = express.Router();

const {isAuth} = require("../middleware/authMiddleware");
const cartController = require("../controllers/cartController");
const checkoutController = require("../controllers/checkoutController");



router.post("/add" , isAuth, cartController.addToCart);
router.get("/" , isAuth ,cartController.getCart);
router.get("/remove/:id" , isAuth, cartController.removeFromCart);
router.post("/increment/:id", isAuth, cartController.incrementItem);
router.post("/decrement/:id", isAuth, cartController.decrementItem);

router.get('/checkout', isAuth, checkoutController.showCheckOutPage);
router.post('/checkout', isAuth, checkoutController.placeOrder);
router.post("/checkout/apply-coupon", isAuth, checkoutController.applyCoupon);
router.get('/checkout/mock-pay/:orderId', isAuth, checkoutController.mockPaymentPage);
router.post('/checkout/mock-pay/:orderId/success', isAuth, checkoutController.mockPaymentSuccess);

module.exports = router;