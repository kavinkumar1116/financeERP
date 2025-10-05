import React from "react";
import { Button, Form, FormControl } from "react-bootstrap";

function Topbar({ toggleSidebar }) {
  return (
    <div className="d-flex justify-content-between align-items-center bg-light p-3 shadow-sm bg-dark">
      {/* Toggle Button */}
      <Button variant="outline-white" onClick={toggleSidebar} className="me-3 bg-white">
        ☰
      </Button>

      {/* Search */}
      {/* <Form className="d-flex w-50">
        <FormControl type="search" placeholder="Search" className="me-2" />
        <Button variant="outline-primary">Search</Button>
      </Form> */}

      {/* Icons */}
      <div>
        <Button variant="light" className="me-2">🔔</Button>
        <Button variant="light">💬</Button>
      </div>
    </div>
  );
}

export default Topbar;
