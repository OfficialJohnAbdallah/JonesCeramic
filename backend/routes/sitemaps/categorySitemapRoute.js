
const express = require("express");
const router = express.Router();
const db = require("../../config/db");

router.get("/category-sitemap.xml", (req, res) => {

    const sql = `
        SELECT id, updatedAt
        FROM category
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).send("Category sitemap error");
        }

        const urls = results.map(category => `
            <url>
                <loc>https://jonesceramic.com/ItemsPage/${category.id}</loc>
                <lastmod>${new Date(category.updatedAt || new Date())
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
