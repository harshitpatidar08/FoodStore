const User = require("../models/user");
const bcrypt = require("bcrypt");

exports.registerUser = async (req, res) => {
  console.log("req.body received:", req.body);

  const { fullName, email, password } = req.body;

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.send("user already exists");
    }

    const user = new User({
      name: fullName,
      email,
      password,
    });

    await user.save();
    console.log("Hashed password:", user.password);

    res.redirect("/login");

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).send(err.message);
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.render("login", { error: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.render("login", { error: "Invalid email or password" });
    }

    // ✅ Store session info
    req.session.user = {
      id: user._id,
      name: user.name,
      role: user.role, // 'admin' or 'user'
    };

    // ✅ Redirect according to role
    if (user.role === "admin") {
      return res.redirect("/admin/dashboard");
    } else {
      return res.redirect("/restaurants");
    }

  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};
