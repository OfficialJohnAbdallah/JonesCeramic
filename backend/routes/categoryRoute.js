
const express = require("express");
const categoryController = require("../controllers/categoryController");
const uploadCategoryLogo = require("../middleware/uploadCategoryLogo");
const RestrictedApi = require("../auth/authentication")
const router = express.Router();

router.get("/", categoryController.getCategory); // working //in use 
router.get("/page/:page/limit/:limit",categoryController.getCatByPag); // working //in use 
router.post("/createCategory", uploadCategoryLogo, RestrictedApi, categoryController.createCategory);
router.delete("/:catId", RestrictedApi, categoryController.deleteCatById);
module.exports = router;