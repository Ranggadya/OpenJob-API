const AuthenticationError = require('../exceptions/AuthenticationError');
const TokenManager = require('../tokenize/TokenManager');

const auth = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new AuthenticationError('Missing authentication');
    }

    const [type, token] = authorization.split(' ');

    if (type !== 'Bearer' || !token) {
      throw new AuthenticationError('Format token tidak valid');
    }

    const decoded = TokenManager.verifyAccessToken(token);
    req.auth = {
      id: decoded.id,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = auth;
