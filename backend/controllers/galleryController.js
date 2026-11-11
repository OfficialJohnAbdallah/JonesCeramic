const galleryService = require("../services/galleryService");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");
/*########################################### GET IMAGES BY ID #################################*/

exports.getImages = async (req, res) => {
    try {
        const component = req.params.component;
        const componentId = req.params.componentId;

        const images = await galleryService.getItemImages(componentId, component);

        let imagePath;

        if (component === "item") {
            imagePath = "itemGalleries";
        } else if (component === "bundle") {
            imagePath = "bundleGallery";
        }

        return res.status(200).json({
            images: images.pics.map((image) => {
                let imageUrl = null;

                if (image.item_photo_path) {
                    // Keep the complete path: "12/image-123456.jpg"
                    imageUrl = `${req.protocol}://${req.get("host")}/${imagePath}/${image.item_photo_path}`;
                }

                return {
                    image_url: imageUrl
                };
            }),
            totalImages: images.totalImages
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch gallery images"
        });
    }
};

/*########################################### CREATE GALLERY #################################*/




exports.createGallery = async (req, res) => {

    let savedImagePaths = [];

    try {

        const { componentId, component } = req.body;

        if (!componentId || !["item", "bundle"].includes(component)) {
            return res.status(400).json({
                message: "Invalid componentId or component."
            });
        }

        let imagePaths = [];

        if (req.files && req.files.length > 0) {

            // Determine gallery folder
            const galleryFolder = component === "item"
                ? "itemGalleries"
                : "bundleGalleries";

            const folder = path.join(
                __dirname,
                "..",
                "..",
                "server",
                "galleries",
                galleryFolder,
                String(componentId)
            );

            fs.mkdirSync(folder, { recursive: true });

            // Process every uploaded image
            for (let i = 0; i < req.files.length; i++) {

                const filename = `image-${Date.now()}-${Math.round(Math.random() * 1E9)}.webp`;

                const imagePath = path.join(folder, filename);

                await sharp(req.files[i].buffer)
                    .rotate()
                    .resize({
                        width: 2000,
                        height: 2000,
                        fit: "inside",
                        withoutEnlargement: true
                    })
                    .webp({
                        quality: 88,
                        effort: 5
                    })
                    .toFile(imagePath);

                savedImagePaths.push(imagePath);

                imagePaths.push(filename);
            }

        } else if (req.body.imagePaths) {

            if (Array.isArray(req.body.imagePaths)) {
                imagePaths = req.body.imagePaths
                    .map(p => String(p).trim())
                    .filter(Boolean);
            } else {
                imagePaths = String(req.body.imagePaths)
                    .split(",")
                    .map(p => p.trim())
                    .filter(Boolean);
            }

        }

        if (imagePaths.length === 0) {
            return res.status(400).json({
                message: "Id and imagePaths are required"
            });
        }

        const result = await galleryService.createGallery(
            componentId,
            component,
            imagePaths
        );

        return res.status(201).json({
            message: "Gallery images added successfully",
            ...result
        });

    } catch (error) {

        console.error(error);

        // Delete converted images if an operation fails
        for (const imagePath of savedImagePaths) {
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        return res.status(500).json({
            message: "Failed to create gallery"
        });

    }
};

