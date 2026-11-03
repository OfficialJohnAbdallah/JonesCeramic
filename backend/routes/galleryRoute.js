const galleryController = require("../controllers/galleryController");
const express = require("express");
const router = express.Router();
const  uploadGalleryImages  = require("../middleware/uploadGalleryImages");
const RestrictedApi =  require("../auth/authentication");
/*#################################### ADMIN SIDE ROUTING ############################ */
router.post("/createGallery", RestrictedApi, uploadGalleryImages, galleryController.createGallery);

/*#################################### CLIENT SIDE ROUTING ############################ */
router.get("/:component/:componentId", galleryController.getImages); //working

module.exports = router;