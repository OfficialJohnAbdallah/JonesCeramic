const adminController = require("../controllers/adminController");
const express = require("express");
const router = express.Router();

const RestrictedApi = require("../auth/authentication");

router.post("/create", RestrictedApi, adminController.createAdmin);

router.post("/login", adminController.login);

router.delete("/logout", RestrictedApi, adminController.logout);

router.get("/me", RestrictedApi, adminController.getMe);

module.exports = router;