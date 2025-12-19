const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
require('dotenv').config();
const connectDB = require('./db');
const path = require("path");

connectDB();

// Middlewares

app.use(express.json());
app.use(express.urlencoded({extended : true}))


// EJS setup

app.set("view engine" , "ejs");
app.set("views" , path.join(__dirname , "views"));
app.use(express.static(path.join(__dirname,"public")));

// Session (store in MongoDB so sessions persist across restarts)
app.use(session({
  name: 'foodapp.sid',
  secret: process.env.SESSION_SECRET || 'change_this_secret',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
  cookie: { httpOnly: true, maxAge: 14 * 24 * 60 * 60 * 1000 } // 14 days
}));

// pass logged in user to all views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
    res.locals.showSearchBar = false;   // default
  next();
});

app.use((req, res, next) => {
  req.io = io;
  next();
});

// Home route
app.get("/" , (req , res) => {
    res.render("welcome",{ user: req.session.user || null });
});


// Import the routes
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const cartRoutes = require("./routes/cartRoutes");
const userRoutes = require("./routes/userRoutes");
const orderHistoryRoutes = require("./routes/orderHistoryRoutes");


// Use Routes
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use('/restaurants', restaurantRoutes);
app.use('/cart' , cartRoutes);
app.use('/user', userRoutes);
app.use("/" , orderHistoryRoutes);



const PORT = process.env.PORT || 5000;
http.listen(PORT , () => {
console.log("server is running on PORT 5000");
});