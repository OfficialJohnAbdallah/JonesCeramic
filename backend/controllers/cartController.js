
const db = require("../config/db");

const query = (sql, values = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, values, (error, results) => {
            if (error) return reject(error);
            resolve(results);
        });
    });
};

// GET CART
exports.getCart = async (req, res) => {
    try {
        const items = await query(
            `SELECT 
                ci.id AS cartItemId,
                ci.itemId,
                ci.quantity,
                i.*
             FROM cart_items ci
             JOIN item i ON i.id = ci.itemId
             WHERE ci.cartId = ?
               AND i.deletedAt IS NULL`,
            [req.cartId]
        );

        return res.status(200).json({
            cartId: req.cartId,
            items,
            totalItems: items.reduce(
                (total, item) => total + item.quantity, 0
            )
        });

    } catch (error) {
        console.error("Get cart error:", error);
        return res.status(500).json({
            message: "Failed to retrieve cart."
        });
    }
};


// ADD ITEM TO CART
exports.addToCart = async (req, res) => {
    try {
        const itemId = Number(req.body.itemId);
        const quantity = Number(req.body.quantity ?? 1);

        if (
            !Number.isSafeInteger(itemId) || itemId < 1 ||
            !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99
        ) {
            return res.status(400).json({
                message: "Invalid item ID or quantity."
            });
        }
   

        // Verify that the item exists and is not deleted
        const items = await query(
            `SELECT id FROM item
             WHERE id = ? AND deletedAt IS NULL`,
            [itemId]
        );

        if (items.length === 0) {
            return res.status(404).json({
                message: "Item not found or unavailable."
            });
        }

        // Add quantity or increase existing quantity
        await query(
            `INSERT INTO cart_items (cartId, itemId, quantity)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE
             quantity = quantity + VALUES(quantity)`,
            [req.cartId, itemId, quantity]
        );

        return res.status(200).json({
            message: "Item added to cart successfully."
        });

    } catch (error) {
        console.error("Add to cart error:", error);
        return res.status(500).json({
            message: "Failed to add item to cart."
        });
    }
};


// UPDATE ITEM QUANTITY

exports.updateCartItem = async (req, res) => {
    try {
        const itemId = Number(req.params.itemId);
        const quantity = Number(req.body.quantity);

        if (
            !Number.isSafeInteger(itemId) || itemId < 1 ||
            !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99
        ) {
            return res.status(400).json({
                message: "Invalid item ID or quantity."
            });
        }

        const existing = await query(
            `SELECT id FROM cart_items
             WHERE cartId = ? AND itemId = ?`,
            [req.cartId, itemId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Item not found in cart."
            });
        }

        await query(
            `UPDATE cart_items
             SET quantity = ?
             WHERE cartId = ? AND itemId = ?`,
            [quantity, req.cartId, itemId]
        );

        return res.status(200).json({
            message: "Cart quantity updated successfully."
        });

    } catch (error) {
        console.error("Update cart error:", error);

        return res.status(500).json({
            message: "Failed to update cart."
        });
    }
};



// REMOVE ITEM FROM CART
exports.removeFromCart = async (req, res) => {
    try {
        const itemId = Number(req.params.itemId);

        if (!Number.isSafeInteger(itemId) || itemId < 1) {
            return res.status(400).json({
                message: "Invalid item ID."
            });
        }

        const result = await query(
            `DELETE FROM cart_items
             WHERE cartId = ? AND itemId = ?`,
            [req.cartId, itemId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Item not found in cart."
            });
        }

        return res.status(200).json({
            message: "Item removed from cart."
        });

    } catch (error) {
        console.error("Remove cart item error:", error);
        return res.status(500).json({
            message: "Failed to remove item."
        });
    }
};


// CLEAR CART
exports.clearCart = async (req, res) => {
    try {
        await query(
            "DELETE FROM cart_items WHERE cartId = ?",
            [req.cartId]
        );

        return res.status(200).json({
            message: "Cart cleared successfully."
        });

    } catch (error) {
        console.error("Clear cart error:", error);
        return res.status(500).json({
            message: "Failed to clear cart."
        });
    }
};
