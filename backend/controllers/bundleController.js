const bundleService = require("../services/bundleServices");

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
