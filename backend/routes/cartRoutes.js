const express = require("express");
const router = express.Router();

const cartController = require("../controllers/cartController");
const cartSession = require("../middleware/cartSession");

// Every cart request initializes or restores the visitor's cart
router.use(cartSession);

router.get("/", cartController.getCart);// working

router.post("/add", cartController.addToCart);//working

router.patch("/item/:itemId", cartController.updateCartItem);

router.delete("/item/:itemId", cartController.removeFromCart);

router.delete("/clear", cartController.clearCart);

module.exports = router;