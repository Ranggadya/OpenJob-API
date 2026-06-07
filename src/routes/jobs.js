const express = require('express');

const auth = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const JobsService = require('../services/JobsService');
const BookmarksService = require('../services/BookmarksService');
const { JobPayloadSchema } = require('../validators/schemas');

const router = express.Router();
const jobsService = new JobsService();
const bookmarksService = new BookmarksService();

router.get('/', async (req, res, next) => {
  try {
    const jobs = await jobsService.getJobs({
      title: req.query.title,
      companyName: req.query['company-name'],
    });

    return res.json({
      status: 'success',
      data: {
        jobs,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/company/:companyId', async (req, res, next) => {
  try {
    const jobs = await jobsService.getJobsByCompanyId(req.params.companyId);

    return res.json({
      status: 'success',
      data: {
        jobs,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/category/:categoryId', async (req, res, next) => {
  try {
    const jobs = await jobsService.getJobsByCategoryId(req.params.categoryId);

    return res.json({
      status: 'success',
      data: {
        jobs,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/:jobId/bookmark', auth, async (req, res, next) => {
  try {
    const bookmark = await bookmarksService.addBookmark(req.auth.id, req.params.jobId);

    return res.status(201).json({
      status: 'success',
      message: 'Bookmark berhasil ditambahkan',
      data: bookmark,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:jobId/bookmark/:id', auth, async (req, res, next) => {
  try {
    const bookmark = await bookmarksService.getBookmarkByJobAndId(
      req.auth.id,
      req.params.jobId,
      req.params.id,
    );

    return res.json({
      status: 'success',
      data: bookmark,
    });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:jobId/bookmark', auth, async (req, res, next) => {
  try {
    await bookmarksService.deleteBookmarkByUserAndJob(req.auth.id, req.params.jobId);

    return res.json({
      status: 'success',
      message: 'Bookmark berhasil dihapus',
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const job = await jobsService.getJobById(req.params.id);

    return res.json({
      status: 'success',
      data: job,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/', auth, validateRequest(JobPayloadSchema), async (req, res, next) => {
  try {
    const job = await jobsService.addJob(req.body);

    return res.status(201).json({
      status: 'success',
      message: 'Job berhasil ditambahkan',
      data: job,
    });
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', auth, validateRequest(JobPayloadSchema), async (req, res, next) => {
  try {
    const job = await jobsService.editJobById(req.params.id, req.body);

    return res.json({
      status: 'success',
      message: 'Job berhasil diperbarui',
      data: job,
    });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    await jobsService.deleteJobById(req.params.id);

    return res.json({
      status: 'success',
      message: 'Job berhasil dihapus',
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
