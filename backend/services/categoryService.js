const db = require("../config/db");

/*########################################### GET CATEGORY #################################*/
exports.getCategories = () => {
  return new Promise((resolve, reject) => {
    const query = `
        SELECT * FROM category
        `;
    db.query(query, (error, results) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(results);
    });
  });
};
/*########################################### CREATE CATEGORY #################################*/
exports.createCategory = (category) => {
  return new Promise((resolve, reject) => {
    const values = [category.name, category.description, category.logo_path];

    const query = `
            INSERT INTO category (name, description, logo_path)
            VALUES (?, ?, ?)
        `;

    db.query(query, values, (error, result) => {
      if (error) return reject(error);

      resolve({
        id: result.insertId,
        name: category.name,
        description: category.description,
        logo_path: category.logo_path,
      });
    });
  });
};

/*########################################### GET CATEGORY BY PAGENANTION #################################*/
exports.getCategoryByPag = (page, limit) => {
  return new Promise((resolve, reject) => {
    const offset = (page - 1) * limit;
    const query = `
        SELECT * FROM category
        WHERE
        LIMIT ?
        OFFSET ?
      `;
    const catNum = `
         SELECT COUNT(*) AS total FROM category
      `;
    db.query(query, [limit, offset], (error, categories) => {
      if (error) return reject(error);
      db.query(catNum, (error, results) => {
        if (error) return reject(error);
        const totalcat = results[0].total;
        resolve({
          categories,
          totalcat,
          currentPage: page,
          totalPages: Math.ceil(totalItems / limit),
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
      (error, result) => {
        if (error) return reject(error);

        resolve(result);
      },
    );
  });
};

/*########################################### DELETE CATEGORY #################################*/
exports.deleteCatById = (catId) => {
    return new Promise((resolve, reject) => {

        const fetchItemsIncat = `
            SELECT id FROM item WHERE categoryId = ?
        `;

        const changeCat = `
            UPDATE item SET categoryId = 1 WHERE id = ?
        `;

        const deleteCat = `
            DELETE FROM category WHERE id = ?
        `;

        db.query(fetchItemsIncat, [catId], (err, results) => {
            if (err) return reject(err);

            let index = 0;

            const updateNextItem = () => {
                if (index >= results.length) {
                    db.query(deleteCat, [catId], (err, result) => {
                        if (err) return reject(err);
                        resolve(result);
                    });
                    return;
                }

                const itemId = results[index].id;

                db.query(changeCat, [itemId], (err) => {
                    if (err) return reject(err);

                    index++;
                    updateNextItem();
                });
            };

            updateNextItem();
        });
    });
};


exports.updateCategory = (id, category) => {
    return new Promise((resolve, reject) => {
        const query = `
            UPDATE category
            SET
                name = ?,
                description = ?
            WHERE id = ?
        `;

        db.query(
            query,
            [
                category.name,
                category.description,
                id
            ],
            (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }
        );
    });
};


exports.getCatById = (catId) => {
  return new Promise((resolve, reject) => {
    const query = `
            SELECT * FROM category
            WHERE id = ?
        `;
    db.query(query, [catId], (err, results) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(results[0] || null);
    });
  });
};
