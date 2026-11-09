const uploadGalleryImages = require("./uploadGalleryImages");
const uploadBundleGallery = require("./uploadBundleGallery");

const selectGalleryUpload = (req, res, next) => {

    if (req.params.component === "item") {
        return uploadGalleryImages(req, res, next);
    }

    if (req.params.component === "bundle") {
        return uploadBundleGallery(req, res, next);
    }

    return res.status(400).json({
        message: "Invalid gallery component."
    });
};

module.exports = selectGalleryUpload;