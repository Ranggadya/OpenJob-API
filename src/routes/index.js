const express = require('express');
const usersRoutes = require('./users');
const authenticationsRoutes = require('./authentications');
const profileRoutes = require('./profile');
const companiesRoutes = require('./companies');
const categoriesRoutes = require('./categories');
const jobsRoutes = require('./jobs');
const applicationsRoutes = require('./applications');
const bookmarksRoutes = require('./bookmarks');
const documentsRoutes = require('./documents');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'OpenJob API versi 1 berjalan',
  });
});

router.use('/users', usersRoutes);
router.use('/authentications', authenticationsRoutes);
router.use('/profile', profileRoutes);
router.use('/companies', companiesRoutes);
router.use('/categories', categoriesRoutes);
router.use('/jobs', jobsRoutes);
router.use('/applications', applicationsRoutes);
router.use('/bookmarks', bookmarksRoutes);
router.use('/documents', documentsRoutes);

module.exports = router;
