const categoryService  = require("../services/categoryService");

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
         console.error(err);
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