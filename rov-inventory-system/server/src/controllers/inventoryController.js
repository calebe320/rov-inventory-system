const SparePart = require('../models/SparePart');
const Category = require('../models/Category');
const { validationResult } = require('express-validator');
const { logMovement } = require('./movementsController');
// Obtener todas las categorías
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// Crear nueva categoría
exports.createCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const category = new Category(req.body);
    await category.save();

    res.status(201).json({
      success: true,
      data: category
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        message: 'La categoría ya existe' 
      });
    }
    next(error);
  }
};

// Obtener repuestos con filtros avanzados
exports.getSpareParts = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      location, 
      critical, 
      isElectronicCard,
      status,
      search 
    } = req.query;
    
    // Construir filtros
    const filters = {};
    if (category && category !== 'all') filters.category = category;
    if (location && location !== 'all') filters.location = location;
    if (critical !== undefined) filters.critical = critical === 'true';
    if (isElectronicCard !== undefined) filters.isElectronicCard = isElectronicCard === 'true';
    if (status && status !== 'all') filters.status = status;
    
    // Búsqueda por texto
    if (search) {
      filters.$or = [
        { code: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } }
      ];
    }
    
    const spareParts = await SparePart.find(filters)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await SparePart.countDocuments(filters);
    
    res.json({
      success: true,
      data: spareParts,
      pagination: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};









// Obtener todos los repuestos
exports.getSpareParts = async (req, res, next) => {
  try {
    const spareParts = await SparePart.find();
    res.json({
      success: true,
      count: spareParts.length,
      data: spareParts
    });
  } catch (error) {
    next(error);
  }
};

// Obtener repuestos críticos
exports.getCriticalItems = async (req, res, next) => {
  try {
    const criticalItems = await SparePart.find({
      $expr: { $lte: ['$currentStock', '$minStock'] }
    });
    
    res.json({
      success: true,
      count: criticalItems.length,
      data: criticalItems
    });
  } catch (error) {
    next(error);
  }
};

// Obtener un repuesto específico
exports.getSparePart = async (req, res, next) => {
  try {
    const sparePart = await SparePart.findById(req.params.id);
    
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Repuesto no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: sparePart
    });
  } catch (error) {
    next(error);
  }
};

// Crear un nuevo repuesto
exports.createSparePart = async (req, res, next) => {
  try {
    const sparePart = new SparePart(req.body);
    await sparePart.save();
    
    res.status(201).json({
      success: true,
      data: sparePart
    });
    req.movementData = {
      type: 'creacion',
      entity: 'repuesto',
      entityId: sparePart._id,
      entityName: sparePart.name,
      details: `Creación de repuesto: ${sparePart.code} - ${sparePart.name}`,
      user: req.user.name,
      userEmail: req.user.email,
      newData: sparePart
    };
  } catch (error) {
    next(error);
  }

};

// Actualizar un repuesto
exports.updateSparePart = async (req, res, next) => {
  try {
    const sparePart = await SparePart.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Repuesto no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: sparePart
    });
    req.movementData = {
      type: 'actualizacion',
      entity: 'repuesto',
      entityId: sparePart._id,
      entityName: sparePart.name,
      details: `Actualización de repuesto: ${sparePart.code}`,
      user: req.user.name,
      userEmail: req.user.email,
      previousData: oldPart,
      newData: sparePart
    };
  } catch (error) {
    next(error);
  }
};

// Eliminar un repuesto
exports.deleteSparePart = async (req, res, next) => {
  try {
    const sparePart = await SparePart.findByIdAndDelete(req.params.id);
    
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Repuesto no encontrado'
      });
    }
    
    res.json({
      success: true,
      message: 'Repuesto eliminado correctamente'
    });
    req.movementData = {
      type: 'eliminacion',
      entity: 'repuesto',
      entityId: sparePart._id,
      entityName: sparePart.name,
      details: `Eliminación de repuesto: ${sparePart.code} - ${sparePart.name}`,
      user: req.user.name,
      userEmail: req.user.email,
      previousData: sparePart
    };
  } catch (error) {
    next(error);
  }
};