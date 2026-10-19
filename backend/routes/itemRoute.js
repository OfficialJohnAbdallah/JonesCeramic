const express = require("express");
const router = express.Router();

const itemController = require("../controllers/itemController");

/*#################################### ADMIN SIDE ROUTING ############################ */
router.put("/changeItem/:itemId/state/:stateId",itemController.changeItemStateById); //working
router.get("/",itemController.getItems); //working
router.get("/fetchSDI",itemController.getSoftDI); //working
router.post("/createItem",itemController.createItem); //workong
router.put("/SDI/:itemId",itemController.softDeleteItem); //working
router.put("/RSDI/:itemId", itemController.restoreSoftDeletedItem) //working
router.delete("/HDASI",itemController.deleteAllSoftItems); //working
router.delete("/HDSIBI/:itemId",itemController.deleteSDIById); //working

/*#################################### CLIENT SIDE ROUTING ############################ */
router.get("/getByState/:stateId",itemController.getItemByStateId); //working //in use 
router.get("/newItems", itemController.getNewItems); // working //in use 
router.get("/category/:categoryId/page/:page/limit/:limit",itemController.getItemsByPagAndCatId); // working //in use 
router.get("/:itemId",itemController.getItemById); //working //in use 

module.exports = router