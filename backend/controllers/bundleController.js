const bundleService = require("../services/bundleServices");
const fs = require("fs");
const path = require("path")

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
      const extension = path.extname(req.file.originalname).toLowerCase();
      const filename = `logo${extension}`;

      // Folder named after the item's database ID
      const folder = path.join(
        __dirname,
        "..",
        "..",
        "server",
        "logos",
        "bundleLogos",
        String(bundle.id),
      );

      fs.mkdirSync(folder, { recursive: true });

      imagePath = path.join(folder, filename);

      // Save image
      fs.writeFileSync(imagePath, req.file.buffer);

      // Store relative path in database
      const logoPath = `${bundle.id}/${filename}`;

      await bundleService.updateBundleLogo(bundle.id, logoPath);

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
