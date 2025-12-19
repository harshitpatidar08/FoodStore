// controllers/cartController.js
const Cart = require("../models/cart");
const Menu = require("../models/menuItem");

exports.addToCart = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    const { menuItemId } = req.body;

    if (!userId) return res.redirect("/login");

    const menuItem = await Menu.findById(menuItemId);
    if (!menuItem) return res.status(404).send("Menu item not found");

    // Find or create cart
    let cart = await Cart.findOne({ userId });
    if (!cart) cart = new Cart({ userId, items: [], totalAmount: 0 });

    // Check if item exists
    const existingItem = cart.items.find(i => i.menuItemId.toString() === menuItemId);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.items.push({
        menuItemId: menuItem._id,
        name: menuItem.name,      // store name
        price: menuItem.price,    // store price
        quantity: 1
      });
    }

    // Update totalAmount
    cart.totalAmount = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    await cart.save();
    res.redirect("/cart");
  } catch (err) {
    console.error("Error adding to cart:", err);
    res.status(500).send("Error adding to cart");
  }
};


exports.getCart = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    if (!userId) return res.redirect("/login");

    // Populate menuItemId to get name & price
    let cart = await Cart.findOne({ userId }).populate("items.menuItemId");

    if (!cart) {
      return res.render("cart", { cart: { items: [], totalAmount: 0 }, user: req.session.user });
    }

    // Map items to include name & price
    const cartItems = cart.items
  .filter(i => i.menuItemId) // skip null references
  .map(i => ({
    _id: i._id,
    name: i.menuItemId.name,
    price: i.menuItemId.price,
    quantity: i.quantity
  }));


    // Calculate total
    const totalAmount = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    res.render("cart", { cart: { items: cartItems, totalAmount }, user: req.session.user });
  } catch (err) {
    console.error("Error loading cart:", err);
    res.status(500).send("Error loading cart");
  }
};


exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    const itemId = req.params.id;

    let cart = await Cart.findOne({ userId });
    if (!cart) return res.redirect("/cart");

    cart.items = cart.items.filter(i => i._id.toString() !== itemId);

    // Update total
    cart.totalAmount = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    await cart.save();
    res.redirect("/cart");
  } catch (err) {
    console.error("Error removing item:", err);
    res.status(500).send("Error removing item");
  }
};

//  INCREASE THE MENUITEM

exports.incrementItem = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    const itemId = req.params.id;

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.redirect("/cart");

    const item = cart.items.find(i => i._id.toString() === itemId);
    if (item) {
      item.quantity += 1;
    }

    // Update totalAmount
    cart.totalAmount = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    await cart.save();
    res.redirect("/cart");
  } catch (err) {
    console.error("Error incrementing item:", err);
    res.status(500).send("Error updating cart");
  }
};

exports.decrementItem = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    const itemId = req.params.id;

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.redirect("/cart");

    const item = cart.items.find(i => i._id.toString() === itemId);
    if (item) {
      item.quantity -= 1;

      // Remove if quantity reaches 0
      if (item.quantity <= 0) {
        cart.items = cart.items.filter(i => i._id.toString() !== itemId);
      }
    }

    // Update totalAmount
    cart.totalAmount = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    await cart.save();
    res.redirect("/cart");
  } catch (err) {
    console.error("Error decrementing item:", err);
    res.status(500).send("Error updating cart");
  }
};
