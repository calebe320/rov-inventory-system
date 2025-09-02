import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Table, Button, Form, 
  Modal, Badge, Spinner, Alert 
} from 'react-bootstrap';
import { useInventory } from '../contexts/InventoryContext';

const Categories = () => {
  const { categories, loading, error, addCategory, deleteCategory, refreshData } = useInventory();
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', isElectronic: false });
  const [categoryStats, setCategoryStats] = useState({});
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadCategoryStats();
  }, [categories]);

  const loadCategoryStats = async () => {
    // Simular estadísticas (en producción vendrían del backend)
    const stats = {};
    categories.forEach(cat => {
      stats[cat.name || cat] = {
        total: Math.floor(Math.random() * 20) + 1,
        critical: Math.floor(Math.random() * 5)
      };
    });
    setCategoryStats(stats);
  };

  const handleAddCategory = async (categoryData) => {
    setActionLoading(true);
    try {
      await addCategory(categoryData);
      showAlert('Categoría agregada correctamente', 'success');
      setShowModal(false);
      setNewCategory({ name: '', description: '', isElectronic: false });
      await refreshData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Error al crear categoría', 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCategory = async (category) => {
    if (window.confirm(`¿Estás seguro de eliminar la categoría "${category.name || category}"?`)) {
      setActionLoading(true);
      try {
        // Si es un objeto con _id (de la base de datos)
        if (category._id) {
          await deleteCategory(category._id);
        } else {
          // Si es un string (modo demo)
          showAlert('Categoría eliminada (modo demo)', 'info');
        }
        showAlert('Categoría eliminada correctamente', 'success');
        await refreshData();
      } catch (err) {
        const errorMsg = err.response?.data?.message || 'Error al eliminar categoría';
        if (err.response?.data?.count) {
          showAlert(`${errorMsg} - ${err.response.data.count} repuestos afectados`, 'warning');
        } else {
          showAlert(errorMsg, 'danger');
        }
      } finally {
        setActionLoading(false);
      }
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando categorías...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container fluid>
      {alert.show && (
        <Alert variant={alert.type} className="position-fixed top-0 end-0 m-3" style={{ zIndex: 1050 }}>
          {alert.message}
        </Alert>
      )}

      <Row className="mb-4">
        <Col>
          <h1 className="h2">Gestión de Categorías</h1>
          <p className="text-muted">Organiza tus repuestos por categorías</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => setShowModal(true)} 
            disabled={actionLoading}
          >
            {actionLoading ? <Spinner size="sm" /> : <i className="bi bi-plus-circle me-2"></i>}
            Nueva Categoría
          </Button>
        </Col>
      </Row>

      <Row>
        <Col md={8}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Lista de Categorías</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive striped hover>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Tipo</th>
                    <th>Repuestos</th>
                    <th>Críticos</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => {
                    const stats = categoryStats[category.name || category] || { total: 0, critical: 0 };
                    return (
                      <tr key={category._id || category}>
                        <td>
                          <strong>{category.name || category}</strong>
                        </td>
                        <td>
                          <small className="text-muted">
                            {category.description || 'Sin descripción'}
                          </small>
                        </td>
                        <td>
                          <Badge bg={category.isElectronic ? 'info' : 'secondary'}>
                            {category.isElectronic ? 'Electrónica' : 'General'}
                          </Badge>
                        </td>
                        <td>
                          <span className="badge bg-primary rounded-pill">
                            {stats.total} items
                          </span>
                        </td>
                        <td>
                          {stats.critical > 0 ? (
                            <span className="badge bg-danger rounded-pill">
                              {stats.critical} críticos
                            </span>
                          ) : (
                            <span className="badge bg-success rounded-pill">
                              0 críticos
                            </span>
                          )}
                        </td>
                        <td>
                          <Button 
                            variant="outline-secondary" 
                            size="sm" 
                            className="me-1"
                            title="Editar"
                            disabled={actionLoading}
                          >
                            <i className="bi bi-pencil"></i>
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteCategory(category)}
                            title="Eliminar"
                            disabled={actionLoading}
                          >
                            {actionLoading ? (
                              <Spinner size="sm" />
                            ) : (
                              <i className="bi bi-trash"></i>
                            )}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="sticky-top" style={{ top: '100px' }}>
            <Card.Header>
              <h6 className="mb-0">Estadísticas</h6>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Total categorías:</span>
                <strong>{categories.length}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Categorías electrónicas:</span>
                <strong>{categories.filter(c => c.isElectronic).length}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Total repuestos:</span>
                <strong>{Object.values(categoryStats).reduce((sum, stat) => sum + stat.total, 0)}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Repuestos críticos:</span>
                <strong className="text-danger">
                  {Object.values(categoryStats).reduce((sum, stat) => sum + stat.critical, 0)}
                </strong>
              </div>
              <hr />
              <small className="text-muted">
                Las categorías no se pueden eliminar si tienen repuestos asociados.
              </small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal para nueva categoría */}
      <CategoryModal
        show={showModal}
        onHide={() => {
          setShowModal(false);
          setEditingCategory(null);
          setNewCategory({ name: '', description: '', isElectronic: false });
        }}
        onSave={handleAddCategory}
        category={newCategory}
        setCategory={setNewCategory}
        loading={actionLoading}
      />
    </Container>
  );
};


// Componente Modal para Categorías
const CategoryModal = ({ show, onHide, onSave, category, setCategory, isEditing }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(category);
  };

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>{isEditing ? 'Editar Categoría' : 'Nueva Categoría'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Nombre de la Categoría *</Form.Label>
            <Form.Control
              type="text"
              value={category.name}
              onChange={(e) => setCategory({...category, name: e.target.value})}
              placeholder="Ej: Sensores, Tarjetas, etc."
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Descripción</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={category.description}
              onChange={(e) => setCategory({...category, description: e.target.value})}
              placeholder="Describe esta categoría..."
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="Categoría de componentes electrónicos"
              checked={category.isElectronic}
              onChange={(e) => setCategory({...category, isElectronic: e.target.checked})}
            />
            <Form.Text className="text-muted">
              Marque si esta categoría es para tarjetas electrónicas
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            {isEditing ? 'Actualizar' : 'Crear'} Categoría
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default Categories;