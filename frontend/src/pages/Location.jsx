import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Alert, Spinner, Table } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function Locations() {
  const [show, setShow] = useState(false);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [locations, setLocations] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);

  const navigate = useNavigate();

  const handleClose = () => {
    setShow(false);
    setCity("");
    setError(null);
    setSuccess(null);
    setEditingLocation(null);
  };
  const handleShow = () => setShow(true);

  // Helper to read a cookie value (used to get CSRF token)
  function getCookie(name) {
    const matches = document.cookie.match(
      new RegExp(
        "(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") + "=([^;]*)"
      )
    );
    return matches ? decodeURIComponent(matches[1]) : undefined;
  }

  async function loadLocations() {
    setFetching(true);
    try {
      const res = await fetch(`/api/locations/`);
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const data = await res.json();
      setLocations(data);
    } catch (err) {
      setError(err.message || "Failed to load locations");
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadLocations();
  }, []);

  async function handleSave() {
    setError(null);
    setSuccess(null);
    if (!city.trim()) {
      setError("City name is required");
      return;
    }
    setLoading(true);
    try {
      const payload = { city: city.trim() };
      const url = editingLocation
        ? `/api/locations/${editingLocation.id}/`
        : `/api/locations/`;
      const method = editingLocation ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": getCookie("csrftoken"),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg =
          data && (data.city || data.detail)
            ? JSON.stringify(data)
            : `Request failed: ${res.status}`;
        throw new Error(msg);
      }

      const data = await res.json();
      setSuccess(
        editingLocation ? `Updated: ${data.city}` : `Saved: ${data.city}`
      );
      // reload list
      await loadLocations();
      setTimeout(() => handleClose(), 700);
    } catch (err) {
      setError(err.message || "Failed to save city");
    } finally {
      setLoading(false);
    }
  }

  function onEdit(location) {
    setEditingLocation(location);
    setCity(location.city);
    setShow(true);
  }

  function onView(location) {
    navigate(`/areas/${location.id}`);
  }

  function onDelete(location) {
    if (
      !window.confirm(
        `Are you sure to delete location: ${location.city}? This will also delete all associated areas.`
      )
    )
      return;
    setError(null);
    setSuccess(null);
    setLoading(true);
    fetch(`/api/locations/${location.id}/`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": getCookie("csrftoken"),
      },
    })
      .then((res) => {
        if (!res.ok)
          return res
            .json()
            .catch(() => ({}))
            .then((data) => {
              throw new Error(data.detail || `Failed: ${res.status}`);
            });
        setSuccess(`Deleted location: ${location.city}`);
        loadLocations();
      })
      .catch((err) => setError(err.message || "Failed to delete location"))
      .finally(() => setLoading(false));
  }

  return (
    <div className="p-4">
      <div className="col-12">
        <div className="row">
          <div className="col-6">
            <h3 className="mb-4">Location</h3>
          </div>
          <div className="col-6">
            <button className="btn btn-primary float-end" onClick={handleShow}>
              Add Location
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4">
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Table striped bordered hover>
          <thead>
            <tr>
              <th>S.No</th>
              <th>City Name</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {locations.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center">
                  {fetching ? "Loading..." : "No locations found"}
                </td>
              </tr>
            ) : (
              locations.map((loc, idx) => (
                <tr key={loc.id}>
                  <td>{idx + 1}</td>
                  <td>{loc.city}</td>
                  <td>{new Date(loc.created).toLocaleString()}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => onEdit(loc)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-secondary me-2"
                      onClick={() => onView(loc)}
                    >
                      View
                    </button>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => onDelete(loc)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      {/* Modal Popup */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingLocation ? "Edit Location" : "Add Location"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>City</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter City name"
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
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                />{" "}
                Saving...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default Locations;
