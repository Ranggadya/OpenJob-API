const ClientError = require('../exceptions/ClientError');

const errorHandler = (err, req, res, next) => {
  if (err.name === 'MulterError') {
    return res.status(400).json({
      status: 'failed',
      message: err.message,
    });
  }

  if (err instanceof ClientError) {
    return res.status(err.statusCode).json({
      status: 'failed',
      message: err.message,
    });
  }

  if (err.code === '23505') {
    return res.status(400).json({
      status: 'failed',
      message: 'Data sudah digunakan',
    });
  }

  if (err.code === '23503') {
    return res.status(400).json({
      status: 'failed',
      message: 'Relasi data tidak valid',
    });
  }

  console.error(err);

  return res.status(500).json({
    status: 'error',
    message: 'Maaf, terjadi kegagalan pada server',
  });
};

module.exports = errorHandler;
