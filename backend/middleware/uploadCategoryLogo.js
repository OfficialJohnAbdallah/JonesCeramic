const multer = require("multer");
const path = require("path");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowed = ["jpg", "jpeg", "png", "webp", "gif"];

    const ext = path.extname(file.originalname)
        .toLowerCase()
        .replace(".", "");

    if (allowed.includes(ext) && file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed."), false);
    }
};

const uploadCategoryLogo = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
}).single("logo");

module.exports = { uploadCategoryLogo };