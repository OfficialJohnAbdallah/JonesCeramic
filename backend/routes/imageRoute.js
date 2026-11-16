const imageSystem = require("../controllers/imageSystem");
const express = require("express");
const RestrictedApi = require("../auth/authentication");
const router = express.Router();
const { uploadItemLogo } = require("../middleware/uploadItemLogo");

router.put("/changeCompLogo", uploadItemLogo, imageSystem.changeLogo);
router.delete("/deleteGalleryImages", imageSystem.deleteGalleryImages);
module.exports = router;
