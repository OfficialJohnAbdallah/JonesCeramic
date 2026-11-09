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