const { nanoid } = require('nanoid');

const pool = require('../config/database');
const NotFoundError = require('../exceptions/NotFoundError');

const bookmarkSelectQuery = `
  SELECT
    bookmarks.id,
    bookmarks.user_id,
    bookmarks.job_id,
    jobs.title AS job_title,
    jobs.company_id,
    companies.name AS company_name,
    jobs.category_id,
    categories.name AS category_name,
    jobs.location,
    jobs.type,
    jobs.salary_range,
    jobs.status AS job_status,
    bookmarks.created_at
  FROM bookmarks
  JOIN jobs ON jobs.id = bookmarks.job_id
  JOIN companies ON companies.id = jobs.company_id
  JOIN categories ON categories.id = jobs.category_id
`;

class BookmarksService {
  async addBookmark(userId, jobId) {
    const id = `bookmark-${nanoid(16)}`;

    const query = {
      text: `
        INSERT INTO bookmarks (id, user_id, job_id)
        VALUES ($1, $2, $3)
        RETURNING id
      `,
      values: [id, userId, jobId],
    };

    await pool.query(query);
    return this.getBookmarkById(id);
  }

  async getBookmarkById(id) {
    const query = {
      text: `
        ${bookmarkSelectQuery}
        WHERE bookmarks.id = $1
      `,
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Bookmark tidak ditemukan');
    }

    return result.rows[0];
  }

  async getBookmarkByJobAndId(userId, jobId, bookmarkId) {
    const query = {
      text: `
        ${bookmarkSelectQuery}
        WHERE bookmarks.user_id = $1
          AND bookmarks.job_id = $2
          AND bookmarks.id = $3
      `,
      values: [userId, jobId, bookmarkId],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Bookmark tidak ditemukan');
    }

    return result.rows[0];
  }

  async getBookmarksByUserId(userId) {
    const query = {
      text: `
        ${bookmarkSelectQuery}
        WHERE bookmarks.user_id = $1
        ORDER BY bookmarks.created_at DESC
      `,
      values: [userId],
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async deleteBookmarkByUserAndJob(userId, jobId) {
    const query = {
      text: `
        DELETE FROM bookmarks
        WHERE user_id = $1 AND job_id = $2
        RETURNING id
      `,
      values: [userId, jobId],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Bookmark gagal dihapus. Data tidak ditemukan');
    }
  }
}

module.exports = BookmarksService;
