import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Alert, Table } from "react-bootstrap";

function Customers() {
  const [show, setShow] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [locations, setLocations] = useState([]);
  const [locationId, setLocationId] = useState(null);
  const [areas, setAreas] = useState([]);
  const [areasById, setAreasById] = useState({});
  const [locationsName, setLocationsName] = useState("");

  const handleClose = () => setShow(false);
  const handleShow = () => {
    resetForm();
    setShow(true);
    setError(null);
    setSuccess(null);
  };

  function getCookie(name) {
    const matches = document.cookie.match(
      new RegExp(
        "(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") + "=([^;]*)"
      )
    );
    return matches ? decodeURIComponent(matches[1]) : undefined;
  }

  const resetForm = () => {
    setCustomerName("");
    setEmail("");
    setPhone("");
    setLocation("");
    setLocationId(null);
    setArea("");
    setAddress("");
    setEditingCustomer(null);
  };

  const handleSave = async () => {
    if (!customerName) {
      setError("Customer name is required");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: customerName.trim(),
        email: email.trim(),
        phone_number: phone.trim(),
        location: location,
        area: area,
        address: address.trim(),
      };

      const url = editingCustomer
        ? `/api/customers/${encodeURIComponent(editingCustomer?.id)}`
        : `/api/customers/`;
      // Use PATCH for partial updates (safer) and guard id access with optional chaining
      const method = editingCustomer ? "PUT" : "POST";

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
        throw new Error("Failed to save customer");
      }

      const data = await res.json();
      setSuccess("Customer saved successfully");
      loadCustomers();
    } catch (err) {
      setError(err.message || "Failed to save customer");
    } finally {
      setLoading(false);
      setShow(false);
    }
  };

  async function loadCustomers() {
    setFetching(true);
    try {
      const res = await fetch(`/api/customers/`);
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const data = await res.json();
      setCustomers(data);
      // Preload areas for all customer locations to be able to show area names in the list
      const uniqueLocs = Array.from(new Set(data.map((c) => c.location).filter(Boolean)));
      uniqueLocs.forEach((locId) => getAreas(locId));
    } catch (err) {
      setError(err.message || "Failed to load customers");
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadCustomers();
    getLocations();
  }, []);

  const onEdit = (customer) => {
    setEditingCustomer(customer);
    setCustomerName(customer.name);
    setEmail(customer.email);
    setPhone(customer.phone_number);
    setLocation(customer.location);
    setLocationId(customer.location); // assume location stores id
    setArea(customer.area);
    setAddress(customer.address);
    setShow(true);
  };

  const onView = (customer) => {
    setEditingCustomer(customer);
    setCustomerName(customer.name);
    setEmail(customer.email);
    setPhone(customer.phone);
    setLocation(customer.location);
    setLocationId(customer.location);
    setArea(customer.area);
    setAddress(customer.address);
    setShow(true);
  };

  const onDelete = async (customer) => {
    if (!window.confirm(`Are you sure you want to delete customer: ${customer.name}?`)) return;
    try {
      const res = await fetch(`/api/customers/${customer.id}/`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "X-CSRFToken": getCookie("csrftoken"),
        },
      });
      if (!res.ok) throw new Error("Failed to delete customer");
      setSuccess("Customer deleted successfully");
      loadCustomers();
    } catch (err) {
      setError(err.message || "Failed to delete customer");
    } finally {
      setLoading(false);
    }
  };

  async function getLocations(id='') {
    setFetching(true);
    try {
      if(id){
      const res = await fetch(`/api/locations/${id}/`);
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const data = await res.json();
      setLocationsName(data.name);
        return;
      }else{
      const res = await fetch(`/api/locations/`);
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const data = await res.json();
      setLocations(data);
    } 
  }catch (err) {
      setError(err.message || "Failed to load locations");
    } finally {
      setFetching(false);
    }
  }

  async function getAreas(locationId) {
    if (!locationId) return;
    setFetching(true);
    try {
      const res = await fetch(`/api/locations/${locationId}/areas/`);
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const data = await res.json();
      setAreas(data);
      // populate areasById cache for quick lookups
      setAreasById((prev) => {
        const next = { ...prev };
        data.forEach((a) => {
          next[a.id] = a.name;
        });
        return next;
      });
    } catch (err) {
      setError(err.message || "Failed to load areas");
    } finally {
      setFetching(false);
    }
  }

  // Helper: return location display name from loaded `locations`
  const getLocationName = (locId) => {
    if (!locId) return "";
    const loc = locations.find((l) => String(l.id) === String(locId));
    return loc ? loc.city : locId;
  };

  // Helper: return area name from cache (populated when areas are fetched)
  const getAreaName = (areaId) => {
    if (!areaId) return "";
    // if API returned an object for area in customer, try to read name
    if (typeof areaId === "object" && areaId !== null) return areaId.name || "";
    return areasById[areaId] || areaId;
  };

  useEffect(() => {
    if (locationId) {
      getAreas(locationId);
    }
  }, [locationId]);

  return (
    <div className="p-4">
      <div className="col-12">
        <div className="row">
          <div className="col-6">
            <h3 className="mb-4">Customers</h3>
          </div>
          <div className="col-6">
            <button className="btn btn-primary float-end" onClick={handleShow}>
              Add Customer
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4">
          
          {success && <Alert variant="success">{success}</Alert>}
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Customer Name</th>
              <th>Phone Number</th>
              <th>Location</th>
              <th>Area</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center">
                  No customers found
                </td>
              </tr>
            ) : (
              customers.map((cust, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td>{cust.name}</td>
                  <td>{cust.phone_number}</td>
                  <td>{getLocationName(cust.location)}</td>
                  <td>{getAreaName(cust.area)}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => onEdit(cust)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete(cust)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>

        {/* Modal Popup */}
        <Modal show={show} onHide={handleClose}>
          <Modal.Header closeButton>
            <Modal.Title>{editingCustomer ? "Edit Customer" : "Add Customer"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
           {error && <Alert variant="danger">{error}</Alert>}
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Customer Name</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter customer name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email Address</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Phone Number</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Location</Form.Label>
                <Form.Select
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setLocationId(e.target.value);
                  }}
                >
                  <option value="">Select Location</option>
                  {locations &&
                    locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.city}
                      </option>
                    ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Area</Form.Label>
                <Form.Select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                >
                  <option value="">Select Area</option>
                  {areas &&
                    areas.map((ar) => (
                      <option key={ar.id} value={ar.id}>
                        {ar.name}
                      </option>
                    ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Enter address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              Save
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
}

export default Customers;
