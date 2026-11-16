const bundleService = require("../services/bundleServices");
const fs = require("fs");
const path = require("path")
const sharp = require("sharp");
exports.getBundles = async (req, res) => {
  try {
    const bundles = await bundleService.getBundles();

    res.status(200).json(
      bundles.map((bundle) => ({
        ...bundle,
        logo_url: bundle.logo_path
          ? `${req.protocol}://${req.get("host")}/bundleLogos/${bundle.logo_path}`
          : null,
      }))
    );
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "There is something wrong in bundleController.getBundles.",
    });
  }
};



exports.createBundle = async (req, res) => {
    let imagePath = null;

    try {
        const newBundle = {
            name: req.body.name,
            description: req.body.description,
            logo_path: req.body.logo_name,
        };

        if (!newBundle.name || !newBundle.description) {
            return res.status(400).json({
                message: "Please provide valid bundle details.",
            });
        }

        const bundle = await bundleService.createBundle(newBundle);

        if (req.file) {

            // Folder named after the bundle's database ID
            const folder = path.join(
                __dirname,
                "..",
                "..",
                "server",
                "logos",
                "bundleLogos",
                String(bundle.id)
            );

            fs.mkdirSync(folder, { recursive: true });

            // Save image as WebP
            imagePath = path.join(folder, "logo.webp");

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
                .toFile(imagePath);

            // Store relative path in database
            const logoPath = `${bundle.id}/logo.webp`;

            await bundleService.updateBundleLogo(
                bundle.id,
                logoPath
            );

            bundle.logo_path = logoPath;
        }

        return res.status(201).json({
            message: "Bundle created successfully",
            bundle,
        });

    } catch (error) {
        console.error("Error creating bundle:", error);

        // Clean up image if a later operation fails
        if (imagePath && fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        return res.status(500).json({
            message: "Server error while creating bundle.",
        });
    }
};

exports.deleteBundleById = async (req, res) => {
    try {
        const bundleId = parseInt(req.params.bundleId);

        if (!Number.isInteger(bundleId) || bundleId < 1) {
            return res.status(400).json({
                message: "A valid bundle ID is required."
            });
        }

        const result = await bundleService.deleteBundleById(bundleId);
        const logoPath = path.join(
              __dirname,
              "../../server/logos/bundleLogos/",
              String(bundleId),
            );
        const galleryPath = path.join(
              __dirname,
              "../../server/galleries/bundleGalleries/",
              String(bundleId),
            );
         await fs.promises.rm(logoPath, {
              recursive: true,
              force: true,
            });
            await fs.promises.rm(galleryPath, {
              recursive: true,
              force: true,
            });
        return res.status(200).json({
            message: "bundle deleted successfully.",
            result
        });

    } catch (error) {
        console.error("Error deleting bundle:", error);

        return res.status(500).json({
            message: "Failed to delete bundle."
        });
    }
};

const bundleService = require("../services/bundleService");

exports.updateBundle = async (req, res) => {
    try {
        const bundleId = Number(req.params.id);

        const { name, description } = req.body;

        if (
            !bundleId ||
            !name ||
            description === undefined
        ) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const result = await bundleService.updateBundle(
            bundleId,
            { name, description }
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Bundle not found or no changes made"
            });
        }

        return res.status(200).json({
            message: "Bundle updated successfully"
        });

    } catch (error) {
        console.error("Update bundle error:", error);

        return res.status(500).json({
            message: "Failed to update bundle"
        });
    }
};