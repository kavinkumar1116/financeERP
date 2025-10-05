import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Table, Form, Alert, Modal, Spinner } from 'react-bootstrap';

export default function Areas() {
  const { locationId, locationName } = useParams();
  const navigate = useNavigate();

  // ---------- State Management ----------
  const [location, setLocation] = useState(null);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState(null);

  const [show, setShow] = useState(false);
  const [editingCity, setEditingCity] = useState(null);
  const [city, setCity] = useState('');

  // ---------- useRef Hooks ----------
  const nameRef = useRef(null);           // For "Add Area" input focus
  const cityRef = useRef(null);           // For modal "Edit Area" input focus
  const isMounted = useRef(false);        // Prevent duplicate API calls
  const prevLocationId = useRef(locationId); // Track previous locationId

  // ---------- Helper to read CSRF token ----------
  function getCookie(name) {
    const matches = document.cookie.match(
      new RegExp("(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") + "=([^;]*)")
    );
    return matches ? decodeURIComponent(matches[1]) : undefined;
  }

  // ---------- Load Areas ----------
  async function loadAreas() {
    setLoading(true);
    try {
      const res = await fetch(`/api/locations/${locationId}/areas/`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
      });
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const data = await res.json();
      setAreas(data);
    } catch (err) {
      setError(err.message || 'Failed to load areas');
    } finally {
      setLoading(false);
    }
  }

  // ---------- Load Location ----------
  async function loadLocation() {
    try {
      const res = await fetch(`/api/locations/${locationId}/`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
      });
      if (!res.ok) return;
      const data = await res.json();
      setLocation(data);
    } catch {
      // ignore
    }
  }

  // ---------- Initial Load ----------
  useEffect(() => {
    // Run only once when component mounts
    if (!isMounted.current) {
      isMounted.current = true;
      loadAreas();
      loadLocation();
    }
  }, []);

  // ---------- Reload when locationId changes ----------
  useEffect(() => {
    if (prevLocationId.current !== locationId) {
      loadAreas();
      loadLocation();
      prevLocationId.current = locationId;
    }
  }, [locationId]);

  // ---------- Auto-focus modal input ----------
  useEffect(() => {
    if (show && cityRef.current) {
      cityRef.current.focus();
    }
  }, [show]);

  // ---------- Add New Area ----------
  async function addArea() {
    setError(null);
    if (!name.trim()) return setError('Area name required');
    try {
      const res = await fetch(`/api/locations/${locationId}/areas/`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || JSON.stringify(data) || `Failed: ${res.status}`);
      }
      setName('');
      await loadAreas();
      nameRef.current?.focus(); // focus input again after adding
    } catch (err) {
      setError(err.message || 'Failed to add area');
    }
  }

  // ---------- Edit Area ----------
  function onEdit(area) {
    setEditingCity(area);
    setCity(area.name);
    setShow(true);
  }

  async function handleSave() {
    if (!city.trim()) return setError('City name required');
    try {
      setLoading(true);
      const res = await fetch(`/api/locations/${locationId}/areas/${editingCity.id}/`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        body: JSON.stringify({ name: city.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || `Failed: ${res.status}`);
      }
      setShow(false);
      setEditingCity(null);
      setCity('');
      await loadAreas();
    } catch (err) {
      setError(err.message || 'Failed to update area');
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setShow(false);
    setEditingCity(null);
    setCity('');
  }

  // ---------- Delete Area ----------
  async function onDelete(area) {
    if (!window.confirm(`Delete area "${area.name}"?`)) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/locations/${locationId}/areas/${area.id}/`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
      });
      if (!res.ok) throw new Error(`Failed: ${res.status}`);
      await loadAreas();
    } catch (err) {
      setError(err.message || 'Failed to delete area');
    } finally {
      setLoading(false);
    }
  }

  // ---------- JSX ----------
  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center">
        <h3>Areas for Location {location ? location.city : locationName || locationId}</h3>
        <Button variant="secondary" onClick={() => navigate('/locations')}>Back</Button>
      </div>

      {error && <Alert variant="danger" className="mt-3">{error}</Alert>}

      <div className="mt-2">
        <Form onSubmit={(e) => { e.preventDefault(); addArea(); }} className="d-flex gap-2">
          <input type="hidden" id="location_id" value={locationId} />
          <Form.Control
            ref={nameRef}
            placeholder="New area name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />
          <Button type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add Area'}
          </Button>
        </Form>
      </div>

      <div className="mt-3">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Area Name</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {areas.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center">
                  {loading ? 'Loading...' : 'No areas found'}
                </td>
              </tr>
            ) : (
              areas.map((area, idx) => (
                <tr key={area.id}>
                  <td>{idx + 1}</td>
                  <td>{area.name}</td>
                  <td>{new Date(area.created).toLocaleString()}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => onEdit(area)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(area)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      {/* ---------- Modal ---------- */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>{editingCity ? 'Edit Area' : 'Add Area'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Area Name</Form.Label>
              <Form.Control
                ref={cityRef}
                type="text"
                placeholder="Enter area name"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={loading}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> Saving...
              </>
            ) : (
              'Save'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
