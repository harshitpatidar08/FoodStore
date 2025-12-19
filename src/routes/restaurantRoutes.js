const express = require('express');
const router = express.Router();
const rc = require('../controllers/restaurantController');
const { isAuth, isAdmin } = require('../middleware/authMiddleware');
const {viewMenu , addMenuItem} = require("../controllers/restaurantController");

// public: list
router.get('/', rc.getAllRestaurants);
router.get('/search' , rc.searchRestaurants);

// admin-only
router.get('/add', isAuth, isAdmin, rc.showAddForm);
router.post('/add', isAuth, isAdmin, rc.addRestaurant);

router.get('/edit/:id', isAuth, isAdmin, rc.showEditForm);
router.post('/edit/:id', isAuth, isAdmin, rc.updateRestaurant);

router.get('/delete/:id', isAuth, isAdmin, rc.deleteRestaurant);

// Menu 
 router.get("/:id/menu", isAuth, viewMenu);
 router.post("/:id/menu/add" , isAuth, isAdmin, addMenuItem);

module.exports = router;
