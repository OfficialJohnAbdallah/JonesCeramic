const express = require("express");
const cors = require("cors")
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors(/*{
  origin: [
    "http://jonesceramic.com",
    "http://www.jonesceramic.com",
  ]
}*/));

app.use(
    "/itemGallery",
    express.static(path.join(__dirname, "..", "server", "itemGallery"))
);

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

app.use(express.json());

//imports
const itemRouter     = require("./routes/itemRoute");
const galleryRouter  = require("./routes/galleryRoute");
const categoryRouter = require("./routes/categoryRoute");
const bundleRoute    = require("./routes/bundleRoute");

//routes
app.use("/jonesCeramic/item",          itemRouter);
app.use("/jonesCeramic/itemGallery",   galleryRouter);
app.use("/jonesCeramic/category",      categoryRouter);
app.use("/jonesCeramic/bundle",        bundleRoute);

app.use((req, res) => {
  res.status(404).json({ error: "The route you are using is not real, YOU ARE NOT REAL! WAKE UP AAAAAAAAAAAAAAAAA" });
});
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Yo something is up check error ... " });
});
app.listen(PORT,"0.0.0.0", () => {
  console.log(`Running on http://localhost:${PORT} G, take care.`);
});