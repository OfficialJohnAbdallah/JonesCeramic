const db = require("../config/db");

/*########################################### GET CATEGORY #################################*/
exports.getCategories = () =>{
    return new Promise((resolve, reject)=>{
        const query = `
        SELECT * FROM category
        `
        db.query(query,(error, results)=>{
            if(error){
                reject(error);
                return;
            }
            resolve(results);
        });
    });
};
/*########################################### CREATE CATEGORY #################################*/
exports.createCategory = (newCategory) =>{
    return new Promise((resolve, reject)=>{
        const newCategory = [
            newCategory.name,
            newCategory.description,
            newCategory.logo_path
        ]
        const query =`
        INSERT INTO category (name, description, logo_path)
        VALUES ?
        `
        db.query(query, (error, result)=>{
            if(error){
                reject(error);
                result;
            }
             resolve({
                id: result.insertId,
                ...newCategory,
             });
        });
    });
}
/*########################################### GET CATEGORY BY PAGENANTION #################################*/
exports.getCategoryByPag =(page, limit) =>{
    return new Promise((resolve,reject)=>{
      const offset = (page - 1) * limit;
      const query =`
        SELECT * FROM category
        WHERE
        LIMIT ?
        OFFSET ?
      `;
      const catNum =`
         SELECT COUNT(*) AS total FROM category
      `;
      db.query(query,[limit, offset],(error, categories)=>{
        if(error) return reject(error);
        db.query(catNum,(error,results)=>{
          if(error) return reject(error);
          const totalcat = results[0].total;
          resolve({
            categories,
            totalcat,
            currentPage: page,
            totalPages: Math.ceil(totalItems/limit)
          });
        });
      });
    });
};
exports.updateCategoryLogo = (id, logoPath) => {
    return new Promise((resolve, reject) => {
        db.query(
            "UPDATE category SET logo_path = ? WHERE id = ?",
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

/*########################################### DELETE CATEGORY #################################*/
