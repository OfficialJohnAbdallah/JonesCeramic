
const express = require("express");
const categoryController = require("../controllers/categoryController");

const router = express.Router();

router.get("/", categoryController.getCategory); // working //in use 
router.get("/page/:page/limit/:limit",categoryController.getCatByPag); // working //in use 
module.exports = router;