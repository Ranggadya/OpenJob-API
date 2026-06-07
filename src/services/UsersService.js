const bcrypt = require('bcryptjs');
const { nanoid } = require('nanoid');

const pool = require('../config/database');
const AuthenticationError = require('../exceptions/AuthenticationError');
const InvariantError = require('../exceptions/InvariantError');
const NotFoundError = require('../exceptions/NotFoundError');

class UsersService {
  async addUser({ name, email, password, role }) {
    await this.verifyNewEmail(email);

    const id = `user-${nanoid(16)}`;
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = {
      text: `
        INSERT INTO users (id, name, email, password, role)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, email, role, created_at
      `,
      values: [id, name, email, hashedPassword, role],
    };

    const result = await pool.query(query);
    return result.rows[0];
  }

  async verifyNewEmail(email) {
    const query = {
      text: 'SELECT id FROM users WHERE email = $1',
      values: [email],
    };

    const result = await pool.query(query);

    if (result.rowCount > 0) {
      throw new InvariantError('Email sudah digunakan');
    }
  }

  async getUserById(id) {
    const query = {
      text: `
        SELECT id, name, email, role, created_at, updated_at
        FROM users
        WHERE id = $1
      `,
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('User tidak ditemukan');
    }

    return result.rows[0];
  }

  async verifyUserCredential(email, password) {
    const query = {
      text: 'SELECT id, password FROM users WHERE email = $1',
      values: [email],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new AuthenticationError('Email atau password salah');
    }

    const { id, password: hashedPassword } = result.rows[0];
    const passwordMatch = await bcrypt.compare(password, hashedPassword);

    if (!passwordMatch) {
      throw new AuthenticationError('Email atau password salah');
    }

    return id;
  }
}

module.exports = UsersService;
