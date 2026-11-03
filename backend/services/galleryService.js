const db = require("../config/db");

/*########################################### GET IMAGES BY ID #################################*/
exports.getItemImages = (componentId, component) => {
  return new Promise((resolve, reject) => {
    var query;
    var count;
    if (component === "item") {
      query = `
            SELECT * FROM gallery
            WHERE itemId = ?
            AND bundleId IS NULL
            `;
      count = `
            SELECT COUNT(*) AS total FROM gallery
            WHERE itemId = ?
            AND bundleId IS NULL
            `;
    } else if (component === "bundle") {
      query = `
            SELECT * FROM gallery
            WHERE bundleId = ?
            AND itemId IS NULL
            `;
      count = `
            SELECT COUNT(*) AS total FROM gallery
            WHERE bundleId = ?
            AND itemId IS NULL
            `;
    }
    db.query(query, [componentId], (error, pics) => {
      if (error) return reject(error);
      db.query(count, [componentId], (error, results) => {
        if (error) return reject(error);
        const totalImages = results[0].total;
        resolve({
          pics,
          totalImages,
        });
      });
    });
  });
};
/*########################################### Create ITEM GALLERY #################################*/
exports.createGallery = (componentId, component, imageArray) => {
    return new Promise((resolve, reject) => {

        if (!Array.isArray(imageArray) || imageArray.length === 0) {
            return reject(new Error("Images are required."));
        }

        let query;

        if (component === "item") {
            query = `INSERT INTO gallery (itemId, item_photo_path) VALUES ?`;
        } else if (component === "bundle") {
            query = `INSERT INTO gallery (bundleId, item_photo_path) VALUES ?`;
        } else {
            return reject(new Error("Invalid component."));
        }

        // Add the ID to the stored image path
        const paths = imageArray.map((imageName) => [
            componentId,
            `${componentId}/${imageName}`
        ]);

        db.query(query, [paths], (error, results) => {
            if (error) return reject(error);

            resolve({
                componentId,
                addedImages: results.affectedRows
            });
        });
    });
};