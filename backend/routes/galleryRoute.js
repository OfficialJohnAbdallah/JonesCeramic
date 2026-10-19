const galleryController = require("../controllers/galleryController");
const express = require("express");
const router = express.Router();

/*#################################### ADMIN SIDE ROUTING ############################ */
router.post("/createGallery", galleryController.createGallery);

/*#################################### CLIENT SIDE ROUTING ############################ */
router.get("/getGallery/:itemId", galleryController.getImages); //working

module.exports = router;