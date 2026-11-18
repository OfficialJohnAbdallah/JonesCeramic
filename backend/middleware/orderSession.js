
const crypto = require("crypto");
const db = require("../config/db");

const COOKIE_NAME = "orderSession";
const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000;

const query = (sql, values = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, values, (error, results) => {
            if (error) return reject(error);
            resolve(results);
        });
    });
};

const orderSession = async (req, res, next) => {
    try {
        const token = req.cookies?.[COOKIE_NAME];

        if (!token || !/^[a-f0-9]{64}$/.test(token)) {
            return res.status(401).json({
                message: "Order session not found."
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const sessions = await query(
            `SELECT id
             FROM order_sessions
             WHERE token_hash = ?
             AND expires_at > NOW()
             LIMIT 1`,
            [tokenHash]
        );

        if (sessions.length === 0) {
            return res.status(401).json({
                message: "Your order session has expired."
            });
        }

        req.orderSessionId = sessions[0].id;

        // Extend the session while it is being used.
        await query(
            `UPDATE order_sessions
             SET expires_at = DATE_ADD(NOW(), INTERVAL 30 DAY)
             WHERE id = ?`,
            [req.orderSessionId]
        );

        res.cookie(COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: SESSION_DURATION,
            path: "/"
        });

        next();

    } catch (error) {
        console.error("Order session error:", error);

        return res.status(500).json({
            message: "Unable to verify order session."
        });
    }
};

module.exports = orderSession;
