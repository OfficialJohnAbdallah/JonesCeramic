const galleryService = require("../services/galleryService");

/*########################################### GET IMAGES BY ID #################################*/
exports.getImages = async (req, res) => {
    try {
        const component = req.params.component;
        const componentId = req.params.componentId;
        
        const images = await galleryService.getItemImages(componentId, component);
        var imagePath;
        if(component === "item") imagePath = `itemGalleries/${componentId}`;
        else if(component === "bundle") imagePath = "bundleGallery";
       
        return res.status(200).json({
            images: images.pics.map(image => {
                let imageUrl = null;
                if (image.item_photo_path) {
                    // item_photo_path is stored as "itemId/imageName", extract just the image name
                    const pathParts = image.item_photo_path.split('/');
                    const imageName = pathParts[pathParts.length - 1];
                    imageUrl = `${req.protocol}://${req.get("host")}/${imagePath}/${imageName}`;
                }
                return {
                    image_url: imageUrl,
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

    try {

        const { componentId, component } = req.body;

        let imagePaths = [];

        if (req.files && req.files.length > 0) {

            imagePaths = req.files.map((file) => file.filename);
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

        if (!componentId || imagePaths.length === 0) {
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

        return res.status(500).json({
            message: "Failed to create gallery"
        });

    }
};