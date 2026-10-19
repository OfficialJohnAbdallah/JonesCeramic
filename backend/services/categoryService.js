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
/*########################################### DELETE CATEGORY #################################*/
