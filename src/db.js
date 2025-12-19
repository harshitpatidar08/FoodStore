const mongoose = require("mongoose");
require("dotenv").config();


const connectDB = async () => {
  try {
    console.log("📦 MONGO_URI from env:", process.env.MONGO_URI);
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is undefined!");

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected Successfully");
  } catch (err) {
    console.error("❌ MongoDB Connection Failed:", err.message);
    process.exit(1);
  }
}; 

module.exports = connectDB;




