const db = require("../config/db");


/*################################### CREATE BUNDLE #####################################*/
exports.createBundle = (newBundle) =>{
    return new Promise((resolve, reject)=>{
        const query = `
    INSERT INTO bundle(name, description, logo_path)
    VALUES (?,?,?)
    `
    const values = [
        newBundle.name,
        newBundle.description,
        newBundle.logo_path
    ]
    db.query(query,values,(error, results)=>{
       if (error) {
        return reject(error);
      }
      resolve({
        id: results.insertId,
        ...newBundle,
      });
    });
    });
};

/*################################### GET BUNDLE #####################################*/
exports.getBundles = () =>{
    return new Promise((resolve, reject)=>{
        const query =`
        SELECT * FROM bundle
        `
        db.query(query,(error, results)=>{
            if(error){
                return reject(error);
            }
            resolve(results);
        });
    });
};

exports.updateBundleLogo = (id, logoPath) => {
    return new Promise((resolve, reject) => {
        db.query(
            "UPDATE bundle SET logo_path = ? WHERE id = ?",
            [logoPath, id],
            (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            }
        );
    });
};

exports.deleteBundleById = (bundleId) => {
    return new Promise((resolve, reject) => {

        const fetchItemsInBundle = `
            SELECT id FROM item WHERE bundleId = ?
        `;

        const change = `
            UPDATE item SET bundleId = NULL WHERE id = ?
        `;

        const deleteBundleGallery = `
            DELETE FROM gallery WHERE bundleId = ?
        `;

        const deleteBundle = `
            DELETE FROM bundle WHERE id = ?
        `;

        db.query(fetchItemsInBundle, [bundleId], (err, results) => {
            if (err) return reject(err);

            let index = 0;

            const updateNextItem = () => {

                if (index >= results.length) {

                    db.query(deleteBundleGallery, [bundleId], (err) => {
                        if (err) return reject(err);

                        db.query(deleteBundle, [bundleId], (err, result) => {
                            if (err) return reject(err);

                            resolve(result);
                        });
                    });

                    return;
                }

                const bunId = results[index].id;

                db.query(change, [bunId], (err) => {
                    if (err) return reject(err);

                    index++;
                    updateNextItem();
                });
            };

            updateNextItem();
        });
    });
};


exports.updateBundle = (id, bundle) => {
    return new Promise((resolve, reject) => {
        const query = `
            UPDATE bundle
            SET
                name = ?,
                description = ?
            WHERE id = ?
        `;

        db.query(
            query,
            [
                bundle.name,
                bundle.description,
                id
            ],
            (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }
        );
    });
};