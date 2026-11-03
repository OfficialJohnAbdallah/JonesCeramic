const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        const { componentId, component } = req.body;

        if (!componentId || component !== "item") {
            return cb(new Error("Invalid componentId or component"));
        }

        const folder = path.join(
            __dirname,
            "..",
            "..",
            "server",
            "galleries",
            "itemGalleries",
            String(componentId)
        );

        fs.mkdirSync(folder, { recursive: true });

        cb(null, folder);
    },

    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname).toLowerCase();

        const filename = `image-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        cb(null, filename);
    }

});

const upload = multer({ storage });

module.exports = upload.array("images", 20);