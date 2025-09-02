const express = require('express');
const { body, param } = require('express-validator'); // ← Añade param aquí
const { 
  getCategories, 
  createCategory, 
  deleteCategory, // ← Añade esta importación
  getCategoryStats // ← Añade esta importación
} = require('../controllers/categoriesController');
const auth = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(auth);

// GET /api/categories - Obtener todas las categorías
router.get('/', getCategories);

// POST /api/categories - Crear nueva categoría
router.post('/', [
  body('name').notEmpty().withMessage('El nombre de la categoría es requerido')
], createCategory);

// DELETE /api/categories/:id - Eliminar categoría
router.delete('/:id', [
  param('id').isMongoId().withMessage('ID inválido')
], deleteCategory);

// GET /api/categories/stats - Obtener estadísticas
router.get('/stats', getCategoryStats);

module.exports = router;