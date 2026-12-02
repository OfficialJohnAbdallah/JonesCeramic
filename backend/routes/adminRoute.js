const adminController = require("../controllers/adminController");
const express = require("express");
const router = express.Router();

const RestrictedApi = require("../auth/authentication");

router.post("/create", RestrictedApi, adminController.createAdmin);

router.post("/login", adminController.login);

router.delete("/logout", RestrictedApi, adminController.logout);

router.get("/me", RestrictedApi, adminController.getMe);

// Protected order-management endpoints.
router.get("/orders", RestrictedApi, adminController.getOrders);
router.get("/orders/:id", RestrictedApi, adminController.getOrderDetails);
router.patch("/orders/:id/status", RestrictedApi, adminController.updateOrderStatus);

module.exports = router;