const categoryService  = require("../services/categoryService");

/*########################################### GET CATEGORY #################################*/
exports.getCategory = async (req, res) =>{
    try{
        const categories =  await categoryService.getCategories();
        res.status(200).json(categories);

    }catch(error){
         console.error(err);
        res.status(500).json({error: "#There is something wrong from the categoryController GetAllCat.#"});
    }
}