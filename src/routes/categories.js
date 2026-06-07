const express = require('express');

const auth = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const CategoriesService = require('../services/CategoriesService');
const { CategoryPayloadSchema } = require('../validators/schemas');

const router = express.Router();
const categoriesService = new CategoriesService();

router.get('/', async (req, res, next) => {
  try {
    const categories = await categoriesService.getCategories();

    return res.json({
      status: 'success',
      data: {
        categories,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const category = await categoriesService.getCategoryById(req.params.id);

    return res.json({
      status: 'success',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/', auth, validateRequest(CategoryPayloadSchema), async (req, res, next) => {
  try {
    const category = await categoriesService.addCategory(req.body);

    return res.status(201).json({
      status: 'success',
      message: 'Category berhasil ditambahkan',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', auth, validateRequest(CategoryPayloadSchema), async (req, res, next) => {
  try {
    const category = await categoriesService.editCategoryById(req.params.id, req.body);

    return res.json({
      status: 'success',
      message: 'Category berhasil diperbarui',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    await categoriesService.deleteCategoryById(req.params.id);

    return res.json({
      status: 'success',
      message: 'Category berhasil dihapus',
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
