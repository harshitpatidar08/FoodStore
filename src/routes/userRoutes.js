const express = require("express");
const router = express.Router();

const {isAuth} = require("../middleware/authMiddleware");
const userController = require("../controllers/userController");


router.get("/profile" , isAuth,userController.getProfilePage);
router.get("/logout" , isAuth ,userController.logoutUser);
router.get("/coupons" , isAuth, userController.getCouponsPage);
router.get("/notifications", isAuth, userController.showNotifications);

// Delivery

router.get("/address", isAuth , userController.showAddressPage);
router.post("/save-address" , isAuth , userController.saveAddress);
router.post("/manageAddress" , isAuth, userController.updateAddress);

module.exports = router;