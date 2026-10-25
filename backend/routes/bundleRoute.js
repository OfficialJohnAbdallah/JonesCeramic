const bundleController = require("../controllers/bundleController");

const express = require("express");
const router = express.Router();

router.get("/",bundleController.getBundles);

module.exports = router;