const pool = require('../config/database');

const ClubModel = {
  async findAll() {
    const result = await pool.query(
      `SELECT c.*, u.name as manager_name, 
              (SELECT COUNT(*) FROM memberships WHERE club_id = c.id) as member_count
       FROM clubs c
       LEFT JOIN users u ON c.manager_id = u.id
       ORDER BY c.created_at DESC`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT c.*, u.name as manager_name,
              (SELECT COUNT(*) FROM memberships WHERE club_id = c.id) as member_count
       FROM clubs c
       LEFT JOIN users u ON c.manager_id = u.id
       WHERE c.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async create({ name, description, created_by }) {
    const result = await pool.query(
      `INSERT INTO clubs (name, description, created_by) 
       VALUES ($1, $2, $3) 
       RETURNING *`,
      [name, description, created_by]
    );
    return result.rows[0];
  },

  async update(id, { name, description }) {
    const result = await pool.query(
      `UPDATE clubs SET name = COALESCE($1, name), description = COALESCE($2, description), updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [name, description, id]
    );
    return result.rows[0];
  },

  async delete(id) {
    await pool.query('DELETE FROM clubs WHERE id = $1', [id]);
  },

  async assignManager(clubId, managerId) {
    const result = await pool.query(
      `UPDATE clubs SET manager_id = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [managerId, clubId]
    );
    return result.rows[0];
  },

  async getMembers(clubId) {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, m.joined_at
       FROM users u
       JOIN memberships m ON u.id = m.user_id
       WHERE m.club_id = $1
       ORDER BY m.joined_at DESC`,
      [clubId]
    );
    return result.rows;
  },
};

module.exports = ClubModel;
