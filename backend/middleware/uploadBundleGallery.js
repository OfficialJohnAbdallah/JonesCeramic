
const multer = require("multer");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowed = ["jpg", "jpeg", "png", "webp"];

    const ext = require("path")
        .extname(file.originalname)
        .toLowerCase()
        .replace(".", "");

    if (allowed.includes(ext) && file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG and WebP images are allowed."), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 20
    }
});

module.exports = upload.array("images", 20);
