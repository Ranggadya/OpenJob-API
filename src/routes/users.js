const express = require('express');

const UsersService = require('../services/UsersService');
const validateRequest = require('../middleware/validateRequest');
const { UserPayloadSchema } = require('../validators/schemas');

const router = express.Router();
const usersService = new UsersService();

router.post('/', validateRequest(UserPayloadSchema), async (req, res, next) => {
  try {
    const user = await usersService.addUser(req.body);

    return res.status(201).json({
      status: 'success',
      message: 'User berhasil ditambahkan',
      data: user,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const user = await usersService.getUserById(req.params.id);

    return res.json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
