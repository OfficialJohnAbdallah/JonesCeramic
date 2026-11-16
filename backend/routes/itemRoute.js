const express = require("express");
const router = express.Router();
const RestrictedApi = require("../auth/authentication");
const itemController = require("../controllers/itemController");
const { uploadItemLogo } = require("../middleware/uploadItemLogo");

/*#################################### ADMIN SIDE ROUTING ############################ */
router.put("/changeItem/:itemId/state/:stateId", RestrictedApi, itemController.changeItemStateById); //working
router.get("/",itemController.getItems); //working
router.get("/fetchSDI", RestrictedApi, itemController.getSoftDI); //working
router.post("/createItem", RestrictedApi, uploadItemLogo, itemController.createItem); //workong
router.put("/SDI/:itemId", RestrictedApi, itemController.softDeleteItem); //working
router.put("/RSDI/:itemId", RestrictedApi, itemController.restoreSoftDeletedItem) //working
router.delete("/HDASI", RestrictedApi,itemController.deleteAllSoftItems); //working
router.delete("/HDSIBI/:itemId", RestrictedApi,itemController.deleteSDIById); //working
router.put("/update/:id",RestrictedApi, itemController.updateItem);

/*#################################### CLIENT SIDE ROUTING ############################ */
router.get("/getByState/:stateId",itemController.getItemByStateId); //working //in use 
router.get("/newItems", itemController.getNewItems); // working //in use 
router.get("/category/:categoryId/page/:page/limit/:limit",itemController.getItemsByPagAndCatId); // working //in use //working //in use 
router.get("/bundle/:bundleId",itemController.getItemsByBundleId); 
router.get("/search", itemController.searchItems);
router.get("/:itemId",itemController.getItemById); 
module.exports = router