const express = require("express");
const cors = require("cors")
const path = require("path");

const app = express();
const PORT = 5000;


app.use(cors());

app.use(
    "/logos",
    express.static(path.join(__dirname, "..", "server", "logos"))
);

app.use(
    "/gallery",
    express.static(path.join(__dirname, "..", "server", "gallery"))
);

app.use(express.json());

//imports
const itemRouter = require("./routes/itemRoute");
const galleryRouter = require("./routes/galleryRoute");

//routes
app.use("/jonesCeramic/item", itemRouter);
app.use("/jonesCeramic/itemGallery",galleryRouter);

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