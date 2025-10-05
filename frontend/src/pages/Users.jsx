import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Alert, Spinner, Table } from "react-bootstrap";
import { useNavigate } from "react-router-dom";


function Users() {
    const [show, setShow] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [adderss, setAdderss] = useState("");
    const [phone_number, setPhoneNumber] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [users, setUsers] = useState([]);
    const [fetching, setFetching] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

  const navigate = useNavigate();

  const handleClose = () => {
    setShow(false);
    setUsername("");
    setPassword("");
    setError(null);
    setSuccess(null);
    setEditingUser(null);
  };

  const handleShow = () => {
    setShow(true);
    setUsername("");
    setPassword("");
    setAdderss("");
    setPhoneNumber("");
    setEmail("")
  };

  const onEdit = (user) => {
    setEditingUser(user);
    setUsername(user.username);
    setPassword(""); // clear password when editing
    setShow(true);
  };

  const onView = (user) => {
    alert(`Viewing user: ${user.username}`);
  };

  // Helper to read a cookie value (used to get CSRF token)
  function getCookie(name) {
    const matches = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/([.$?*|{}()\[\]\\/\+^])/g, '\\$1') + '=([^;]*)'));
    return matches ? decodeURIComponent(matches[1]) : undefined;
  }

  const onDelete = async (user) => {
    if (!window.confirm(`Are you sure you want to delete ${user.username}?`)) return;
    try {
      const res = await fetch(`/api/users/${user.id}/`, { 
        method: "DELETE",
        credentials: 'include',
        headers: { 'X-CSRFToken': getCookie('csrftoken') }
      });
      if (!res.ok) throw new Error("Failed to delete user");
      loadUsers();
    } catch (err) {
      setError(err.message || "Failed to delete user");
    }
  };

  async function handleSave() {
    setError(null);
    setSuccess(null);

    if (!username.trim() || !password.trim() || !phone_number.trim()) {
      setError("Username, password and Phone Number are required");
      return;
    }

    setLoading(true);
    try {
      const payload = { username: username.trim(), password: password.trim(), email: email.trim(), address: adderss.trim(), phone_number: phone_number.trim() };
      const url = editingUser ? `/api/users/${editingUser.id}/` : `/api/users/`;
      const method = editingUser ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { "Content-Type": "application/json", 'X-CSRFToken': getCookie('csrftoken') },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`Failed to save: ${res.status}`);
      await res.json();

      setSuccess(`User ${editingUser ? "updated" : "added"} successfully`);
      loadUsers();
      handleClose();
    } catch (err) {
      setError(err.message || "Failed to save user");
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    setFetching(true);
    try {
      const res = await fetch(`/api/users/`, { credentials: 'include' });
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      setError(err.message || "Failed to load users");
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="container mt-4">
      <h2>Users</h2>
      <Button variant="primary" onClick={handleShow}>
        Add User
      </Button>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>{editingUser ? "Edit User" : "Add User"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          <Form>
            <Form.Group className="mb-3" controlId="formUsername">
              <Form.Label>Username</Form.Label>
              <Form.Control type="text" placeholder="Enter username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-3" controlId="formEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control type="Email" placeholder="Enter Valid Email" value={email} onChange={(e) => setEmail(e.target.value)}/>
            </Form.Group>
            <Form.Group className="mb-3" controlId="formPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)}/>
            </Form.Group>
             <Form.Group className="mb-3" controlId="formAdderss">
              <Form.Label>Adderss</Form.Label>
              <Form.Control type="text"placeholder="Enter Adderss" value={adderss} onChange={(e) => setAdderss(e.target.value)}/>
            </Form.Group>
             <Form.Group className="mb-3" controlId="formPhone">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control type="number" placeholder="Enter 10 digit Phone Number" value={phone_number} onChange={(e) => setPhoneNumber(e.target.value)}/>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={loading}>
            {loading ? (
              <Spinner as="span" animation="border" size="sm" />
            ) : editingUser ? (
              "Update User"
            ) : (
              "Add User"
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="mt-4">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Username</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center">
                  {fetching ? "Loading..." : "No users found"}
                </td>
              </tr>
            ) : (
              users.map((user, idx) => (
                <tr key={user.id}>
                  <td>{idx + 1}</td>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                   <td>{user.phone_number}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => onEdit(user)}
                    >
                      Edit
                    </button>
                    {/* <button
                      className="btn btn-sm btn-outline-secondary me-2"
                      onClick={() => onView(user)}
                    >
                      View
                    </button> */}
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete(user)}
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
    </div>
  );
}

export default Users;
