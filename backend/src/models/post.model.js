const pool = require('../config/database');

const PostModel = {
  async findByClubId(clubId) {
    const result = await pool.query(
      `SELECT p.*, u.name as author_name
       FROM posts p
       JOIN users u ON p.created_by = u.id
       WHERE p.club_id = $1
       ORDER BY p.created_at DESC`,
      [clubId]
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT p.*, u.name as author_name
       FROM posts p
       JOIN users u ON p.created_by = u.id
       WHERE p.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async create({ club_id, title, content, created_by }) {
    const result = await pool.query(
      `INSERT INTO posts (club_id, title, content, created_by) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [club_id, title, content, created_by]
    );
    return result.rows[0];
  },

  async update(id, { title, content }) {
    const result = await pool.query(
      `UPDATE posts SET title = COALESCE($1, title), content = COALESCE($2, content), updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [title, content, id]
    );
    return result.rows[0];
  },

  async delete(id) {
    await pool.query('DELETE FROM posts WHERE id = $1', [id]);
  },
};

module.exports = PostModel;
