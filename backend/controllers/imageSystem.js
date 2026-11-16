
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const db = require("../config/db")
exports.changeLogo = async (req, res) => {
    try {
        const { compId, component, path: oldImagePath } = req.body;

        if (!req.file) {
            return res.status(400).json({
                message: "No image uploaded"
            });
        }

        if (!compId || !component || !oldImagePath) {
            return res.status(400).json({
                message: "Missing required fields",
                received: { compId, component, path: oldImagePath }
            });
        }

        const allowedComponents = [
            "itemLogos",
            "categoryLogos",
            "bundleLogos"
        ];

        if (!allowedComponents.includes(component)) {
            return res.status(400).json({
                message: "Invalid component"
            });
        }

        const baseDir = path.resolve(
            __dirname,
            "..",
            "..",
            "server",
            "logos",
            component
        );

        // Resolve the component folder
        const folder = path.resolve(baseDir, String(compId));

        // Ensure folder stays inside baseDir
        if (!folder.startsWith(baseDir + path.sep)) {
            return res.status(400).json({
                message: "Invalid component ID"
            });
        }

        // Resolve the old image path
        const imageToDelete = path.resolve(baseDir, oldImagePath);

        if (!imageToDelete.startsWith(baseDir + path.sep)) {
            return res.status(400).json({
                message: "Invalid image path"
            });
        }

        // Ensure the old image belongs to this component
        const expectedOldFolder = folder + path.sep;

        if (!imageToDelete.startsWith(expectedOldFolder)) {
            return res.status(400).json({
                message: "Image does not belong to this component"
            });
        }

        // Create component folder
        await fs.promises.mkdir(folder, {
            recursive: true
        });

        // Save new image
        const newImagePath = path.join(folder, "logo.webp");
        const tempImagePath = path.join(folder, `logo-${Date.now()}.tmp.webp`);

        await sharp(req.file.buffer)
            .rotate()
            .resize({
                width: 1200,
                height: 1200,
                fit: "inside",
                withoutEnlargement: true
            })
            .webp({
                quality: 80
            })
            .toFile(tempImagePath);

        // Replace existing logo
        await fs.promises.rename(tempImagePath, newImagePath);

        // Delete previous image if it is different
        if (imageToDelete !== newImagePath) {
            await fs.promises.rm(imageToDelete, {
                force: true
            });
        }

        return res.status(200).json({
            message: "Image changed successfully",
            logo_path: `${compId}/logo.webp`
        });

    } catch (err) {
        console.error("Error changing logo:", err);

        return res.status(500).json({
            message: "Failed to change image",
            error: err.message
        });
    }
};

exports.deleteGalleryImages = async (req, res) => {
    try {
        const { imagesId, imagesPath, mode } = req.body;

        if (
            !Array.isArray(imagesId) ||
            !Array.isArray(imagesPath) ||
            imagesId.length === 0 ||
            imagesId.length !== imagesPath.length ||
            !["itemGalleries", "bundleGalleries"].includes(mode)
        ) {
            return res.status(400).json({
                message: "Invalid image IDs, paths or mode"
            });
        }

        // 1. Delete physical images
        for (const imagePath of imagesPath) {
            const fullPath = path.join(
                __dirname,
                "galleries",
                mode,
                imagePath
            );

            await fs.promises.unlink(fullPath);
        }

        // 2. Delete database records
        const placeholders = imagesId.map(() => "?").join(",");

        const query = `DELETE FROM gallery WHERE id IN (${placeholders})`;

        await new Promise((resolve, reject) => {
            db.query(query, imagesId, (err, result) => {
                if (err) return reject(err);
                resolve(result);
            });
        });

        return res.status(200).json({
            message: "Gallery images deleted successfully"
        });

    } catch (error) {
        console.error("Delete gallery images error:", error);

        return res.status(500).json({
            message: "Failed to delete gallery images"
        });
    }
};