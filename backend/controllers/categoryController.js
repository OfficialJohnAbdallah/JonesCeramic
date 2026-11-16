const categoryService  = require("../services/categoryService");

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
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
/*########################################### GET CATEGORIES BY PAGINATION #################################*/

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

exports.createCategory = async (req, res) => {
    let imagePath = null;

    try {
        const newCategory = {
            name: req.body.name,
            description: req.body.description || "",
            logo_path: null
        };

        if (!newCategory.name) {
            return res.status(400).json({
                message: "Please provide a category name."
            });
        }

        // Create category and obtain its ID
        const item = await categoryService.createCategory(newCategory);

        if (req.file) {

            // Create folder using category ID
            const folder = path.join(
                __dirname,
                "..",
                "..",
                "server",
                "logos",
                "categoryLogos",
                String(item.id)
            );

            fs.mkdirSync(folder, { recursive: true });

            // Save image as WebP
            imagePath = path.join(folder, "logo.webp");

            await sharp(req.file.buffer)
                .rotate()
                .resize({
                    width: 800,
                    height: 800,
                    fit: "inside",
                    withoutEnlargement: true
                })
                .webp({
                    quality: 80
                })
                .toFile(imagePath);

            // Relative path for MySQL
            const logoPath = `${item.id}/logo.webp`;

            await categoryService.updateCategoryLogo(
                item.id,
                logoPath
            );

            item.logo_path = logoPath;
        }

        return res.status(201).json({
            message: "Category created successfully",
            item
        });

    } catch (error) {
        console.error("Error creating Category:", error);

        if (imagePath && fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);s
        }

        return res.status(500).json({
            message: "Server error while creating Category."
        });
    }
};


exports.deleteCatById = async (req, res) => {
    try {
        const catId = parseInt(req.params.catId);

        if (!Number.isInteger(catId) || catId < 1) {
            return res.status(400).json({
                message: "A valid category ID is required."
            });
        }

        const result = await categoryService.deleteCatById(catId);
        const logoPath = path.join(
              __dirname,
              "../../server/logos/categoryLogos/",
              String(catId),
            );
         await fs.promises.rm(logoPath, {
              recursive: true,
              force: true,
            });
        return res.status(200).json({
            message: "Category deleted successfully.",
            result
        });

    } catch (error) {
        console.error("Error deleting category:", error);

        return res.status(500).json({
            message: "Failed to delete category."
        });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const categoryId = Number(req.params.id);

        const { name, description } = req.body;

        if (
            !categoryId ||
            !name ||
            description === undefined
        ) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const result = await categoryService.updateCategory(
            categoryId,
            { name, description }
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Category not found or no changes made"
            });
        }

        return res.status(200).json({
            message: "Category updated successfully"
        });

    } catch (error) {
        console.error("Update category error:", error);

        return res.status(500).json({
            message: "Failed to update category"
        });
    }
};

exports.getCatById = async (req, res) => {
  try {
    const category = await categoryService.getCatById(req.params.catId);
    res.json({
      ...category,
            logo_url: category.logo_path
                ? `${req.protocol}://${req.get("host")}/categoryLogos/${category.logo_path}`
                : null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "#There is something wrong from the CatController GetCatById.#",
    });
  }
};