const mongoose = require("mongoose");


const menuSchema = new mongoose.Schema({
    restaurantId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Restaurant",
        required : true,
    },
    name : {
        type : String,
        required : true,
    },
    price : {
        type : Number,
        required : true,
    },
    description : {
        type : String,
        default : "default-food.jpg",
    },
    image :{
        type : String,
    },
});

const Menu = mongoose.model("menu" , menuSchema);
module.exports = Menu;