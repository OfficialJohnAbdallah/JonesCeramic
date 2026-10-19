const db = require("../config/db");

/*########################################### GET IMAGES OF ITEM BY ID #################################*/
exports.getItemImages = (itemId) =>{
    return new Promise((resolve, reject)=>{
        const query = `
         SELECT * FROM gallery
         WHERE itemId = ?
         `
         const imagesNum = `
            SELECT COUNT(*) AS total FROM gallery
            WHERE itemId = ?
         `
        db.query(query,[itemId],(error, pics)=>{
        if(error) return reject(error);
        db.query(imagesNum,[itemId],(error,results)=>{
          if(error) return reject(error);
          const totalImages = results[0].total;
          resolve({
            pics,
            totalImages
          });
        });
      });
    });
};
/*########################################### Create ITEM GALLERY #################################*/
exports.createGallery = (itemId, imageArray) => {
    return new Promise((resolve, reject) => {
        if (!Array.isArray(imageArray) || imageArray.length === 0) {
            return reject(new Error("Images are required."));
        }

        const paths = imageArray.map(imagePath => [
            itemId,
            imagePath
        ]);

        const query = `
            INSERT INTO gallery (itemId, item_photo_path)
            VALUES ?
        `;

        db.query(query, [paths], (error, results) => {
            if (error) {
                return reject(error);
            }

            resolve({
                itemId,
                addedImages: results.affectedRows
            });
        });
    });
};