const express = require('express');

const UsersService = require('../services/UsersService');
const AuthenticationsService = require('../services/AuthenticationsService');
const TokenManager = require('../tokenize/TokenManager');
const validateRequest = require('../middleware/validateRequest');
const auth = require('../middleware/auth');
const {
  PostAuthenticationPayloadSchema,
  PutAuthenticationPayloadSchema,
  DeleteAuthenticationPayloadSchema,
} = require('../validators/schemas');

const router = express.Router();
const usersService = new UsersService();
const authenticationsService = new AuthenticationsService();

router.post('/', validateRequest(PostAuthenticationPayloadSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const id = await usersService.verifyUserCredential(email, password);

    const accessToken = TokenManager.generateAccessToken({ id });
    const refreshToken = TokenManager.generateRefreshToken({ id });

    await authenticationsService.addRefreshToken(refreshToken);

    return res.json({
      status: 'success',
      message: 'Authentication berhasil ditambahkan',
      data: {
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.put('/', validateRequest(PutAuthenticationPayloadSchema), async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    await authenticationsService.verifyRefreshToken(refreshToken);
    const { id } = TokenManager.verifyRefreshToken(refreshToken);
    const accessToken = TokenManager.generateAccessToken({ id });

    return res.json({
      status: 'success',
      message: 'Access token berhasil diperbarui',
      data: {
        accessToken,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.delete(
  '/',
  auth,
  validateRequest(DeleteAuthenticationPayloadSchema),
  async (req, res, next) => {
    try {
      const { refreshToken } = req.body;

      await authenticationsService.verifyRefreshToken(refreshToken);
      await authenticationsService.deleteRefreshToken(refreshToken);

      return res.json({
        status: 'success',
        message: 'Refresh token berhasil dihapus',
      });
    } catch (error) {
      return next(error);
    }
  },
);

module.exports = router;
