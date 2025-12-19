const express = require("express");
const router = express.Router();
// const session = require("express-session");
const{registerUser , loginUser}= require("../controllers/authController");
const { isAuth } = require('../middleware/authMiddleware');

router.get("/register", (req, res) => res.render("register"));
router.post("/register", registerUser);

router.get("/login", (req, res) => res.render("login"));
router.post("/login", loginUser);

// dashboard (requires login)

router.get("/dashboard" , isAuth , (req  , res) => {
   res.render("dashboard" , {user : req.session.user});
});




module.exports = router;