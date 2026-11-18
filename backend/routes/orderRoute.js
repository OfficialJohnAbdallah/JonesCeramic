
const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");

const cartSession = require("../middleware/cartSession");
const orderSession = require("../middleware/orderSession");

// Checkout requires a cart session.
router.post(
    "/checkout",
    cartSession,
    orderController.checkout
);

// Tracking routes require an order session.
router.get(
    "/myOrders",
    orderSession,
    orderController.myOrders
);

router.get(
    "/:id",
    orderSession,
    orderController.getOrder
);

router.patch(
    "/:id/cancel",
    orderSession,
    orderController.cancelOrder
);

module.exports = router;
