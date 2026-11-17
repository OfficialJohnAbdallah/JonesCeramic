const express = require("express");
const router = express.Router();

router.get("/pages-sitemap.xml", (req, res) => {

    const urls = [
        "https://jonesceramic.com/",
        "https://jonesceramic.com/ItemsPage",
        "https://jonesceramic.com/Bundles",
        "https://jonesceramic.com/AboutGeorgette"
    ];

    const xmlUrls = urls.map(url => `
        <url>
            <loc>${url}</loc>
        </url>
    `).join("");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        ${xmlUrls}
    </urlset>`;

    res.header("Content-Type", "application/xml");
    res.send(xml);
});

module.exports = router;
