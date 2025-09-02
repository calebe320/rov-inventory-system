import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Table, Alert, Spinner } from 'react-bootstrap';
import { useInventory } from '../contexts/InventoryContext';
import { inventoryService } from '../services/inventoryService';

const Reports = () => {
  const { spareParts, criticalItems, categories } = useInventory();
  const [reportType, setReportType] = useState('inventory');
  const [format, setFormat] = useState('pdf');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      let response;
      
      if (reportType === 'inventory') {
        response = await inventoryService.generateInventoryReport(format, selectedCategory);
      } else if (reportType === 'critical') {
        response = await inventoryService.generateCriticalReport(format);
      }
      
      // Crear blob y descargar
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      let filename = '';
      
      if (reportType === 'inventory') {
        filename = `inventario_${selectedCategory === 'all' ? 'completo' : selectedCategory}_${timestamp}.${format}`;
      } else {
        filename = `items_criticos_${timestamp}.${format}`;
      }
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      showAlert(`Reporte generado y descargado como ${filename}`, 'success');
      
    } catch (err) {
      showAlert('Error al generar el reporte', 'danger');
      console.error('Report generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (type, scope = 'selection') => {
    showAlert(`Exportando ${scope === 'all' ? 'todo' : 'selección'} a ${type.toUpperCase()}...`, 'info');
    
    // Simular descarga (en producción se conectaría al backend)
    setTimeout(() => {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `inventario_${scope === 'all' ? 'completo' : 'filtrado'}_${timestamp}.${type}`;
      
      showAlert(`Archivo ${filename} descargado en la carpeta Downloads`, 'success');
    }, 2000);
  };

  return (
    <Container fluid>
      {alert.show && (
        <Alert variant={alert.type} className="position-fixed top-0 end-0 m-3" style={{ zIndex: 1050 }}>
          {alert.message}
        </Alert>
      )}

      <Row className="mb-4">
        <Col>
          <h1>Reportes</h1>
          <p className="text-muted">Genera reportes del inventario ROV</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Generar Reporte</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Reporte</Form.Label>
                  <Form.Select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <option value="inventory">Inventario Completo</option>
                    <option value="critical">Items Críticos</option>
                  </Form.Select>
                </Form.Group>

                {reportType === 'inventory' && (
                  <Form.Group className="mb-3">
                    <Form.Label>Categoría</Form.Label>
                    <Form.Select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                      <option value="all">Todas las categorías</option>
                      {categories.map(cat => (
                        <option key={cat._id || cat} value={cat.name || cat}>
                          {cat.name || cat}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                )}

                <Form.Group className="mb-3">
                  <Form.Label>Formato</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      type="radio"
                      name="format"
                      id="pdf-format"
                      label="PDF"
                      checked={format === 'pdf'}
                      onChange={() => setFormat('pdf')}
                    />
                    <Form.Check
                      inline
                      type="radio"
                      name="format"
                      id="excel-format"
                      label="Excel"
                      checked={format === 'excel'}
                      onChange={() => setFormat('excel')}
                    />
                  </div>
                </Form.Group>

                <Button 
                  variant="primary" 
                  onClick={handleGenerateReport} 
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <Spinner size="sm" className="me-2" />
                  ) : (
                    <i className="bi bi-file-earmark-text me-2"></i>
                  )}
                  Generar Reporte
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Exportar Datos</h5>
            </Card.Header>
            <Card.Body>
              <p>Exporta los datos actuales en diferentes formatos:</p>
              
              <div className="d-grid gap-2">
                <Button 
                  variant="outline-danger" 
                  onClick={() => handleExport('pdf', 'selection')}
                  disabled={loading}
                >
                  <i className="bi bi-file-earmark-pdf me-2"></i>
                  Exportar a PDF (Selección)
                </Button>
                
                <Button 
                  variant="outline-success" 
                  onClick={() => handleExport('excel', 'selection')}
                  disabled={loading}
                >
                  <i className="bi bi-file-earmark-excel me-2"></i>
                  Exportar a Excel (Selección)
                </Button>

                <Button 
                  variant="outline-primary" 
                  onClick={() => handleExport('pdf', 'all')}
                  disabled={loading}
                >
                  <i className="bi bi-file-earmark-pdf-fill me-2"></i>
                  Exportar Todo a PDF
                </Button>
                
                <Button 
                  variant="outline-info" 
                  onClick={() => handleExport('excel', 'all')}
                  disabled={loading}
                >
                  <i className="bi bi-file-earmark-excel-fill me-2"></i>
                  Exportar Todo a Excel
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Vista Previa - Items Críticos</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Stock Actual</th>
                    <th>Stock Mínimo</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {criticalItems.slice(0, 5).map((item) => (
                    <tr key={item._id} className="table-danger">
                      <td>
                        <strong>{item.code}</strong>
                        <i className="bi bi-exclamation-triangle-fill text-danger ms-2"></i>
                      </td>
                      <td>{item.name}</td>
                      <td>{item.category}</td>
                      <td>{item.currentStock}</td>
                      <td>{item.minStock}</td>
                      <td>
                        <span className="badge bg-danger">CRÍTICO</span>
                      </td>
                    </tr>
                  ))}
                  {criticalItems.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-3">
                        No hay items críticos en este momento
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Reports;