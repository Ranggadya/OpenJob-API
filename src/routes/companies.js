const express = require('express');

const auth = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const CompaniesService = require('../services/CompaniesService');
const { CompanyPayloadSchema, CompanyUpdatePayloadSchema } = require('../validators/schemas');

const router = express.Router();
const companiesService = new CompaniesService();

router.get('/', async (req, res, next) => {
  try {
    const companies = await companiesService.getCompanies();

    return res.json({
      status: 'success',
      data: {
        companies,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const company = await companiesService.getCompanyById(req.params.id);

    return res.json({
      status: 'success',
      data: company,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/', auth, validateRequest(CompanyPayloadSchema), async (req, res, next) => {
  try {
    const company = await companiesService.addCompany(req.auth.id, req.body);

    return res.status(201).json({
      status: 'success',
      message: 'Company berhasil ditambahkan',
      data: company,
    });
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', auth, validateRequest(CompanyUpdatePayloadSchema), async (req, res, next) => {
  try {
    const company = await companiesService.editCompanyById(req.params.id, req.body);

    return res.json({
      status: 'success',
      message: 'Company berhasil diperbarui',
      data: company,
    });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    await companiesService.deleteCompanyById(req.params.id);

    return res.json({
      status: 'success',
      message: 'Company berhasil dihapus',
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
