
const express = require("express");
const categoryController = require("../controllers/categoryController");
const uploadCategoryLogo = require("../middleware/uploadCategoryLogo");
const router = express.Router();

router.get("/", categoryController.getCategory); // working //in use 
router.get("/page/:page/limit/:limit",categoryController.getCatByPag); // working //in use 
router.post("/createCategory", uploadCategoryLogo ,categoryController.createCategory);
module.exports = router;