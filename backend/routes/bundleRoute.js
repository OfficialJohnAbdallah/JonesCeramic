const bundleController = require("../controllers/bundleController");
const uploadBundleLogo = require("../middleware/uploadBundleLogo");
const RestrictedApi = require("../auth/authentication");
const express = require("express");
const router = express.Router();

router.get("/",bundleController.getBundles);
router.post("/createBundle", RestrictedApi, uploadBundleLogo, bundleController.createBundle);
router.put("/update/:id",RestrictedApi, bundleController.updateBundle);
router.delete("/:bundleId", RestrictedApi, bundleController.deleteBundleById);
module.exports = router;