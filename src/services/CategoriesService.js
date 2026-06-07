const { nanoid } = require('nanoid');

const pool = require('../config/database');
const NotFoundError = require('../exceptions/NotFoundError');

class CategoriesService {
  async addCategory(payload) {
    const { name, description } = payload;
    const id = `category-${nanoid(16)}`;

    const query = {
      text: `
        INSERT INTO categories (id, name, description)
        VALUES ($1, $2, $3)
        RETURNING id, name, description, created_at
      `,
      values: [id, name, description],
    };

    const result = await pool.query(query);
    return result.rows[0];
  }

  async getCategories() {
    const query = {
      text: `
        SELECT id, name, description, created_at
        FROM categories
        ORDER BY created_at DESC
      `,
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async getCategoryById(id) {
    const query = {
      text: `
        SELECT id, name, description, created_at
        FROM categories
        WHERE id = $1
      `,
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Category tidak ditemukan');
    }

    return result.rows[0];
  }

  async editCategoryById(id, payload) {
    const { name, description } = payload;

    const query = {
      text: `
        UPDATE categories
        SET name = $1,
            description = $2
        WHERE id = $3
        RETURNING id, name, description, created_at
      `,
      values: [name, description, id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Category gagal diperbarui. Id tidak ditemukan');
    }

    return result.rows[0];
  }

  async deleteCategoryById(id) {
    const query = {
      text: 'DELETE FROM categories WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Category gagal dihapus. Id tidak ditemukan');
    }
  }
}

module.exports = CategoriesService;
