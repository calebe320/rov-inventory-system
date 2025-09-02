import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Table, Button, Form, 
  Modal, Alert, Badge, Spinner 
} from 'react-bootstrap';
import { useInventory } from '../contexts/InventoryContext';
import { inventoryService } from '../services/inventoryService';

const Movements = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    entity: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    loadMovements();
  }, []);

  const loadMovements = async (filterParams = {}) => {
    try {
      setLoading(true);
      const response = await inventoryService.getMovements(filterParams);
      setMovements(response.data.data || response.data);
    } catch (err) {
      setError('Error al cargar movimientos');
      console.error('Error loading movements:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    loadMovements(filters);
  };

  const handleClearFilters = () => {
    setFilters({
      type: '',
      entity: '',
      startDate: '',
      endDate: ''
    });
    loadMovements();
  };

  const getTypeVariant = (type) => {
    switch (type) {
      case 'creacion': return 'success';
      case 'actualizacion': return 'warning';
      case 'eliminacion': return 'danger';
      case 'consulta': return 'info';
      case 'entrada': return 'success';
      case 'salida': return 'warning';
      case 'transferencia': return 'primary';
      default: return 'secondary';
    }
  };

  const getEntityIcon = (entity) => {
    switch (entity) {
      case 'repuesto': return 'bi-box';
      case 'categoria': return 'bi-tag';
      case 'usuario': return 'bi-person';
      case 'reporte': return 'bi-file-text';
      default: return 'bi-activity';
    }
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando movimientos...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h1 className="h2">Historial de Movimientos</h1>
          <p className="text-muted">Registro completo de todas las actividades del sistema</p>
        </Col>
      </Row>

      {/* Filtros */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Filtros</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Tipo de Movimiento</Form.Label>
                <Form.Select
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
                >
                  <option value="">Todos los tipos</option>
                  <option value="consulta">Consultas</option>
                  <option value="creacion">Creaciones</option>
                  <option value="actualizacion">Actualizaciones</option>
                  <option value="eliminacion">Eliminaciones</option>
                  <option value="entrada">Entradas</option>
                  <option value="salida">Salidas</option>
                  <option value="transferencia">Transferencias</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Entidad</Form.Label>
                <Form.Select
                  value={filters.entity}
                  onChange={(e) => setFilters({...filters, entity: e.target.value})}
                >
                  <option value="">Todas las entidades</option>
                  <option value="repuesto">Repuestos</option>
                  <option value="categoria">Categorías</option>
                  <option value="usuario">Usuarios</option>
                  <option value="reporte">Reportes</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Fecha Inicio</Form.Label>
                <Form.Control
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({...filters, startDate: e.target.value})}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Fecha Fin</Form.Label>
                <Form.Control
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({...filters, endDate: e.target.value})}
                />
              </Form.Group>
            </Col>
          </Row>
          <div className="d-flex gap-2">
            <Button variant="primary" onClick={handleFilter}>
              <i className="bi bi-filter me-2"></i>
              Aplicar Filtros
            </Button>
            <Button variant="outline-secondary" onClick={handleClearFilters}>
              <i className="bi bi-x-circle me-2"></i>
              Limpiar
            </Button>
          </div>
        </Card.Body>
      </Card>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>Registro de Movimientos</span>
          <span className="text-muted">
            Total: {movements.length} movimientos
          </span>
        </Card.Header>
        <Card.Body>
          <Table responsive striped hover>
            <thead>
              <tr>
                <th>Fecha y Hora</th>
                <th>Tipo</th>
                <th>Entidad</th>
                <th>Descripción</th>
                <th>Usuario</th>
                <th>Detalles</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((movement) => (
                <tr key={movement._id}>
                  <td>
                    <small>
                      {new Date(movement.timestamp).toLocaleString('es-MX', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </small>
                  </td>
                  <td>
                    <Badge bg={getTypeVariant(movement.type)}>
                      {movement.type.toUpperCase()}
                    </Badge>
                  </td>
                  <td>
                    <i className={`bi ${getEntityIcon(movement.entity)} me-2`}></i>
                    {movement.entity}
                  </td>
                  <td>
                    <strong>{movement.entityName}</strong>
                    <br />
                    <small className="text-muted">{movement.details}</small>
                  </td>
                  <td>
                    <small>
                      {movement.user}
                      <br />
                      <span className="text-muted">{movement.userEmail}</span>
                    </small>
                  </td>
                  <td>
                    <Button variant="outline-info" size="sm">
                      <i className="bi bi-info-circle"></i>
                    </Button>
                  </td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    <i className="bi bi-inbox fs-1"></i>
                    <p className="mt-2">No hay movimientos registrados</p>
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Movements;