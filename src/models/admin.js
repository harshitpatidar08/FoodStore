const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const adminSchema = new mongoose.Schema({

    name : {
        type : String,
        required :true
    },
    email : {
        type : String,
        required : true,
    },
    email : {
        type : String,
        unique : true,
        required : true
    },
    role : {
        type : String,
        default : "admin"
    }
});

adminSchema.pre("save" , async function (next) {
    if(!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password , 10);
    next();
});

const Admin = mongoose.model("admin" , adminSchema)
module.exports = Admin;