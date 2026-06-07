const Joi = require('joi');

const UserPayloadSchema = Joi.object({
  name: Joi.string().min(3).max(100).required(),
  email: Joi.string().email().max(100).required(),
  password: Joi.string().min(6).max(255).required(),
  role: Joi.string().valid('user', 'jobseeker', 'recruiter', 'admin').default('user'),
});

const PostAuthenticationPayloadSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const PutAuthenticationPayloadSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const DeleteAuthenticationPayloadSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const CompanyPayloadSchema = Joi.object({
  name: Joi.string().min(2).max(150).required(),
  description: Joi.string().required(),
  location: Joi.string().max(150).required(),
  industry: Joi.string().max(100).allow('', null),
  website: Joi.string().uri().max(255).allow('', null),
});

const CompanyUpdatePayloadSchema = Joi.object({
  name: Joi.string().min(2).max(150).required(),
  description: Joi.string().allow('', null),
  location: Joi.string().max(150).required(),
  industry: Joi.string().max(100).allow('', null),
  website: Joi.string().uri().max(255).allow('', null),
});

const CategoryPayloadSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().allow('', null),
});

const JobPayloadSchema = Joi.object({
  companyId: Joi.string().max(50),
  company_id: Joi.string().max(50),
  categoryId: Joi.string().max(50),
  category_id: Joi.string().max(50),
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().required(),
  location: Joi.string().max(150).allow('', null),
  location_city: Joi.string().max(150).allow('', null),
  type: Joi.string()
    .valid('full-time', 'part-time', 'contract', 'internship', 'remote')
    .default('full-time'),
  job_type: Joi.string().max(50),
  experience_level: Joi.string().max(50).allow('', null),
  location_type: Joi.string().max(50).allow('', null),
  salaryRange: Joi.string().max(100).allow('', null),
  salary_min: Joi.number().allow(null),
  salary_max: Joi.number().allow(null),
  is_salary_visible: Joi.boolean(),
  status: Joi.string().valid('open', 'closed', 'close', 'draft').default('open'),
})
  .or('companyId', 'company_id')
  .or('categoryId', 'category_id');

const ApplicationPayloadSchema = Joi.object({
  user_id: Joi.string().max(50),
  jobId: Joi.string().max(50),
  job_id: Joi.string().max(50),
  coverLetter: Joi.string().allow('', null),
  cover_letter: Joi.string().allow('', null),
  status: Joi.string().valid('pending', 'reviewed', 'accepted', 'rejected').default('pending'),
}).or('jobId', 'job_id');

const ApplicationStatusPayloadSchema = Joi.object({
  status: Joi.string().valid('pending', 'reviewed', 'accepted', 'rejected').required(),
});

module.exports = {
  UserPayloadSchema,
  PostAuthenticationPayloadSchema,
  PutAuthenticationPayloadSchema,
  DeleteAuthenticationPayloadSchema,
  CompanyPayloadSchema,
  CompanyUpdatePayloadSchema,
  CategoryPayloadSchema,
  JobPayloadSchema,
  ApplicationPayloadSchema,
  ApplicationStatusPayloadSchema,
};
