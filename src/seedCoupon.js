const mongoose = require("mongoose");
const Coupon = require("./Models/coupon");
const connectDB = require("./db");



mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch(err => console.error("❌ MongoDB connection error:", err));
       
const coupons = [
  {
    code: "WELCOME50",
    discountPercent: 50,   
    description: "50% off for first order",
    usedBy: []
  },
  {
    code: "FREEDINE",
    discountPercent: 10,   
    description: "10% off on orders above ₹499",
    minOrderAmount: 499,
    usedBy: []
  },
  {
    code: "MEAL10",
    discountPercent: 10, 
    description: "10% off on any meal",
    usedBy: []
  }
];

async function seedCoupons() {
  try {
    await Coupon.deleteMany({}); // clear old coupons
    await Coupon.insertMany(coupons);
    console.log("✅ Coupons added successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error adding coupons:", err);
    process.exit(1);
  }
}

seedCoupons();