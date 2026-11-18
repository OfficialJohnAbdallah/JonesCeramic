
const orderService = require("../services/orderService");

const COOKIE_NAME = "orderSession";
const COOKIE_DURATION = 30 * 24 * 60 * 60 * 1000;

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: COOKIE_DURATION,
    path: "/"
};

const orderController = {

    // CHECKOUT
    checkout: async (req, res) => {
        try {
            const { name, phone, address } = req.body;

            if (
                typeof name !== "string" ||
                typeof phone !== "string" ||
                typeof address !== "string" ||
                !name.trim() ||
                !phone.trim() ||
                !address.trim() ||
                name.length > 150 ||
                phone.length > 30 ||
                address.length > 500
            ) {
                return res.status(400).json({
                    message: "Invalid customer information."
                });
            }

            const cartId = req.cartId;

            if (!cartId) {
                return res.status(400).json({
                    message: "Cart session not found."
                });
            }

            const result = await orderService.checkout(
                cartId,
                {
                    name: name.trim(),
                    phone: phone.trim(),
                    address: address.trim()
                },
                req.cookies?.[COOKIE_NAME]
            );

            // Set the persistent order session.
            res.cookie(
                COOKIE_NAME,
                result.orderSessionToken,
                cookieOptions
            );

            // Delete the old cart cookie.
            res.clearCookie("cartSession", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/"
            });

            return res.status(201).json({
                message: "Order created successfully.",
                order: result.order
            });

        } catch (error) {
            console.error("Checkout error:", error);

            if (
                error.message ===
                "Your cart is empty or contains no available products."
            ) {
                return res.status(400).json({
                    message: error.message
                });
            }

            if (error.message === "Cart session not found.") {
                return res.status(400).json({
                    message: error.message
                });
            }

            return res.status(500).json({
                message: "Unable to create order."
            });
        }
    },

    // GET ALL CUSTOMER ORDERS
    myOrders: async (req, res) => {
        try {
            const orders = await orderService.getMyOrders(
                req.orderSessionId
            );

            return res.status(200).json({
                orders
            });

        } catch (error) {
            console.error("Get orders error:", error);

            return res.status(500).json({
                message: "Unable to retrieve your orders."
            });
        }
    },

    // GET ONE ORDER
    getOrder: async (req, res) => {
        try {
            const orderId = Number(req.params.id);

            if (!Number.isSafeInteger(orderId) || orderId <= 0) {
                return res.status(400).json({
                    message: "Invalid order ID."
                });
            }

            const order = await orderService.getOrder(
                req.orderSessionId,
                orderId
            );

            if (!order) {
                return res.status(404).json({
                    message: "Order not found."
                });
            }

            return res.status(200).json({
                order
            });

        } catch (error) {
            console.error("Get order error:", error);

            return res.status(500).json({
                message: "Unable to retrieve order details."
            });
        }
    },

    // CANCEL ORDER
    cancelOrder: async (req, res) => {
        try {
            const orderId = Number(req.params.id);

            if (!Number.isSafeInteger(orderId) || orderId <= 0) {
                return res.status(400).json({
                    message: "Invalid order ID."
                });
            }

            const result = await orderService.cancelOrder(
                req.orderSessionId,
                orderId
            );

            return res.status(200).json({
                message: "Order cancelled successfully.",
                order: result
            });

        } catch (error) {
            if (error.message === "ORDER_NOT_FOUND") {
                return res.status(404).json({
                    message: "Order not found."
                });
            }

            if (error.message === "ORDER_NOT_CANCELLABLE") {
                return res.status(409).json({
                    message: "This order can no longer be cancelled."
                });
            }

            console.error("Cancel order error:", error);

            return res.status(500).json({
                message: "Unable to cancel order."
            });
        }
    }
};

module.exports = orderController;
