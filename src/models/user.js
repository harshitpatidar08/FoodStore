const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const passport = require("passport");
// const password = require("password");


const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        unique: true,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        default: "user"
    },
    notifications: [
        {
            message: {
                type: String,
                required: true,
            },
            read: {
                type: Boolean,
                default: false,
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        },
    ],
    address: [
        {
            name: {
                type: String,
                required: true,
            },
            mobile: {
                type: String,
                required: true,
            },
            pincode: {
                type: String,
                required: true,
            },
            locality: {
                type: String,
                required: true,
            },
            addressLine: {
                type: String,
                required: true,
            },
            city: {
                type: String,
                required: true,
            },
            state: {
                type: String,
                required: true,
            },
            state: {
                type: String,
                required: true,
            },
            landmark: {
                type: String,
                required: true,
            },
            altPhone: {
                type: String,
                required: true,
            },
            addressType: {
                type: String,
                required: true,
                enum: [
                    "Home", "Work"
                ],
            },
        }
    ]
});



userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
})

// compare helper
userSchema.methods.comparePassword = function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);
module.exports = User;