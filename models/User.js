const db = require('../database/db');

const User = {

  create(name, email, hashedPassword, role = 'user') {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`;
      db.run(sql, [name, email, hashedPassword, role], function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID, name, email, role });
      });
    });
  },

  findByEmail(email) {
    return new Promise((resolve, reject) => {
      db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  },

  findById(id) {
    return new Promise((resolve, reject) => {
      db.get(`SELECT * FROM users WHERE id = ?`, [id], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  },

  update(id, fields) {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?`;
      db.run(sql, [fields.name, fields.email, fields.role, id], function (err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  },

  delete(id) {
    return new Promise((resolve, reject) => {
      db.run(`DELETE FROM users WHERE id = ?`, [id], function (err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  },

  // hasła celowo pomijamy w SELECT
  getAll() {
    return new Promise((resolve, reject) => {
      db.all(`SELECT id, name, email, role, created_at FROM users`, [], (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  },
};

module.exports = User;
