const { nanoid } = require('nanoid');

const pool = require('../config/database');
const NotFoundError = require('../exceptions/NotFoundError');

class CompaniesService {
  async addCompany(userId, payload) {
    const { name, description, location, industry, website } = payload;
    const id = `company-${nanoid(16)}`;

    const query = {
      text: `
        INSERT INTO companies (id, user_id, name, description, location, industry, website)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, user_id, name, description, location, industry, website, created_at, updated_at
      `,
      values: [id, userId, name, description, location, industry, website],
    };

    const result = await pool.query(query);
    return result.rows[0];
  }

  async getCompanies() {
    const query = {
      text: `
        SELECT id, user_id, name, description, location, industry, website, created_at, updated_at
        FROM companies
        ORDER BY created_at DESC
      `,
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async getCompanyById(id) {
    const query = {
      text: `
        SELECT id, user_id, name, description, location, industry, website, created_at, updated_at
        FROM companies
        WHERE id = $1
      `,
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Company tidak ditemukan');
    }

    return result.rows[0];
  }

  async editCompanyById(id, payload) {
    const { name, description, location, industry, website } = payload;

    const query = {
      text: `
        UPDATE companies
        SET name = $1,
            description = $2,
            location = $3,
            industry = $4,
            website = $5,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $6
        RETURNING id, user_id, name, description, location, industry, website, created_at, updated_at
      `,
      values: [name, description, location, industry, website, id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Company gagal diperbarui. Id tidak ditemukan');
    }

    return result.rows[0];
  }

  async deleteCompanyById(id) {
    const query = {
      text: 'DELETE FROM companies WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Company gagal dihapus. Id tidak ditemukan');
    }
  }
}

module.exports = CompaniesService;
