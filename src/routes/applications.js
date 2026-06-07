const express = require('express');

const auth = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const ApplicationsService = require('../services/ApplicationsService');
const {
  ApplicationPayloadSchema,
  ApplicationStatusPayloadSchema,
} = require('../validators/schemas');

const router = express.Router();
const applicationsService = new ApplicationsService();

router.post('/', auth, validateRequest(ApplicationPayloadSchema), async (req, res, next) => {
  try {
    const application = await applicationsService.addApplication(req.auth.id, req.body);

    return res.status(201).json({
      status: 'success',
      message: 'Application berhasil ditambahkan',
      data: application,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const applications = await applicationsService.getApplications();

    return res.json({
      status: 'success',
      data: {
        applications,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/user/:userId', auth, async (req, res, next) => {
  try {
    const applications = await applicationsService.getApplicationsByUserId(req.params.userId);

    return res.json({
      status: 'success',
      data: {
        applications,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/job/:jobId', auth, async (req, res, next) => {
  try {
    const applications = await applicationsService.getApplicationsByJobId(req.params.jobId);

    return res.json({
      status: 'success',
      data: {
        applications,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const application = await applicationsService.getApplicationById(req.params.id);

    return res.json({
      status: 'success',
      data: application,
    });
  } catch (error) {
    return next(error);
  }
});

router.put(
  '/:id',
  auth,
  validateRequest(ApplicationStatusPayloadSchema),
  async (req, res, next) => {
    try {
      const application = await applicationsService.editApplicationStatusById(
        req.params.id,
        req.body.status,
      );

      return res.json({
        status: 'success',
        message: 'Application berhasil diperbarui',
        data: application,
      });
    } catch (error) {
      return next(error);
    }
  },
);

router.delete('/:id', auth, async (req, res, next) => {
  try {
    await applicationsService.deleteApplicationById(req.params.id);

    return res.json({
      status: 'success',
      message: 'Application berhasil dihapus',
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
