const express = require("express");
const router = express.Router();
const db = require("../../config/db");

router.get("/product-sitemap.xml", (req, res) => {

    const sql = `
        SELECT id, updatedAt
        FROM item
        WHERE deletedAt IS NULL
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).send("Sitemap error");
        }

        const urls = results.map(item => `
            <url>
                <loc>https://jonesceramic.com/item/${item.id}</loc>
                <lastmod>${new Date(item.updatedAt || new Date())
                    .toISOString()
                    .split("T")[0]}</lastmod>
            </url>
        `).join("");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
        <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
            ${urls}
        </urlset>`;

        res.header("Content-Type", "application/xml");
        res.send(xml);
    });
});

module.exports = router;