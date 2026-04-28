const pool = require('../config/database');

const UserModel = {
  async findById(id) {
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  },

  async create({ name, email, password, role = 'student' }) {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, name, email, role, created_at`,
      [name, email, password, role]
    );
    return result.rows[0];
  },

  async update(id, { name, email }) {
    const result = await pool.query(
      `UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email), updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, email, role, created_at`,
      [name, email, id]
    );
    return result.rows[0];
  },

  async getManagedClubs(userId) {
    const result = await pool.query(
      'SELECT * FROM clubs WHERE manager_id = $1',
      [userId]
    );
    return result.rows;
  },
};

module.exports = UserModel;
