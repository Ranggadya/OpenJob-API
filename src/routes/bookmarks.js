const express = require('express');

const auth = require('../middleware/auth');
const BookmarksService = require('../services/BookmarksService');

const router = express.Router();
const bookmarksService = new BookmarksService();

router.get('/', auth, async (req, res, next) => {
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
