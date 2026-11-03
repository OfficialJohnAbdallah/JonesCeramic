const adminController = require("../controllers/adminController");
const express = require("express");
const router = express.Router();
const RestrictedApi = require("../auth/authentication");
const uploadCategoryLogo = require("../middleware/uploadCategoryLogo");
const categoryController = require("../controllers/categoryController");

/* ADMIN SIDE ROUTING */
router.post("/create-category", RestrictedApi, uploadCategoryLogo, categoryController.createCategory);

/* CLIENT SIDE ROUTING */
router.post("/create", RestrictedApi, adminController.createAdmin);

router.post("/login", adminController.login);

router.delete("/logout", RestrictedApi, adminController.logout);

router.get("/me", RestrictedApi, adminController.getMe);

module.exports = router;