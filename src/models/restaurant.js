const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema({
  
    name: {
        type: String,
        required: true,
    },
    cuisine: {
        type : String,
        required : true,
    },
    location : {
        type : String,
        required : true,
    },
    rating : {
        type : Number,
        default : 0,
    },
    image :{
        type : String,
    },
    
});

const Restaurant = mongoose.model("restaurant" , restaurantSchema)
module.exports = Restaurant;