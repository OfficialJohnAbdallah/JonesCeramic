
const crypto = require("crypto");
const db = require("../config/db");

const COOKIE_NAME = "cartSession";

const query = (sql, values = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, values, (error, results) => {
            if (error) return reject(error);
            resolve(results);
        });
    });
};

const cartSession = async (req, res, next) => {
    try {
        let token = req.cookies?.[COOKIE_NAME];

        if (!token || !/^[a-f0-9]{64}$/.test(token)) {
            token = crypto.randomBytes(32).toString("hex");

            res.cookie(COOKIE_NAME, token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 30 * 24 * 60 * 60 * 1000,
                path: "/"
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        let results = await query(
            "SELECT id FROM cart WHERE sessionTokenHash = ?",
            [tokenHash]
        );

        if (results.length === 0) {
            try {
                const created = await query(
                    "INSERT INTO cart (sessionTokenHash) VALUES (?)",
                    [tokenHash]
                );

                req.cartId = created.insertId;

            } catch (error) {
                if (error.code !== "ER_DUP_ENTRY") throw error;

                results = await query(
                    "SELECT id FROM cart WHERE sessionTokenHash = ?",
                    [tokenHash]
                );

                if (results.length === 0) throw error;

                req.cartId = results[0].id;
            }
        } else {
            req.cartId = results[0].id;
        }


next();

    } catch (error) {
        console.error("Cart session error:", error);

        return res.status(500).json({
            message: "Unable to initialize shopping cart."
        });
    }
};

module.exports = cartSession;
