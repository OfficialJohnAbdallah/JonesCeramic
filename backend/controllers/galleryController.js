const galleryService = require("../services/galleryService");

/*########################################### GET IMAGES OF ITEM BY ID #################################*/
exports.getImages = async (req, res) => {
    try {
        const itemId = req.params.itemId;
        const images = await galleryService.getItemImages(itemId);
       
        return res.status(200).json({
            images: images.pics.map(image => ({
                image_url: image.item_photo_path
                    ? `${req.protocol}://${req.get("host")}/itemGallery/${image.item_photo_path}`
                    : null
            })),
            totalImages: images.totalImages
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to fetch gallery images"
        });
    }
};
/*########################################### CREATE GALLERY IMAGES FOR AN ITEM #################################*/
exports.createGallery = async (req, res) => {
    try {
        const { itemId, imagePaths } = req.body;
        if (!itemId || !Array.isArray(imagePaths) || imagePaths.length === 0) {
            return res.status(400).json({
                message: "itemId and imagePaths are required"
            });
        }
        const result = await galleryService.createGallery(
            itemId,
            imagePaths
        );
        res.status(201).json({
            message: "Gallery images added successfully",
            ...result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to create gallery"
        });
    }
};