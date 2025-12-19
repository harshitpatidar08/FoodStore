const Restaurant = require("../models/restaurant");
const Menu = require("../models/menuItem");

exports.getAllRestaurants = async (req, res) => {
    const restaurants = await Restaurant.find({});

    res.render("restaurant-list", {
        user: req.session.user,
        restaurants,
        showSearchBar: true,   // ⭐ show search bar on this page
        query: ""
    });
};

exports.searchRestaurants = async (req, res) => {
    const q = req.query.search ? req.query.search.trim() : "";

      if (q === "") {
        return res.redirect("/restaurants");
    }

    const filter = q === "" ? {} : {
        $or: [
            { name: { $regex: q, $options: "i" } },
            { cuisine: { $regex: q, $options: "i" } },
            { location: { $regex: q, $options: "i" } }
        ]
    };

    const restaurants = await Restaurant.find(filter);

    res.render("search-restaurants", {
        user: req.session.user,
        restaurants,
        query: q,           
        showSearchBar: true   
    });
};


exports.showAddForm = (req, res) => {
  res.render('add-restaurant', { user: req.session.user });
};


// ✅ Handle Add Restaurant Submission
exports.addRestaurant = async (req, res) => {
  try {
    const { name, cuisine, location, rating, image } = req.body;

    const restaurant = new Restaurant({
      name,
      cuisine,
      location,
      rating,
      image,
    });

    // restaurant.image = req.body.image;
    await restaurant.save();
    res.redirect("/admin/dashboard");
  } catch (error) {
    console.error("Error adding restaurant:", error);
    res.status(500).send("Failed to add restaurant");
  }
};

exports.showEditForm = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).send('Not found');
    res.render('edit-restaurant', { restaurant, user: req.session.user });
  } catch (err) { 
    console.error(err);
    res.status(500).send('Error');
  }
};

exports.updateRestaurant = async (req, res) => {
  try {
    const { name, cuisine, location, rating } = req.body;
    await Restaurant.findByIdAndUpdate(req.params.id, { name, cuisine, location, rating });
    res.redirect('/restaurants');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating');
  }
};

exports.deleteRestaurant = async (req, res) => {
  try {
    await Restaurant.findByIdAndDelete(req.params.id);
    res.redirect('/restaurant');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting');
  }
};


// FOR MENU
  
exports.viewMenu = async(req ,res) => {
    try{
        const restaurant = await Restaurant.findById(req.params.id);
        const menuItems = await Menu.find({restaurantId : req.params.id});
        res.render("menu" , {restaurant , menuItems , user : req.session.user});
    } catch(err) {
        console.log(err);
        res.status(500).send("Error loading menu");
    }
};


// SHOW ADD MENU FOR ADMIN ONLY 

exports.addMenuItem = async(req ,res) => {
    try{
        const restaurantId = req.params.id;
        const {name , description , image , price} = req.body;
    
    await Menu.create({
        restaurantId,
        name,
        description,
        price,
        image,
    });
    res.redirect(`/restaurants/${restaurantId}/menu`);
} catch(err) {
    console.log("error adding menu item", err);
    res.status(500).send("error adding menu item");
}
};
