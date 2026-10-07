const db = require('../database/db');

const Comment = {

  create(ticketId, userId, content) {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO comments (ticket_id, user_id, content)
        VALUES (?, ?, ?)
      `;

      db.run(sql, [ticketId, userId, content], function (err) {
        if (err) return reject(err);

        resolve({
          id: this.lastID,
          ticket_id: ticketId,
          user_id: userId,
          content
        });
      });
    });
  },

    getByTicket(ticketId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT
          comments.*,
          users.name AS user_name
        FROM comments
        JOIN users
          ON comments.user_id = users.id
        WHERE comments.ticket_id = ?
        ORDER BY comments.created_at ASC
      `;

      db.all(sql, [ticketId], (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  },

  update(id, userId, content) {
    return new Promise((resolve, reject) => {
      const sql = `
        UPDATE comments
        SET content = ?
        WHERE id = ?
          AND user_id = ?
      `;

      db.run(sql, [content, id, userId], function (err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  },
      delete(id, userId) {
    return new Promise((resolve, reject) => {
      const sql = `
        DELETE FROM comments
        WHERE id = ?
          AND user_id = ?
      `;

      db.run(sql, [id, userId], function (err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  },


};

module.exports = Comment;