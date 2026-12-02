
const express = require("express");
const router = express.Router();

router.get("/sitemap.xml", (req, res) => {

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

    <sitemap>
        <loc>https://jonesceramic.com/pages-sitemap.xml</loc>
    </sitemap>

    <sitemap>
        <loc>https://jonesceramic.com/product-sitemap.xml</loc>
    </sitemap>

    <sitemap>
        <loc>https://jonesceramic.com/category-sitemap.xml</loc>
    </sitemap>
      <sitemap>
        <loc>https://jonesceramic.com/bundle-sitemap.xml</loc>
    </sitemap>

</sitemapindex>`;

    res.header("Content-Type", "application/xml");
    res.send(xml);
});

module.exports = router;
