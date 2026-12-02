
const express = require("express");
const router = express.Router();
const db = require("../../config/db");

router.get("/bundle-sitemap.xml", (req, res) => {

    const sql = `
        SELECT id, updatedAt
        FROM bundle
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).send("bundle sitemap error");
        }

        const urls = results.map(bundle => `
            <url>
                <loc>https://jonesceramic.com/Bundles/${bundle.id}</loc>
                <lastmod>${new Date(bundle.updatedAt || new Date())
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
