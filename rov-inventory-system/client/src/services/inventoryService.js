import api from './api';

export const inventoryService = {
  // ==================== REPUESTOS ====================
  
  // Obtener todos los repuestos
  getSpareParts: (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    return api.get(`/inventory?${queryParams.toString()}`);
  },

  // Obtener un repuesto específico
  getSparePart: (id) => {
    return api.get(`/inventory/${id}`);
  },

  // Crear un nuevo repuesto
  createSparePart: (data) => {
    return api.post('/inventory', data);
  },

  // Actualizar un repuesto existente
  updateSparePart: (id, data) => {
    return api.put(`/inventory/${id}`, data);
  },

  // Eliminar un repuesto
  deleteSparePart: (id) => {
    return api.delete(`/inventory/${id}`);
  },

  // Obtener repuestos críticos (stock bajo)
  getCriticalItems: () => {
    return api.get('/inventory/critical');
  },

  // ==================== CATEGORÍAS ====================

  // Obtener todas las categorías
  getCategories: () => {
    return api.get('/categories');
  },

  // Crear nueva categoría
  createCategory: (data) => {
    return api.post('/categories', data);
  },

  // Actualizar categoría existente
  updateCategory: (id, data) => {
    return api.put(`/categories/${id}`, data);
  },

  // Eliminar categoría
  deleteCategory: (id) => {
    return api.delete(`/categories/${id}`);
  },
  getCategoryStats: () => {
    return api.get('/categories/stats');
},


  // ==================== MOVIMIENTOS ====================

  // Obtener movimientos con filtros
  getMovements: (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    return api.get(`/movements?${queryParams.toString()}`);
  },

  // Crear nuevo movimiento
  createMovement: (data) => {
    return api.post('/movements', data);
  },
  getAllMovements: (params = {}) => {
  const queryParams = new URLSearchParams();
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
      queryParams.append(key, params[key]);
    }
  });
  return api.get(`/movements/all?${queryParams.toString()}`);
  },
  generateMovementsReport: (format = 'pdf', filters = {}) => {
  const params = new URLSearchParams();
  params.append('format', format);
  
  Object.keys(filters).forEach(key => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
      params.append(key, filters[key]);
    }
  });
  
  return api.get(`/movements/report?${params.toString()}`, {
    responseType: 'blob',
    timeout: 300000
  });
},




  // ==================== REPORTES ====================

  // Generar reporte de inventario
  generateInventoryReport: (format = 'pdf', category = 'all') => {
    const params = new URLSearchParams();
    params.append('format', format);
    if (category && category !== 'all') {
      params.append('category', category);
    }
    
    return api.get(`/reports/inventory?${params.toString()}`, {
      responseType: 'blob',
      timeout: 300000 // 5 minutos timeout para reportes grandes
    });
  },

  // Generar reporte de items críticos
  generateCriticalReport: (format = 'pdf') => {
    return api.get(`/reports/critical?format=${format}`, {
      responseType: 'blob',
      timeout: 300000
    });
  },

  // Generar reporte de movimientos
  generateMovementsReport: (format = 'pdf', filters = {}) => {
    const params = new URLSearchParams();
    params.append('format', format);
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    return api.get(`/reports/movements?${params.toString()}`, {
      responseType: 'blob',
      timeout: 300000
    });
  },

  // ==================== ESTADÍSTICAS ====================

  // Obtener estadísticas del inventario
  getInventoryStats: () => {
    return api.get('/inventory/stats');
  },

  // Obtener estadísticas por categoría
  getCategoryStats: () => {
    return api.get('/categories/stats');
  },

  // ==================== UTILIDADES ====================

  // Buscar repuestos avanzado
  searchSpareParts: (searchTerm, filters = {}) => {
    const params = new URLSearchParams();
    params.append('search', searchTerm);
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    return api.get(`/inventory/search?${params.toString()}`);
  },

  // Verificar código único
  checkCodeUnique: (code) => {
    return api.get(`/inventory/check-code/${code}`);
  },

  // Importar datos desde archivo
  importData: (formData) => {
    return api.post('/inventory/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 300000
    });
  },

  // Exportar datos a archivo
  exportData: (format = 'json', filters = {}) => {
    const params = new URLSearchParams();
    params.append('format', format);
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    return api.get(`/inventory/export?${params.toString()}`, {
      responseType: 'blob',
      timeout: 300000
    });
  },

  // ==================== BACKUP Y RESTAURACIÓN ====================

  // Crear backup de la base de datos
  createBackup: () => {
    return api.get('/backup/create', {
      responseType: 'blob',
      timeout: 600000 // 10 minutos para backup
    });
  },

  // Restaurar backup
  restoreBackup: (formData) => {
    return api.post('/backup/restore', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 600000
    });
  },

  // ==================== VALIDACIONES ====================

  // Validar datos antes de enviar
  validateSparePart: (data) => {
    return api.post('/inventory/validate', data);
  },

  // Validar categoría
  validateCategory: (data) => {
    return api.post('/categories/validate', data);
  },

  // ==================== SISTEMA ====================

  // Health check del servidor
  healthCheck: () => {
    return api.get('/health');
  },

  // Obtener información del sistema
  getSystemInfo: () => {
    return api.get('/system/info');
  },

  // Limpiar cache
  clearCache: () => {
    return api.post('/system/clear-cache');
  }
};

// Función utilitaria para descargar archivos
export const downloadFile = (blobData, filename) => {
  try {
    const blob = new Blob([blobData]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error downloading file:', error);
    return false;
  }
};

// Función utilitaria para manejar errores de API
export const handleApiError = (error) => {
  if (error.response) {
    // El servidor respondió con un código de error
    const { status, data } = error.response;
    
    switch (status) {
      case 401:
        return 'No autorizado. Por favor inicie sesión nuevamente.';
      case 403:
        return 'Acceso denegado. No tiene permisos para esta acción.';
      case 404:
        return 'Recurso no encontrado.';
      case 409:
        return data.message || 'Conflicto de datos.';
      case 422:
        return 'Datos de entrada inválidos.';
      case 500:
        return 'Error interno del servidor. Por favor contacte al administrador.';
      case 503:
        return 'Servicio no disponible. Por favor intente más tarde.';
      default:
        return data.message || `Error del servidor (${status}).`;
    }
  } else if (error.request) {
    // La request fue hecha pero no se recibió respuesta
    return 'Error de conexión. Verifique su conexión a internet e intente nuevamente.';
  } else {
    // Error al configurar la request
    return 'Error de configuración. Por favor contacte al administrador.';
  }
};

// Función utilitaria para formatear respuestas de error
export const formatErrorResponse = (error) => {
  return {
    success: false,
    message: handleApiError(error),
    error: error.response?.data || error.message,
    timestamp: new Date().toISOString()
  };
};

// Función utilitaria para manejar respuestas exitosas
export const formatSuccessResponse = (data, message = 'Operación exitosa') => {
  return {
    success: true,
    message,
    data: data.data || data,
    timestamp: new Date().toISOString()
  };
};

export default inventoryService;