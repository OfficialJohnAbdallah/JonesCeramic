const itemServices = require("../services/itemService");

/*########################################### GET ALL ITEMS #################################*/ //Routed
exports.getItems = async(req,res)=>{
    try{
        const items = await itemServices.getAllItems();
        res.json(
        items.map(item => ({
            ...item,
            logo_url: item.logo_path
                ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
                : null
         }))
        );
    }catch(err){
        console.error(err);
        res.status(500).json({error: "#There is something wrong from the ItemController GetAllItems.#"});
    }
};
/*########################################### GET ITEM BY ID #################################*/ //routed
exports.getItemById = async(req,res)=>{
    try{
        const item = await itemServices.getItemById(req.params.itemId);
         res.json({
            ...item,
            logo_url: item.logo_path
                ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
                : null
        });
    }catch(err){
        console.error(err);
        res.status(500).json({error: "#There is something wrong from the ItemController GetItemById.#"});
    }
};
/*########################################### GET SOFT DELETED ITEM #################################*/
exports.getSoftDI = async (req, res) => {
    try {
        const items = await itemServices.getSoftDeletedItems();
        items.map(item => ({
            ...item,
            logo_url: item.logo_path
                ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
                : null
         }));
        return res.status(200).json(items);
    } catch (err) {
        return res.status(500).json({
            error: "Error retrieving soft-deleted items."
        });
    }
};
/*########################################### GET ITEMS BY STATE #################################*/ 
exports.getItemByStateId = async (req,res)=>{
    try{
        const stateId = Number(req.params.stateId);
        const items = await itemServices.getItemsByState(stateId);
     
        res.json(
            items.map(item => ({
                ...item,
                logo_url: item.logo_path
                    ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
                    : null
            }))
        );
    }catch(err){
        console.error(err);
        res.status(500).json({error: "#There is something wrong from the ItemController getitmesbystate.#"});
    } 
}
/*########################################### GET NEW ITEM #################################*/
exports.getNewItems = async (req,res)=>{
    try{
        const items = await itemServices.getNewItems();
        res.json(
                items.map(item => ({
                    ...item,
                    logo_url: item.logo_path
                        ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
                        : null
                }))
            );
    }catch(err){
        console.error(err);
        res.status(500).json({error: "#There is something wrong from the ItemController GetNewItems.#"});
    } 
}
/*########################################### GET ITEMS BY PAGINATION AND CATEGORY ID #################################*/

exports.getItemsByPagAndCatId = async (req, res) => {
    try {
        const page = Number(req.params.page);
        const limit = Number(req.params.limit);
        const categoryId = Number(req.params.categoryId);

        if (
            !Number.isInteger(page) || page < 1 ||
            !Number.isInteger(limit) || limit < 1 ||
            !Number.isInteger(categoryId) || categoryId < 1
        ) {
            return res.status(400).json({
                message: "page, limit, and categoryId must be positive integers."
            });
        }

        const result = await itemServices.getItemsByPagAndCatId(page, limit, categoryId);
        const items = result.items.map(item => ({
            ...item,
            logo_url: item.logo_path
                ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
                : null
        }));
        return res.status(200).json({
            ...result,
            items
        });
    } catch (error) {
        console.error("Error getting paginated items:", error);
        return res.status(500).json({
            message: "Server error while retrieving items."
        });
    }
};

/*########################################### CREATE ITEM #################################*/4
exports.createItem = async (req, res) => {
    try {
        const newItem = {
            name: req.body.name,
            description: req.body.description,
            logo_path: req.body.logo_path,
            stateId: req.body.stateId,
            categoryId: req.body.categoryId,
            bundleId: req.body.bundleId
        };
        if (
            !newItem.name ||
            !newItem.description ||
            !newItem.logo_path ||
            !Number.isInteger(Number(newItem.stateId)) ||
            !Number.isInteger(Number(newItem.categoryId))
        ) {
            return res.status(400).json({
                message: "Please provide valid item details."
            });
        }
        newItem.stateId = Number(newItem.stateId);
        newItem.categoryId = Number(newItem.categoryId);
        if (newItem.bundleId !== null && newItem.bundleId !== undefined) {
            newItem.bundleId = Number(newItem.bundleId);

            if (!Number.isInteger(newItem.bundleId)) {
                return res.status(400).json({
                    message: "bundleId must be an integer or null."
                });
            }
        } else {
            newItem.bundleId = null;
        }
        const createdItem = await itemServices.createItem(newItem);
        return res.status(201).json(createdItem);
    } catch (error) {
        console.error("Error creating item:", error);
        return res.status(500).json({
            message: "Server error while creating item."
        });
    }
};
/*########################################### SOFT DELETE ITEM #################################*/
exports.softDeleteItem = async (req, res) => {
    try {
        const itemId = Number(req.params.itemId);
        if (!Number.isInteger(itemId) || itemId < 1) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }
        const deleted = await itemServices.softDI(itemId);
        if (!deleted) {
            return res.status(404).json({
                message: "Item not found or already soft-deleted."
            });
        }
        return res.status(200).json({
            message: "Item soft-deleted successfully."
        });
    } catch (error) {
        console.error("Error soft-deleting item:", error);
        return res.status(500).json({
            message: "Server error while deleting item."
        });
    }
};
/*########################################### RESTORE SOFT DELETED ITEM #################################*/
exports.restoreSoftDeletedItem = async (req, res) => {
    try {
        const itemId = Number(req.params.itemId);

        if (!Number.isInteger(itemId) || itemId < 1) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }
        const restored = await itemServices.restoreSoftDeletedItem(itemId);
        if (!restored) {
            return res.status(404).json({
                message: "Item not found or not soft-deleted."
            });
        }
        return res.status(200).json({
            message: "Item restored successfully."
        });
    } catch (error) {
        console.error("Error restoring item:", error);
        return res.status(500).json({
            message: "Server error while restoring item."
        });
    }
};
/*########################################### HARD DELETE ALL SOFT DELETED ITEM #################################*/
exports.deleteAllSoftItems = async (req, res) => {
    try {
        const deleted = await itemServices.deleteAllSoftItems();
        if (!deleted) {
            return res.status(404).json({
                message: "Couldnt delete soft deleted items"
            });
        }
        return res.status(200).json({
            message: "Items permanently deleted."
        });
    } catch (error) {
        console.error("Error permanently deleting items:", error);
        return res.status(500).json({
            message: "Server error while deleting item."
        });
    }
};

/*########################################### HARD DELETE SOFT DELETED ITEM BY ID #################################*/
exports.deleteSDIById = async (req, res) => {
    try {
        const id = Number(req.params.itemId);

        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({
                message: "A valid item ID is required."
            });
        }

        const deleted = await itemServices.deleteSDIById(id);

        if (!deleted) {
            return res.status(404).json({
                message: "Item not found or not soft-deleted."
            });
        }

        return res.status(200).json({
            message: "Item permanently deleted."
        });
    } catch (error) {
        console.error("Error permanently deleting item:", error);

        return res.status(500).json({
            message: "Server error while deleting item."
        });
    }
};
/*########################################### CHANGE ITEM STATE BY ID #################################*/ 
exports.changeItemStateById = async (req, res) => {
    try {
        const itemId = Number(req.params.itemId);
        const stateId = Number(req.params.stateId)
        console.log("id:",itemId," state:",stateId);
        if (!Number.isInteger(itemId) || itemId < 1 ||!Number.isInteger(stateId) ||stateId < 1) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }
        const changed = await itemServices.changeItemStateById(itemId, stateId);
        if (!changed) {
            return res.status(404).json({
                message: "Item not found."
            });
        }
        return res.status(200).json({
            message: "changed state of item successfully."
        });
    } catch (error) {
        console.error("Error changing state:", error);
        return res.status(500).json({
            message: "Server error while stating item."
        });
    }
};