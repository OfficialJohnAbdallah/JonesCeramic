const db = require("../config/db");
const bcrypt = require("bcrypt");

exports.createAdmin = async (newAdmin) => {
    const hashedPass = await bcrypt.hash(newAdmin.password, 10);

    const query = `
        INSERT INTO admin (username, password)
        VALUES (?, ?)
    `;

     const result = await new Promise((resolve, reject) => {
        db.query(
            query,
            [newAdmin.username, hashedPass],
            (err, result) => {
                if (err) reject(err);
                else resolve(result);
            }
        )
    });

    return {
        id: result.insertId,
        username: newAdmin.username,
    };
};
exports.login = async (username, password) => {
    console.log("im in the admin login service");

    const sql = `
        SELECT id, username, password
        FROM admin
        WHERE username = ?
    `;

    const results = await new Promise((resolve, reject) => {
        db.query(sql, [username], (err, results) => {
            if (err) reject(err);
            else resolve(results);
        });
    });

    console.log("DB RESULT:", results);

    if (results.length === 0) return null;

    const admin = results[0];

    const isMatch = await bcrypt.compare(
        password.trim(),
        admin.password
    );

    console.log("BCRYPT RESULT:", isMatch);

    if (!isMatch) return null;

    delete admin.password;

    return admin;
};