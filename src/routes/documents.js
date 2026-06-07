const express = require('express');

const auth = require('../middleware/auth');
const upload = require('../middleware/uploadMiddleware');
const InvariantError = require('../exceptions/InvariantError');
const DocumentsService = require('../services/DocumentsService');

const router = express.Router();
const documentsService = new DocumentsService();

router.get('/', async (req, res, next) => {
  try {
    const documents = await documentsService.getDocuments();

    return res.json({
      status: 'success',
      data: {
        documents,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const document = await documentsService.getDocumentById(req.params.id);

    return res.json({
      status: 'success',
      data: document,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/', auth, upload.single('document'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new InvariantError('Document wajib diunggah');
    }

    const document = await documentsService.addDocument(req.auth.id, {
      title: req.body.title || req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Document berhasil diunggah',
      data: document,
    });
  } catch (error) {
    if (req.file) {
      await documentsService.deleteFile(`/uploads/${req.file.filename}`);
    }

    return next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    await documentsService.deleteDocumentById(req.params.id);

    return res.json({
      status: 'success',
      message: 'Document berhasil dihapus',
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
