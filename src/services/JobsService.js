const { nanoid } = require('nanoid');

const pool = require('../config/database');
const NotFoundError = require('../exceptions/NotFoundError');

const jobSelectQuery = `
  SELECT
    jobs.id,
    jobs.company_id,
    companies.name AS company_name,
    jobs.category_id,
    categories.name AS category_name,
    jobs.title,
    jobs.description,
    jobs.location,
    jobs.type,
    jobs.salary_range,
    jobs.status,
    jobs.created_at,
    jobs.updated_at
  FROM jobs
  JOIN companies ON companies.id = jobs.company_id
  JOIN categories ON categories.id = jobs.category_id
`;

class JobsService {
  async addJob(payload) {
    const {
      companyId,
      company_id,
      categoryId,
      category_id,
      title,
      description,
      location,
      location_city,
      type,
      job_type,
      salaryRange,
      salary_min,
      salary_max,
      status,
    } = payload;
    const id = `job-${nanoid(16)}`;
    const selectedCompanyId = companyId || company_id;
    const selectedCategoryId = categoryId || category_id;
    const selectedType = job_type || type;
    const selectedLocation = location || location_city;
    const selectedSalaryRange = salaryRange
      || (
        salary_min || salary_max
          ? `${salary_min || ''}-${salary_max || ''}`
          : null
      );

    const query = {
      text: `
        INSERT INTO jobs (
          id, company_id, category_id, title, description, location, type, salary_range, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
      `,
      values: [
        id,
        selectedCompanyId,
        selectedCategoryId,
        title,
        description,
        selectedLocation,
        selectedType,
        selectedSalaryRange,
        status,
      ],
    };

    await pool.query(query);
    return this.getJobById(id);
  }

  async getJobs({ title, companyName } = {}) {
    const conditions = [];
    const values = [];

    if (title) {
      values.push(`%${title}%`);
      conditions.push(`jobs.title ILIKE $${values.length}`);
    }

    if (companyName) {
      values.push(`%${companyName}%`);
      conditions.push(`companies.name ILIKE $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = {
      text: `
        ${jobSelectQuery}
        ${whereClause}
        ORDER BY jobs.created_at DESC
      `,
      values,
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async getJobById(id) {
    const query = {
      text: `
        ${jobSelectQuery}
        WHERE jobs.id = $1
      `,
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Job tidak ditemukan');
    }

    return result.rows[0];
  }

  async getJobsByCompanyId(companyId) {
    const query = {
      text: `
        ${jobSelectQuery}
        WHERE jobs.company_id = $1
        ORDER BY jobs.created_at DESC
      `,
      values: [companyId],
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async getJobsByCategoryId(categoryId) {
    const query = {
      text: `
        ${jobSelectQuery}
        WHERE jobs.category_id = $1
        ORDER BY jobs.created_at DESC
      `,
      values: [categoryId],
    };

    const result = await pool.query(query);
    return result.rows;
  }

  async editJobById(id, payload) {
    const {
      companyId,
      company_id,
      categoryId,
      category_id,
      title,
      description,
      location,
      location_city,
      type,
      job_type,
      salaryRange,
      salary_min,
      salary_max,
      status,
    } = payload;
    const selectedCompanyId = companyId || company_id;
    const selectedCategoryId = categoryId || category_id;
    const selectedType = job_type || type;
    const selectedLocation = location || location_city;
    const selectedSalaryRange = salaryRange
      || (
        salary_min || salary_max
          ? `${salary_min || ''}-${salary_max || ''}`
          : null
      );

    const query = {
      text: `
        UPDATE jobs
        SET company_id = $1,
            category_id = $2,
            title = $3,
            description = $4,
            location = $5,
            type = $6,
            salary_range = $7,
            status = $8,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $9
        RETURNING id
      `,
      values: [
        selectedCompanyId,
        selectedCategoryId,
        title,
        description,
        selectedLocation,
        selectedType,
        selectedSalaryRange,
        status,
        id,
      ],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Job gagal diperbarui. Id tidak ditemukan');
    }

    return this.getJobById(id);
  }

  async deleteJobById(id) {
    const query = {
      text: 'DELETE FROM jobs WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await pool.query(query);

    if (result.rowCount === 0) {
      throw new NotFoundError('Job gagal dihapus. Id tidak ditemukan');
    }
  }
}

module.exports = JobsService;
