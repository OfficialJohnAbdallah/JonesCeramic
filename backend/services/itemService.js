const db = require("../config/db");

/*################################### GET ITEMS USING BUNDLE ID #####################################*/
exports.getItemsByBundleId = (bundleId)=>{
    return new Promise((resolve,reject)=>{
        const query = `
        SELECT * FROM item 
        WHERE bundleId = ?
        AND
        deletedAt IS NULL        
        `
        db.query(query, [bundleId], (error,results)=>{
            if(error){
                return reject(error);
            }
            resolve(results);
        });
    });
};
/*########################################### GET ALL ITEMS #################################*/ 
exports.getAllItems = () => {
  return new Promise((resolve, reject) => {
    const query = `
            SELECT * FROM item
            WHERE deletedAt IS NULL
        `;
    db.query(query, (err, results) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(results);
    });
  });
};
/*########################################### GET ITEM BY ID #################################*/
exports.getItemById = (itemId) => {
  return new Promise((resolve, reject) => {
    const query = `
            SELECT * FROM item
            WHERE id = ?
        `;
    db.query(query, [itemId], (err, results) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(results[0] || null);
    });
  });
};

/*########################################### GET SOFT DELETED ITEM #################################*/
exports.getSoftDeletedItems = () =>{
  return new Promise((resolve,reject)=>{
    const query =`
      SELECT * FROM item WHERE deletedAt IS NOT NULL  
    `;
    db.query(query,(error,results)=>{
      if(error) return reject(error);
      resolve(results);
    });
  });
};

/*########################################### GET NEW ITEM #################################*/
exports.getNewItems = () =>{
  return new Promise((resolve,reject)=>{
    const query = `
            SELECT *
            FROM item
            WHERE createdAt BETWEEN DATE_SUB(NOW(), INTERVAL 5 MONTH)
            AND NOW()
            AND deletedAt IS NULL
        `;
    db.query(query,(error,results)=>{
      if(error) return reject(error);
      resolve(results);
    });
  });
};
/*########################################### GET ITEMS BY STATE #################################*/ 
exports.getItemsByState = (stateId) => {
  return new Promise((resolve, reject) => {
    const query = `
            SELECT * FROM item
            WHERE deletedAt IS NULL
            AND 
            stateId = ?
        `;
    db.query(query, stateId, (err, results) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(results);
    });
  });
};
/*########################################### GET ITEMS BY PAGINATION AND CATEGORY ID #################################*/
exports.getItemsByPagAndCatId =(page, limit, categoryId) =>{
    return new Promise((resolve,reject)=>{
      const offset = (page - 1) * limit;
      const query =`
        SELECT * FROM item
        WHERE deletedAt IS NULL
        AND
        categoryId = ?
        LIMIT ?
        OFFSET ?
      `;
      const pagesNum =`
         SELECT COUNT(*) AS total FROM item
         WHERE deletedAt IS NULL
         AND
         categoryId = ?
      `;
      db.query(query,[categoryId, limit, offset],(error, items)=>{
        if(error) return reject(error);
        db.query(pagesNum,[categoryId],(error,results)=>{
          if(error) return reject(error);
          const totalItems = results[0].total;
          resolve({
            items,
            totalItems,
            currentPage: page,
            totalPages: Math.ceil(totalItems/limit)
          });
        });
      });
    });
};
/*########################################### CREATE ITEM #################################*/
exports.createItem = (newItem) => {
  return new Promise((resolve, reject) => {
    const query = `
            INSERT INTO item (name, description, logo_path, stateId, categoryId, bundleId )
            VALUES (?,?,?,?,?,?)
            `;
    const values = [
      newItem.name,
      newItem.description,
      newItem.logo_path,
      newItem.stateId,
      newItem.categoryId,
      newItem.bundleId,
    ];
    db.query(query, values, (error, result) => {
      if (error) {
        return reject(error);
      }
      resolve({
        id: result.insertId,
        ...newItem,
      });
    });
  });
};
/*########################################### SOFT DELETE ITEM #################################*/
exports.softDI = (itemId)=>{
  return new Promise((resolve, reject)=>{
    const query = `
      UPDATE item
      SET deletedAt = CURRENT_TIMESTAMP
      WHERE id = ?
      AND
      deletedAt IS NULL
    `;
    db.query(query,[itemId], (error,results)=>{
      if(error){
        return reject(error);
      }
      if(results.affectedRows === 0){
        return resolve(false);
      }
      return resolve(true);
    });
  });
};
/*########################################### RESTORE SOFT DELETED ITEM #################################*/
exports.restoreSoftDeletedItem = (itemId) =>{
    return new Promise((resolve,reject)=>{
      const query = `
        UPDATE item
        SET deletedAt = null
        WHERE deletedAt IS NOT NULL 
        AND
        id = ?
      `;
      db.query(query,[itemId],(error,results)=>{
        if(error) return reject(error);
        if(results.affectedRows === 0) return resolve(false);
        return resolve(true);
      });
    });
};
/*########################################### HARD DELETE SOFT DELETED ITEM BY ID #################################*/
exports.deleteSDIById = (itemId) => {
    return new Promise((resolve, reject) => {
        const query = `
            DELETE FROM item
            WHERE id = ? AND deletedAt IS NOT NULL
        `;

        db.query(query, [itemId], (error, results) => {
            if (error) return reject(error);

            resolve(results.affectedRows > 0);
        });
    });
};
/*########################################### HARD DELETE ALL SOFT DELETED ITEM #################################*/
exports.deleteAllSoftItems = (itemId) =>{
    return new Promise((resolve,reject)=>{
      const query = `
        DELETE FROM item WHERE deletedAt IS NOT NULL
      `;
      db.query(query,[itemId],(error,results)=>{
        if(error) return reject(error);
        if(results.affectedRows === 0) return resolve(false);
        return resolve(true);
      });
    });
};
/*########################################### CHANGE ITEM STATE BY ID #################################*/ 
exports.changeItemStateById = (itemId, stateId) =>{
    return new Promise((resolve,reject)=>{
      const query = `
        UPDATE item
        SET stateId = ?
        WHERE deletedAt IS NULL 
        AND
        id = ?
      `;
      db.query(query,[stateId, itemId],(error,results)=>{
        if(error) return reject(error);
        if(results.affectedRows === 0) return resolve(false);
        return resolve(true);
      });
    });
};
exports.updateItemLogo = (id, logoPath) => {
    return new Promise((resolve, reject) => {
        db.query(
            "UPDATE item SET logo_path = ? WHERE id = ?",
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