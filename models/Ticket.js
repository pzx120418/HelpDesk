
const db = require('../database/db');

const Ticket = {

    create(title, description, category, type, priority, createdBy) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO tickets
                (title, description, category, type, priority, created_by)
                VALUES (?, ?, ?, ?, ?, ?)
            `;

            db.run(
                sql,
                [title, description, category, type, priority, createdBy],
                function (err) {
                    if (err) return reject(err);

                    resolve({
                        id: this.lastID,
                        title,
                        description,
                        category,
                        type,
                        priority,
                        status: 'Nowe',
                        created_by: createdBy
                    });
                }
            );
        });
    },

    findById(id) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT
                    tickets.*,
                    creator.name AS creator_name,
                    creator.email AS creator_email,
                    assigned.name AS assigned_name
                FROM tickets
                JOIN users AS creator
                    ON tickets.created_by = creator.id
                LEFT JOIN users AS assigned
                    ON tickets.assigned_to = assigned.id
                WHERE tickets.id = ?
            `;

            db.get(sql, [id], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    },

    getAll(filters = {}) {
        return new Promise((resolve, reject) => {
            let sql = `
                SELECT
                    tickets.*,
                    creator.name AS creator_name,
                    assigned.name AS assigned_name
                FROM tickets
                JOIN users AS creator
                    ON tickets.created_by = creator.id
                LEFT JOIN users AS assigned
                    ON tickets.assigned_to = assigned.id
            `;

            const conditions = [];
            const params = [];

            if (filters.search) {
                conditions.push(`
                    (tickets.title LIKE ?
                    OR tickets.description LIKE ?)
                `);

                params.push(
                    `%${filters.search}%`,
                    `%${filters.search}%`
                );
            }

            if (filters.status) {
                conditions.push('tickets.status = ?');
                params.push(filters.status);
            }

            if (filters.priority) {
                conditions.push('tickets.priority = ?');
                params.push(filters.priority);
            }

            if (conditions.length > 0) {
                sql += ` WHERE ${conditions.join(' AND ')}`;
            }

            sql += ` ORDER BY tickets.created_at DESC`;

            db.all(sql, params, (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    getByUser(userId, filters = {}) {
        return new Promise((resolve, reject) => {
            let sql = `
                SELECT
                    tickets.*,
                    assigned.name AS assigned_name
                FROM tickets
                LEFT JOIN users AS assigned
                    ON tickets.assigned_to = assigned.id
                WHERE tickets.created_by = ?
            `;

            const params = [userId];

            if (filters.search) {
                sql += `
                    AND (
                        tickets.title LIKE ?
                        OR tickets.description LIKE ?
                    )
                `;

                params.push(
                    `%${filters.search}%`,
                    `%${filters.search}%`
                );
            }

            if (filters.status) {
                sql += ` AND tickets.status = ?`;
                params.push(filters.status);
            }

            if (filters.priority) {
                sql += ` AND tickets.priority = ?`;
                params.push(filters.priority);
            }

            sql += ` ORDER BY tickets.created_at DESC`;

            db.all(sql, params, (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    getAssignedTo(userId, filters = {}) {
        return new Promise((resolve, reject) => {
            let sql = `
                SELECT
                    tickets.*,
                    creator.name AS creator_name,
                    assigned.name AS assigned_name
                FROM tickets
                JOIN users AS creator
                    ON tickets.created_by = creator.id
                LEFT JOIN users AS assigned
                    ON tickets.assigned_to = assigned.id
            `;

            const conditions = [];
            const params = [];

            if (filters.assignment === 'mine') {
                conditions.push('tickets.assigned_to = ?');
                params.push(userId);
            } else if (filters.assignment === 'available') {
                conditions.push('tickets.assigned_to IS NULL');
            }

            if (filters.search) {
                conditions.push(`
                    (
                        tickets.title LIKE ?
                        OR tickets.description LIKE ?
                    )
                `);

                params.push(
                    `%${filters.search}%`,
                    `%${filters.search}%`
                );
            }

            if (filters.status) {
                conditions.push('tickets.status = ?');
                params.push(filters.status);
            }

            if (filters.priority) {
                conditions.push('tickets.priority = ?');
                params.push(filters.priority);
            }

            if (conditions.length > 0) {
                sql += ` WHERE ${conditions.join(' AND ')}`;
            }

            sql += ` ORDER BY tickets.created_at DESC`;

            db.all(sql, params, (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    updateStatus(id, status) {
        return new Promise((resolve, reject) => {
            const sql = `
                UPDATE tickets
                SET status = ?, updated_at = datetime('now')
                WHERE id = ?
            `;

            db.run(sql, [status, id], function (err) {
                if (err) return reject(err);
                resolve({ changes: this.changes });
            });
        });
    },

    assign(id, assignedTo) {
        return new Promise((resolve, reject) => {
            const sql = `
                UPDATE tickets
                SET assigned_to = ?, updated_at = datetime('now')
                WHERE id = ?
            `;

            db.run(sql, [assignedTo, id], function (err) {
                if (err) return reject(err);
                resolve({ changes: this.changes });
            });
        });
    },

    updateByUser(id, title, description) {
        return new Promise((resolve, reject) => {
            const sql = `
                UPDATE tickets
                SET title = ?, description = ?, updated_at = datetime('now')
                WHERE id = ?
                  AND status = 'Nowe'
            `;

            db.run(sql, [title, description, id], function (err) {
                if (err) return reject(err);
                resolve({ changes: this.changes });
            });
        });
    },

    deleteByUser(id) {
        return new Promise((resolve, reject) => {
            const sql = `
                DELETE FROM tickets
                WHERE id = ?
                  AND status = 'Nowe'
            `;

            db.run(sql, [id], function (err) {
                if (err) return reject(err);
                resolve({ changes: this.changes });
            });
        });
    },

    deleteByIT(id) {
        return new Promise((resolve, reject) => {
            const sql = `
                DELETE FROM tickets
                WHERE id = ?
            `;

            db.run(sql, [id], function (err) {
                if (err) return reject(err);
                resolve({ changes: this.changes });
            });
        });
    },

    getStats(userId) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT
                    COUNT(*) AS total,
                    SUM(CASE WHEN status = 'Nowe' THEN 1 ELSE 0 END) AS new_count,
                    SUM(CASE WHEN status = 'Oczekujące' THEN 1 ELSE 0 END) AS pending_count,
                    SUM(CASE WHEN status = 'W trakcie' THEN 1 ELSE 0 END) AS in_progress_count,
                    SUM(CASE WHEN status = 'Zamknięte' THEN 1 ELSE 0 END) AS closed_count,
                    SUM(CASE WHEN assigned_to IS NULL THEN 1 ELSE 0 END) AS unassigned_count,
                    SUM(
                        CASE
                            WHEN assigned_to = ? AND status != 'Zamknięte'
                            THEN 1
                            ELSE 0
                        END
                    ) AS my_active_count
                FROM tickets
            `;

            db.get(sql, [userId], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    },

    getActiveAssignedCount(userId) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT COUNT(*) AS count
                FROM tickets
                WHERE assigned_to = ?
                  AND status != 'Zamknięte'
            `;

            db.get(sql, [userId], (err, row) => {
                if (err) return reject(err);
                resolve(row.count);
            });
        });
    },

    getRecent(userId) {
        return new Promise((resolve, reject) => {
            const hasUser = userId !== undefined && userId !== null;
            const sql = `
                SELECT id, title, type, status, priority, created_at
                FROM tickets
                ${hasUser ? 'WHERE created_by = ?' : ''}
                ORDER BY created_at DESC
                LIMIT 5
            `;

            db.all(sql, hasUser ? [userId] : [], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },
};

module.exports = Ticket;
