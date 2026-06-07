const express = require('express');

const auth = require('../middleware/auth');
const UsersService = require('../services/UsersService');
const ApplicationsService = require('../services/ApplicationsService');
const BookmarksService = require('../services/BookmarksService');

const router = express.Router();
const usersService = new UsersService();
const applicationsService = new ApplicationsService();
const bookmarksService = new BookmarksService();

router.get('/', auth, async (req, res, next) => {
  try {
    const user = await usersService.getUserById(req.auth.id);

    return res.json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/applications', auth, async (req, res, next) => {
  try {
    const applications = await applicationsService.getApplicationsByUserId(req.auth.id);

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

router.get('/bookmarks', auth, async (req, res, next) => {
  try {
    const bookmarks = await bookmarksService.getBookmarksByUserId(req.auth.id);

    return res.json({
      status: 'success',
      data: {
        bookmarks,
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
