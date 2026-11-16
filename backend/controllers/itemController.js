const itemServices = require("../services/itemService");
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
/*################################### GET ITEMS USING BUNDLE ID #####################################*/
exports.getItemsByBundleId = async (req, res) => {
  try {
    const bundleId = req.params.bundleId;
    const items = await itemServices.getItemsByBundleId(bundleId);
    res.json(
      items.map((item) => ({
        ...item,
        logo_url: item.logo_path
          ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
          : null,
      })),
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error:
        "#There is something wrong from the ItemController GetItemsByBundleId.#",
    });
  }
};
/*########################################### GET ALL ITEMS #################################*/ //Routed
exports.getItems = async (req, res) => {
  try {
    const items = await itemServices.getAllItems();
    res.json(
      items.map((item) => ({
        ...item,
        logo_url: item.logo_path
          ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
          : null,
      })),
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "#There is something wrong from the ItemController GetAllItems.#",
    });
  }
};
/*########################################### GET ITEM BY ID #################################*/ //routed
exports.getItemById = async (req, res) => {
  try {
    const item = await itemServices.getItemById(req.params.itemId);
    res.json({
      ...item,
      logo_url: item.logo_path
        ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
        : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "#There is something wrong from the ItemController GetItemById.#",
    });
  }
};
/*########################################### GET SOFT DELETED ITEM #################################*/
exports.getSoftDI = async (req, res) => {
  try {
    const items = await itemServices.getSoftDeletedItems();
    items.map((item) => ({
      ...item,
      logo_url: item.logo_path
        ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
        : null,
    }));
    return res.status(200).json(items);
  } catch (err) {
    return res.status(500).json({
      error: "Error retrieving soft-deleted items.",
    });
  }
};
/*########################################### GET ITEMS BY STATE #################################*/
exports.getItemByStateId = async (req, res) => {
  try {
    const stateId = Number(req.params.stateId);
    const items = await itemServices.getItemsByState(stateId);

    res.json(
      items.map((item) => ({
        ...item,
        logo_url: item.logo_path
          ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
          : null,
      })),
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error:
        "#There is something wrong from the ItemController getitmesbystate.#",
    });
  }
};
/*########################################### GET NEW ITEM #################################*/
exports.getNewItems = async (req, res) => {
  try {
    const items = await itemServices.getNewItems();
    res.json(
      items.map((item) => ({
        ...item,
        logo_url: item.logo_path
          ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
          : null,
      })),
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "#There is something wrong from the ItemController GetNewItems.#",
    });
  }
};
/*########################################### GET ITEMS BY PAGINATION AND CATEGORY ID #################################*/

exports.getItemsByPagAndCatId = async (req, res) => {
  try {
    const page = Number(req.params.page);
    const limit = Number(req.params.limit);
    const categoryId = Number(req.params.categoryId);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      !Number.isInteger(categoryId) ||
      categoryId < 1
    ) {
      return res.status(400).json({
        message: "page, limit, and categoryId must be positive integers.",
      });
    }

    const result = await itemServices.getItemsByPagAndCatId(
      page,
      limit,
      categoryId,
    );
    const items = result.items.map((item) => ({
      ...item,
      logo_url: item.logo_path
        ? `${req.protocol}://${req.get("host")}/itemLogos/${item.logo_path}`
        : null,
    }));
    return res.status(200).json({
      ...result,
      items,
    });
  } catch (error) {
    console.error("Error getting paginated items:", error);
    return res.status(500).json({
      message: "Server error while retrieving items.",
    });
  }
};

/*########################################### CREATE ITEM #################################*/ 4;




exports.createItem = async (req, res) => {
    let imagePath = null;

    try {
        const newItem = {
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            logo_path: req.body.logo_name,
            stateId: Number(req.body.stateId),
            categoryId: Number(req.body.categoryId),
            bundleId: req.body.bundleId
                ? Number(req.body.bundleId)
                : null,
        };

        if (!newItem.name || !newItem.description) {
            return res.status(400).json({
                message: "Please provide valid item details.",
            });
        }

        const item = await itemServices.createItem(newItem);

        if (req.file) {

            // Folder named after the item's database ID
            const folder = path.join(
                __dirname,
                "..",
                "..",
                "server",
                "logos",
                "itemLogos",
                String(item.id)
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
            const logoPath = `${item.id}/logo.webp`;

            await itemServices.updateItemLogo(
                item.id,
                logoPath
            );

            item.logo_path = logoPath;
        }

        return res.status(201).json({
            message: "Item created successfully",
            item,
        });

    } catch (error) {
        console.error("Error creating item:", error);

        // Clean up image if a later operation fails
        if (imagePath && fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        return res.status(500).json({
            message: "Server error while creating item.",
        });
    }
};

/*########################################### SOFT DELETE ITEM #################################*/
exports.softDeleteItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);
    if (!Number.isInteger(itemId) || itemId < 1) {
      return res.status(400).json({
        message: "Invalid item ID.",
      });
    }
    const deleted = await itemServices.softDI(itemId);
    if (!deleted) {
      return res.status(404).json({
        message: "Item not found or already soft-deleted.",
      });
    }
    return res.status(200).json({
      message: "Item soft-deleted successfully.",
    });
  } catch (error) {
    console.error("Error soft-deleting item:", error);
    return res.status(500).json({
      message: "Server error while deleting item.",
    });
  }
};
/*########################################### SOFT DELETE ITEM #################################*/
exports.softDeleteItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);
    if (!Number.isInteger(itemId) || itemId < 1) {
      return res.status(400).json({
        message: "Invalid item ID.",
      });
    }
    const deleted = await itemServices.softDI(itemId);
    if (!deleted) {
      return res.status(404).json({
        message: "Item not found or already soft-deleted.",
      });
    }
    return res.status(200).json({
      message: "Item soft-deleted successfully.",
    });
  } catch (error) {
    console.error("Error soft-deleting item:", error);
    return res.status(500).json({
      message: "Server error while deleting item.",
    });
  }
};
/*########################################### RESTORE SOFT DELETED ITEM #################################*/
exports.restoreSoftDeletedItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);

    if (!Number.isInteger(itemId) || itemId < 1) {
      return res.status(400).json({
        message: "Invalid item ID.",
      });
    }
    const restored = await itemServices.restoreSoftDeletedItem(itemId);
    if (!restored) {
      return res.status(404).json({
        message: "Item not found or not soft-deleted.",
      });
    }
    return res.status(200).json({
      message: "Item restored successfully.",
    });
  } catch (error) {
    console.error("Error restoring item:", error);
    return res.status(500).json({
      message: "Server error while restoring item.",
    });
  }
};
const permanentlyDeleteItem = async (id) => {
    await itemServices.deleteSDIById(id);

    const logoPath = path.join(
        __dirname,
        "../../server/logos/itemLogos",
        String(id)
    );

    const galleryPath = path.join(
        __dirname,
        "../../server/galleries/itemGalleries",
        String(id)
    );

    await fs.promises.rm(logoPath, {
        recursive: true,
        force: true
    });

    await fs.promises.rm(galleryPath, {
        recursive: true,
        force: true
    });
};
/*########################################### HARD DELETE ALL SOFT DELETED ITEM #################################*/
exports.deleteAllSoftItems = async (req, res) => {
    try {
        const ids = await itemServices.deleteAllSoftItems();

        if (ids.length === 0) {
            return res.status(404).json({
                message: "No soft-deleted items found."
            });
        }

        for (const id of ids) {
            await permanentlyDeleteItem(id);
        }

        return res.status(200).json({
            message: "Items permanently deleted.",
            deletedIds: ids
        });

    } catch (error) {
        console.error("Error permanently deleting items:", error);

        return res.status(500).json({
            message: "Server error while deleting items."
        });
    }
};
/*########################################### HARD DELETE SOFT DELETED ITEM BY ID #################################*/
exports.deleteSDIById = async (req, res) => {
  try {
    const id = Number(req.params.itemId);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "A valid item ID is required.",
      });
    }

    const deleted = await itemServices.deleteSDIById(id);

    if (!deleted) {
      return res.status(404).json({
        message: "Item not found or not soft-deleted.",
      });
    }
    const logoPath = path.join(
      __dirname,
      "../../server/logos/itemLogos/",
      String(id),
    );
    const gallerPath = path.join(
      __dirname,
      "../../server/galleries/itemGalleries/",
      String(id),
    );
    await fs.promises.rm(logoPath, {
      recursive: true,
      force: true,
    });

    await fs.promises.rm(gallerPath, {
      recursive: true,
      force: true,
    });

    return res.status(200).json({
      message: "Item permanently deleted.",
    });
  } catch (error) {
    console.error("Error permanently deleting item:", error);

    return res.status(500).json({
      message: "Server error while deleting item.",
    });
  }
};
/*########################################### CHANGE ITEM STATE BY ID #################################*/
exports.changeItemStateById = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);
    const stateId = Number(req.params.stateId);
    if (
      !Number.isInteger(itemId) ||
      itemId < 1 ||
      !Number.isInteger(stateId) ||
      stateId < 1
    ) {
      return res.status(400).json({
        message: "Invalid item ID.",
      });
    }
    const changed = await itemServices.changeItemStateById(itemId, stateId);
    if (!changed) {
      return res.status(404).json({
        message: "Item not found.",
      });
    }
    return res.status(200).json({
      message: "changed state of item successfully.",
    });
  } catch (error) {
    console.error("Error changing state:", error);
    return res.status(500).json({
      message: "Server error while stating item.",
    });
  }
};

exports.searchItems = async (req, res) => {
    try {

        const search = req.query.search;

        if (!search || search.trim().length < 2) {
            return res.status(400).json({
                message: "Search must contain at least 2 characters."
            });
        }

        const items = await itemServices.searchItems(search.trim());

        return res.status(200).json({
            items
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Error searching items."
        });
    }
};

exports.updateItem = async (req, res) => {
    try {
        const itemId = Number(req.params.id);

        const {
            name,
            description,
            price,
            stateId,
            categoryId,
            bundleId
        } = req.body;

        if (
            !itemId ||
            !name ||
            price === undefined ||
            !stateId ||
            !categoryId
        ) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const result = await itemServices.updateItem(itemId, {
            name,
            description,
            price,
            stateId,
            categoryId,
            bundleId: bundleId || null
        });

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        return res.status(200).json({
            message: "Item updated successfully"
        });

    } catch (error) {
        console.error("Update item error:", error);

        return res.status(500).json({
            message: "Failed to update item"
        });
    }
};