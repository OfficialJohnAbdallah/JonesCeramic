
const crypto = require("crypto");
const db = require("../config/db");

const SESSION_DURATION_DAYS = 30;
const DELIVERY_FEE_CENTS = 500;

const query = (connection, sql, values = []) => {
    return new Promise((resolve, reject) => {
        connection.query(sql, values, (error, results) => {
            if (error) return reject(error);
            resolve(results);
        });
    });
};

const getConnection = () => {
    return new Promise((resolve, reject) => {
        db.getConnection((error, connection) => {
            if (error) return reject(error);
            resolve(connection);
        });
    });
};

const toCents = (price) => {
    const [whole, decimal = ""] = String(price).split(".");
    return (Number(whole) * 100) +
        Number(decimal.padEnd(2, "0").slice(0, 2));
};

const formatPrice = (cents) => (cents / 100).toFixed(2);

const orderService = {

    checkout: async (cartId, customer, existingToken = null) => {
        const connection = await getConnection();

        let committed = false;

        try {
            await new Promise((resolve, reject) => {
                connection.beginTransaction(error => {
                    if (error) return reject(error);
                    resolve();
                });
            });

            // 1. Lock the cart.
            const carts = await query(
                connection,
                `SELECT id
                 FROM cart
                 WHERE id = ?
                 FOR UPDATE`,
                [cartId]
            );

            if (carts.length === 0) {
                throw new Error("Cart session not found.");
            }

            // 2. Retrieve available cart items.
            const cartItems = await query(
                connection,
                `SELECT
                    ci.itemId,
                    ci.quantity,
                    i.name,
                    i.price
                 FROM cart_items ci
                 INNER JOIN item i ON i.id = ci.itemId
                 WHERE ci.cartId = ?
                 AND i.deletedAt IS NULL
                 FOR UPDATE`,
                [cartId]
            );

            if (cartItems.length === 0) {
                throw new Error(
                    "Your cart is empty or contains no available products."
                );
            }

            // 3. Calculate prices using database values.
            let subtotalCents = 0;

            const items = cartItems.map(item => {
                const unitPriceCents = toCents(item.price);
                const totalPriceCents =
                    unitPriceCents * item.quantity;

                subtotalCents += totalPriceCents;

                return {
                    itemId: item.itemId,
                    itemName: item.name,
                    unitPrice: formatPrice(unitPriceCents),
                    quantity: item.quantity,
                    totalPrice: formatPrice(totalPriceCents)
                };
            });

            const subtotal = formatPrice(subtotalCents);
            const deliveryFee = formatPrice(DELIVERY_FEE_CENTS);
            const total = formatPrice(
                subtotalCents + DELIVERY_FEE_CENTS
            );

            // 4. Create the order.
            const orderResult = await query(
                connection,
                `INSERT INTO orders
                    (customer_name, phone, address, cart_id,
                     subtotal, delivery_fee, total, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    customer.name,
                    customer.phone,
                    customer.address,
                    cartId,
                    subtotal,
                    deliveryFee,
                    total,
                    "processing"
                ]
            );

            const orderId = orderResult.insertId;

            // 5. Copy products into order_items.
            for (const item of items) {
                await query(
                    connection,
                    `INSERT INTO order_items
                        (order_id, item_id, item_name,
                         unit_price, quantity, total_price)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [
                        orderId,
                        item.itemId,
                        item.itemName,
                        item.unitPrice,
                        item.quantity,
                        item.totalPrice
                    ]
                );
            }

            // 6. Get or create the order session.
            let sessionId = null;
            let orderSessionToken = null;

            if (
                typeof existingToken === "string" &&
                /^[a-f0-9]{64}$/.test(existingToken)
            ) {
                const existingHash = crypto
                    .createHash("sha256")
                    .update(existingToken)
                    .digest("hex");

                const sessions = await query(
                    connection,
                    `SELECT id
                     FROM order_sessions
                     WHERE token_hash = ?
                     AND expires_at > NOW()
                     LIMIT 1
                     FOR UPDATE`,
                    [existingHash]
                );

                if (sessions.length > 0) {
                    sessionId = sessions[0].id;
                    orderSessionToken = existingToken;
                }
            }

            // Create a new session if no valid one exists.
            if (!sessionId) {
                orderSessionToken = crypto
                    .randomBytes(32)
                    .toString("hex");

                const tokenHash = crypto
                    .createHash("sha256")
                    .update(orderSessionToken)
                    .digest("hex");

                const sessionResult = await query(
                    connection,
                    `INSERT INTO order_sessions
                        (token_hash, expires_at)
                     VALUES (?, DATE_ADD(NOW(), INTERVAL ?
                     DAY))`,
                    [
                        tokenHash,
                        SESSION_DURATION_DAYS
                    ]
                );

                sessionId = sessionResult.insertId;
            } else {
                await query(
                    connection,
                    `UPDATE order_sessions
                     SET expires_at = DATE_ADD(NOW(), INTERVAL ?
                     DAY)
                     WHERE id = ?`,
                    [SESSION_DURATION_DAYS, sessionId]
                );
            }

            // 7. Associate this order with the browser session.
            await query(
                connection,
                `INSERT INTO order_session_orders
                    (session_id, order_id)
                 VALUES (?, ?)`,
                [sessionId, orderId]
            );

            // 8. Delete cart contents.
            await query(
                connection,
                "DELETE FROM cart_items WHERE cartId = ?",
                [cartId]
            );

            // 9. Delete the old cart.
            await query(
                connection,
                "DELETE FROM cart WHERE id = ?",
                [cartId]
            );

            // 10. Commit.
            await new Promise((resolve, reject) => {
                connection.commit(error => {
                    if (error) return reject(error);
                    resolve();
                });
            });

            committed = true;

            return {
                order: {
                    orderId,
                    customer,
                    items,
                    subtotal,
                    deliveryFee,
                    total,
                    status: "processing"
                },
                orderSessionToken
            };

        } catch (error) {

            if (!committed) {
                await new Promise(resolve => {
                    connection.rollback(() => resolve());
                });
            }

            throw error;

        } finally {
            connection.release();
        }
    },

    // Retrieve all orders belonging to a browser session.
    getMyOrders: async (sessionId) => {
        const orders = await query(
            db,
            `SELECT
                o.id AS orderId,
                o.customer_name,
                o.subtotal,
                o.delivery_fee,
                o.total,
                o.status,
                o.created_at,
                o.updated_at,
                COUNT(oi.id) AS item_count
             FROM order_session_orders oso
             INNER JOIN orders o ON o.id = oso.order_id
             LEFT JOIN order_items oi ON oi.order_id = o.id
             WHERE oso.session_id = ?
             GROUP BY o.id
             ORDER BY o.created_at DESC`,
            [sessionId]
        );

        return orders;
    },

    // Retrieve one order, its products and its tracking history.
    getOrder: async (sessionId, orderId) => {
        const orders = await query(
            db,
            `SELECT o.*
             FROM orders o
             INNER JOIN order_session_orders oso
                ON oso.order_id = o.id
             WHERE oso.session_id = ?
             AND o.id = ?
             LIMIT 1`,
            [sessionId, orderId]
        );

        if (orders.length === 0) {
            return null;
        }

        const items = await query(
            db,
            `SELECT
                oi.id,
                oi.item_id,
                oi.item_name,
                oi.unit_price,
                oi.quantity,
                oi.total_price,
                i.logo_path
             FROM order_items oi
             LEFT JOIN item i ON i.id = oi.item_id
             WHERE oi.order_id = ?`,
            [orderId]
        );

        const history = await query(
            db,
            `SELECT status, changed_at
             FROM order_status_history
             WHERE order_id = ?
             ORDER BY changed_at ASC, id ASC`,
            [orderId]
        );

        return {
            ...orders[0],
            items,
            history
        };
    },

    // Cancel an order if its current status allows it.
    cancelOrder: async (sessionId, orderId) => {
        const connection = await getConnection();

        let committed = false;

        try {
            await new Promise((resolve, reject) => {
                connection.beginTransaction(error => {
                    if (error) return reject(error);
                    resolve();
                });
            });

            const orders = await query(
                connection,
                `SELECT o.id, o.status
                 FROM orders o
                 INNER JOIN order_session_orders oso
                    ON oso.order_id = o.id
                 WHERE oso.session_id = ?
                 AND o.id = ?
                 FOR UPDATE`,
                [sessionId, orderId]
            );

            if (orders.length === 0) {
                throw new Error("ORDER_NOT_FOUND");
            }

            const currentStatus = orders[0].status;

            if (
                !["processing", "preparing"].includes(currentStatus)
            ) {
                throw new Error("ORDER_NOT_CANCELLABLE");
            }

            const result = await query(
                connection,
                `UPDATE orders
                 SET status = 'cancelled'
                 WHERE id = ?
                 AND status IN ('processing', 'preparing')`,
                [orderId]
            );

            if (result.affectedRows !== 1) {
                throw new Error("ORDER_NOT_CANCELLABLE");
            }

            // The database trigger records the status change.

            await new Promise((resolve, reject) => {
                connection.commit(error => {
                    if (error) return reject(error);
                    resolve();
                });
            });

            committed = true;

            return {
                orderId: Number(orderId),
                status: "cancelled"
            };

        } catch (error) {

            if (!committed) {
                await new Promise(resolve => {
                    connection.rollback(() => resolve());
                });
            }

            throw error;

        } finally {
            connection.release();
        }
    },

    // ADMIN: retrieve all orders, including customer and item-count summaries.
    getAllOrders: async () => {
        return await query(
            db,
            `SELECT
                o.id AS orderId,
                o.customer_name,
                o.phone,
                o.address,
                o.subtotal,
                o.delivery_fee,
                o.total,
                o.status,
                o.created_at,
                o.updated_at,
                COUNT(oi.id) AS item_count
             FROM orders o
             LEFT JOIN order_items oi ON oi.order_id = o.id
             GROUP BY o.id
             ORDER BY o.created_at DESC`
        );
    },

    // ADMIN: retrieve an order without requiring the customer's private session.
    getAdminOrder: async (orderId) => {
        const orders = await query(
            db,
            `SELECT *
             FROM orders
             WHERE id = ?
             LIMIT 1`,
            [orderId]
        );

        if (orders.length === 0) return null;

        const items = await query(
            db,
            `SELECT
                oi.id,
                oi.item_id,
                oi.item_name,
                oi.unit_price,
                oi.quantity,
                oi.total_price,
                i.logo_path
             FROM order_items oi
             LEFT JOIN item i ON i.id = oi.item_id
             WHERE oi.order_id = ?
             ORDER BY oi.id ASC`,
            [orderId]
        );

        const history = await query(
            db,
            `SELECT status, changed_at
             FROM order_status_history
             WHERE order_id = ?
             ORDER BY changed_at ASC, id ASC`,
            [orderId]
        );

        return { ...orders[0], items, history };
    },

    // ADMIN: update order status. The database trigger records status history.
    updateOrderStatus: async (orderId, status) => {
        const allowedStatuses = [
            "processing",
            "preparing",
            "delivered",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            throw new Error("INVALID_ORDER_STATUS");
        }

        const result = await query(
            db,
            `UPDATE orders
             SET status = ?
             WHERE id = ?`,
            [status, orderId]
        );

        if (result.affectedRows === 0) {
            const exists = await query(
                db,
                "SELECT id FROM orders WHERE id = ? LIMIT 1",
                [orderId]
            );
            if (exists.length === 0) throw new Error("ORDER_NOT_FOUND");
        }

        return await orderService.getAdminOrder(orderId);
    }

};

module.exports = orderService;
