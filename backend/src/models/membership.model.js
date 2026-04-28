const pool = require('../config/database');

const MembershipModel = {
  async findByUserAndClub(userId, clubId) {
    const result = await pool.query(
      'SELECT * FROM memberships WHERE user_id = $1 AND club_id = $2',
      [userId, clubId]
    );
    return result.rows[0];
  },

  async create(userId, clubId) {
    const result = await pool.query(
      `INSERT INTO memberships (user_id, club_id) 
       VALUES ($1, $2) 
       RETURNING *`,
      [userId, clubId]
    );
    return result.rows[0];
  },

  async delete(userId, clubId) {
    await pool.query(
      'DELETE FROM memberships WHERE user_id = $1 AND club_id = $2',
      [userId, clubId]
    );
  },

  async getUserClubs(userId) {
    const result = await pool.query(
      `SELECT c.*, m.joined_at,
              (SELECT COUNT(*) FROM memberships WHERE club_id = c.id) as member_count
       FROM clubs c
       JOIN memberships m ON c.id = m.club_id
       WHERE m.user_id = $1
       ORDER BY m.joined_at DESC`,
      [userId]
    );
    return result.rows;
  },
};

module.exports = MembershipModel;
