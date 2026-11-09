const galleryController = require("../controllers/galleryController");
const express = require("express");
const router = express.Router();
const selectGalleryUpload = require("../middleware/selectGalleryUpload");
const RestrictedApi =  require("../auth/authentication");
/*#################################### ADMIN SIDE ROUTING ############################ */
router.post("/createGallery/:component", RestrictedApi, selectGalleryUpload, galleryController.createGallery);

/*#################################### CLIENT SIDE ROUTING ############################ */
router.get("/:component/:componentId", galleryController.getImages); //working

module.exports = router;    