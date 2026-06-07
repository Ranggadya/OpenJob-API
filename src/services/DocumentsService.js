const fs = require('fs/promises');
const path = require('path');

const { nanoid } = require('nanoid');

const pool = require('../config/database');
const NotFoundError = require('../exceptions/NotFoundError');

class DocumentsService {
  async addDocument(userId, payload) {
    const { title, fileUrl, fileType } = payload;
    const id = `document-${nanoid(16)}`;

    const query = {
      text: `
        INSERT INTO documents (id, user_id, title, file_url, file_type)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, user_id, title, file_url, file_type, created_at
      `,
      values: [id, userId, title, fileUrl, fileType],
    };

    const result = await pool.query(query);
    return result.rows[0];
  }

  async getDocuments() {
    const query = {
      text: `
        SELECT id, user_id, title, file_url, file_type, created_at
        FROM documents
        ORDER BY created_at DESC
      `,
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async getDocumentById(id) {
    const query = {
      text: `
        SELECT id, user_id, title, file_url, file_type, created_at
        FROM documents
        WHERE id = $1
      `,
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Document tidak ditemukan');
    }

    return result.rows[0];
  }

  async deleteDocumentById(id) {
    const query = {
      text: 'DELETE FROM documents WHERE id = $1 RETURNING file_url',
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Document gagal dihapus. Id tidak ditemukan');
    }

    await this.deleteFile(result.rows[0].file_url);
  }

  async deleteFile(fileUrl) {
    const filename = path.basename(fileUrl);
    const filePath = path.resolve(__dirname, '..', '..', 'uploads', filename);

    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }
}

module.exports = DocumentsService;
