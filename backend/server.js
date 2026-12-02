const express = require("express");
const cors = require("cors")
const path = require("path");
const cookieParser = require("cookie-parser"); 
const app = express();
require("dotenv").config();
app.use(cors({
    origin: [
        "http://localhost:3001",
        "http://localhost:3000",
        "https://jonesceramic.com",
        "https://www.jonesceramic.com",
        "https://admin.jonesceramic.com",
        "https://www.admin.jonesceramic.com"
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(
    "/itemLogos",
    express.static(path.join(__dirname, "..", "server", "logos", "itemLogos"))
);

app.use(
    "/categoryLogos",
    express.static(path.join(__dirname, "..", "server", "logos", "categoryLogos"))
);

app.use(
    "/bundleLogos",
    express.static(path.join(__dirname, "..", "server", "logos", "bundleLogos"))
);

app.use(
    "/itemGalleries",
    express.static(path.join(__dirname, "..", "server", "galleries", "itemGalleries"))
);

app.use(
    "/bundleGallery",
    express.static(path.join(__dirname, "..", "server", "galleries", "bundleGalleries"))
);

app.use(express.json());

app.use(cookieParser());

//imports
const itemRouter                       = require("./routes/itemRoute");
const galleryRouter                    = require("./routes/galleryRoute");
const categoryRouter                   = require("./routes/categoryRoute");
const bundleRoute                      = require("./routes/bundleRoute");
const adminRoute                       = require("./routes/adminRoute");
const imageSystem                      = require("./routes/imageRoute");
const cartRoute                        = require("./routes/cartRoutes");
const orderRoute                       = require("./routes/orderRoute");
const backupRoute                      = require("./routes/backupRoute");
//sitemaps
const sitemapRoute                     = require("./routes/sitemaps/sitemapRoute");
const productSitemapRoute              = require("./routes/sitemaps/productSitemapRoute");
const categorySitemapRoute             = require("./routes/sitemaps/categorySitemapRoute");
const pagesSitemapRoute                = require("./routes/sitemaps/pagesSitemapRoute");
const bundleSitemapsRoute              = require("./routes/sitemaps/bundleSitemapRoute");
//routes
app.use("/jonesCeramic/item",          itemRouter);
app.use("/jonesCeramic/gallery",       galleryRouter);
app.use("/jonesCeramic/category",      categoryRouter);
app.use("/jonesCeramic/bundle",        bundleRoute);
app.use("/jonesCeramic/admin",         adminRoute);
app.use("/jonesCeramic/imageSys",      imageSystem);
app.use("/jonesCeramic/cart",          cartRoute);
app.use("/jonesCeramic",               sitemapRoute);
app.use("/jonesCeramic",               productSitemapRoute);
app.use("/jonesCeramic",               categorySitemapRoute);
app.use("/jonesCeramic",               pagesSitemapRoute);
app.use("/jonesCeramic",               bundleSitemapsRoute);
app.use("/jonesCeramic/order",         orderRoute);
app.use("/jonesCeramic/backup",        backupRoute);

app.use((req, res) => {
  res.status(404).json({ error: "The route you are using is not real, YOU ARE NOT REAL! WAKE UP AAAAAAAAAAAAAAAAA" });
});
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Yo something is up check error ... " });
});
app.listen(process.env.PORT,"0.0.0.0", () => {
  console.log(`Backend up and running lad.`);
});