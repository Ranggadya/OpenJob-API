const { nanoid } = require('nanoid');

const pool = require('../config/database');
const NotFoundError = require('../exceptions/NotFoundError');

const applicationSelectQuery = `
  SELECT
    applications.id,
    applications.user_id,
    users.name AS user_name,
    users.email AS user_email,
    applications.job_id,
    jobs.title AS job_title,
    jobs.company_id,
    companies.name AS company_name,
    applications.cover_letter,
    applications.status,
    applications.created_at,
    applications.updated_at
  FROM applications
  JOIN users ON users.id = applications.user_id
  JOIN jobs ON jobs.id = applications.job_id
  JOIN companies ON companies.id = jobs.company_id
`;

class ApplicationsService {
  async addApplication(userId, payload) {
    const { jobId, job_id, coverLetter, cover_letter, status } = payload;
    const id = `application-${nanoid(16)}`;
    const selectedJobId = jobId || job_id;
    const selectedCoverLetter = coverLetter || cover_letter;

    const query = {
      text: `
        INSERT INTO applications (id, user_id, job_id, cover_letter, status)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
      `,
      values: [id, userId, selectedJobId, selectedCoverLetter, status || 'pending'],
    };

    await pool.query(query);
    return this.getApplicationById(id);
  }

  async getApplications() {
    const query = {
      text: `
        ${applicationSelectQuery}
        ORDER BY applications.created_at DESC
      `,
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async getApplicationById(id) {
    const query = {
      text: `
        ${applicationSelectQuery}
        WHERE applications.id = $1
      `,
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Application tidak ditemukan');
    }

    return result.rows[0];
  }

  async getApplicationsByUserId(userId) {
    const query = {
      text: `
        ${applicationSelectQuery}
        WHERE applications.user_id = $1
        ORDER BY applications.created_at DESC
      `,
      values: [userId],
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async getApplicationsByJobId(jobId) {
    const query = {
      text: `
        ${applicationSelectQuery}
        WHERE applications.job_id = $1
        ORDER BY applications.created_at DESC
      `,
      values: [jobId],
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async editApplicationStatusById(id, status) {
    const query = {
      text: `
        UPDATE applications
        SET status = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING id
      `,
      values: [status, id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Application gagal diperbarui. Id tidak ditemukan');
    }

    return this.getApplicationById(id);
  }

  async deleteApplicationById(id) {
    const query = {
      text: 'DELETE FROM applications WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Application gagal dihapus. Id tidak ditemukan');
    }
  }
}

module.exports = ApplicationsService;
