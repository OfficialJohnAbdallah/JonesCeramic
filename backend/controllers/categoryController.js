const categoryService  = require("../services/categoryService");
const fs = require("fs");
const path = require("path");
/*########################################### GET CATEGORY #################################*/
exports.getCategory = async (req, res) =>{
    try{
        const categories =  await categoryService.getCategories();
        res.status(200).json( categories.map(category => ({
            ...category,
            logo_url: category.logo_path
                ? `${req.protocol}://${req.get("host")}/categoryLogos/${category.logo_path}`
                : null
         })));

    }catch(error){
         console.error(error);
        res.status(500).json({error: "#There is something wrong from the categoryController GetAllCat.#"});
    }
}
/*########################################### GET CATEGORIES BY PAGINATION#################################*/

exports.getCatByPag = async (req, res) => {
    try {
        const page = Number(req.params.page);
        const limit = Number(req.params.limit);

        if (
            !Number.isInteger(page) || page < 1 ||
            !Number.isInteger(limit) || limit < 1 
        ) {
            return res.status(400).json({
                message: "page and limit must be positive integers."
            });
        }

        const result = await categoryService.getCategoryByPag(page, limit);
        const categories = result.categories.map(category => ({
            ...category,
            logo_url: item.logo_path
                ? `${req.protocol}://${req.get("host")}/categoryLogos/${item.logo_path}`
                : null
        }));
        return res.status(200).json({
            ...result,
            categories
        });
    } catch (error) {
        console.error("Error getting paginated category:", error);
        return res.status(500).json({
            message: "Server error while retrieving category."
        });
    }
};

exports.createCategory= async (req, res) => {
  let imagePath = null;

  try {
    const newItem = {
      name: req.body.name,
      description: req.body.description,
      logo_path: req.body.logo_name 
    };

    if (!newItem.name || !newItem.description) {
      return res.status(400).json({
        message: "Please provide valid item details.",
      });
    }
  
    const item = await categoryService.createCategory(newItem);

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
        "categoryLogos",
        String(item.id),
      );

      fs.mkdirSync(folder, { recursive: true });

      imagePath = path.join(folder, filename);

      // Save image
      fs.writeFileSync(imagePath, req.file.buffer);

      // Store relative path in database
      const logoPath = `${item.id}/${filename}`;

      await categoryService.updateCategoryLogo(item.id, logoPath);

      item.logo_path = logoPath;
    }

    return res.status(201).json({
      message: "Category created successfully",
      item,
    });
  } catch (error) {
    console.error("Error creating Category:", error);

    // Clean up image if a later operation fails
    if (imagePath && fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    return res.status(500).json({
      message: "Server error while creating Category.",
    });
  }
};