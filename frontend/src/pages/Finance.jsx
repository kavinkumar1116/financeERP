import React, { useState, useEffect } from "react";
import Select from "react-select";
import { Modal, Button, Form, Alert, Table, Spinner } from "react-bootstrap";
import CustomDataTable from "../components/CustomDataTable";
import { useNavigate } from "react-router-dom";

function Finance() {
  const [show, setShow] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [areas, setAreas] = useState([]);
  const [selectedArea, setSelectedArea] = useState(null);
  const [areaMap, setAreaMap] = useState({});
  const [fetchedAreaLocationIds, setFetchedAreaLocationIds] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [basic, setBasic] = useState("");
  const [amount, setAmount] = useState("");
  const [initialDeduction, setInitialDeduction] = useState("");
  const [date, setDate] = useState("");
  const [financeData, setFinanceData] = useState([]);
  const [fetchingFinance, setFetchingFinance] = useState(false);

   const navigate = useNavigate();

  async function loadFinanceData() {
    setFetchingFinance(true);
    try {
      const response = await fetch("/api/financial_records/");
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      setFinanceData(Array.isArray(data) ? data : []);
    } catch {
      setFinanceData([]);
    } finally {
      setFetchingFinance(false);
    }
  }

  useEffect(() => {
    loadFinanceData();
  }, []);

  const handleShowFilter = () => setShowFilter(!showFilter);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  function getCookie(name) {
    const matches = document.cookie.match(
      new RegExp(
        "(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") + "=([^;]*)"
      )
    );
    return matches ? decodeURIComponent(matches[1]) : undefined;
  }

  async function getCustomers() {
    try {
      const response = await fetch("/api/customers");
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch {}
  }
  useEffect(() => {
    getCustomers();
  }, []);

  async function getLocations() {
    try {
      const response = await fetch("/api/locations/");
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      setLocations(Array.isArray(data) ? data : []);
    } catch {}
  }
  useEffect(() => {
    getLocations();
  }, []);

  useEffect(() => {
    if (!Array.isArray(customers) || customers.length === 0) return;

    const uniqueLocationIds = Array.from(
      new Set(customers.map((c) => c.location).filter(Boolean))
    );
    const toFetch = uniqueLocationIds.filter(
      (id) => !fetchedAreaLocationIds.includes(id)
    );
    if (toFetch.length === 0) return;

    Promise.all(
      toFetch.map(async (locId) => {
        try {
          const res = await fetch(`/api/locations/${locId}/areas/`);
          if (!res.ok) return { locId, areas: [] };
          const data = await res.json();
          let arr = [];
          if (Array.isArray(data)) arr = data;
          else if (Array.isArray(data.results)) arr = data.results;
          else if (data) arr = [data];
          return { locId, areas: arr };
        } catch {
          return { locId, areas: [] };
        }
      })
    )
      .then((results) => {
        setAreaMap((prev) => {
          const next = { ...prev };
          results.forEach((r) => {
            (r.areas || []).forEach((a) => {
              if (a && a.id) next[a.id] = a.name || next[a.id] || "";
            });
          });
          return next;
        });
        setFetchedAreaLocationIds((prev) =>
          Array.from(new Set([...prev, ...results.map((r) => r.locId)]))
        );
      })
      .catch(() => {});
  }, [customers, fetchedAreaLocationIds]);

  async function getAreas(id = null) {
    try {
      if (!id) {
        setAreas([]);
        return;
      }
      const response = await fetch(`/api/locations/${id}/areas/`);
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      if (Array.isArray(data)) {
        setAreas(data);
      } else if (Array.isArray(data.results)) {
        setAreas(data.results);
      } else if (data) {
        setAreas([data]);
      } else {
        setAreas([]);
      }
    } catch {
      setAreas([]);
    }
  }

  useEffect(() => {
    if (selectedLocation && selectedLocation.value) {
      getAreas(selectedLocation.value);
    } else {
      setAreas([]);
    }
  }, [selectedLocation]);

  const customerOptions = customers.map((c) => ({
    value: c.id,
    label: c.name,
  }));
  const handleCustomerChange = (option) => {
    setSelectedCustomer(option);
  };

  const mappedLocationOptions = Array.isArray(locations)
    ? locations.map((loc) => ({ value: loc.id, label: loc.city }))
    : [];
  const handleLocationChange = (option) => {
    setSelectedLocation(option);
  };

  const areaOptions = Array.isArray(areas)
    ? areas.map((area) => ({ value: area.id, label: area.name }))
    : [];
  const handleAreaChange = (option) => {
    setSelectedArea(option);
  };

  const handleSave = async () => {
    if (!selectedCustomer || !amount || !basic || !initialDeduction || !date) {
      setError("Please fill all fields");
      return;
    }

    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const payload = {
        customer: selectedCustomer.value,
        amount,
        basics: basic,
        initial_deduction: initialDeduction,
        date,
      };

      const url = "/api/financial_records/";
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": getCookie("csrftoken"),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let message = "Failed to save finance record";
        try {
          const errData = await res.json();
          if (errData && errData.detail) message = errData.detail;
        } catch {}
        throw new Error(message);
      }

      await res.json();
      setSuccess("Finance record saved successfully");
      setSelectedCustomer(null);
      setAmount("");
      setBasic("");
      setInitialDeduction("");
      setDate("");
      setTimeout(() => setShow(false), 700);
    } catch (err) {
      setError(err.message || "Failed to save finance record");
    } finally {
      setLoading(false);
    }
  };
  
  function ViewInstallmentDetails(Finanace_id){
     navigate(`/View_installment_details/${Finanace_id}`);
  }

  return (
    <>
      {/* --- Header --- */}
      <div className="p-4">
        <div className="col-12">
          <div className="row">
            <div className="col-6">
              <h3 className="mb-4">Finance List</h3>
            </div>
            <div className="col-6">
              <button className="btn btn-primary float-end" onClick={handleShow}>
                Add Finance List
              </button>
            </div>
          </div>
        </div>
        <div className="col-12">
          <div className="row">
            <div className="col-12" style={{ float: "right" }}>
              <i className="fa fa-filter" onClick={handleShowFilter}></i>
            </div>
          </div>
        </div>
      </div>

      {/* --- Filter Section --- */}
      <div
        className="p-4"
        style={{
          backgroundColor: "#f8f9fa",
          borderRadius: "5px",
          display: showFilter ? "block" : "none",
        }}
      >
        <div className="col-12">
          <div className="row g-3 align-items-end">
            <div className="col-2">
              <Form.Group className="mb-0">
                <Form.Label className="mb-1">Customers</Form.Label>
                <Select
                  options={customerOptions}
                  placeholder="Select Customer"
                  isSearchable={true}
                  value={selectedCustomer}
                  onChange={handleCustomerChange}
                />
              </Form.Group>
            </div>
            <div className="col-2">
              <Form.Group className="mb-0">
                <Form.Label className="mb-1">Location</Form.Label>
                <Select
                  options={mappedLocationOptions}
                  placeholder="Select Location"
                  isSearchable={true}
                  value={selectedLocation}
                  onChange={handleLocationChange}
                />
              </Form.Group>
            </div>
            <div className="col-2">
              <Form.Group className="mb-0">
                <Form.Label className="mb-1">Area</Form.Label>
                <Select
                  options={areaOptions}
                  placeholder="Select Area"
                  isSearchable={true}
                  value={selectedArea}
                  onChange={handleAreaChange}
                />
              </Form.Group>
            </div>
            <div className="col-2">
              <Form.Group className="mb-0">
                <Form.Label className="mb-1">Date</Form.Label>
                <Form.Control type="date" placeholder="Select Date" />
              </Form.Group>
            </div>
            <div className="col-2">
              <Form.Group className="mb-0">
                <Form.Label className="mb-1">Status</Form.Label>
                <Form.Select>
                  <option value="">Filter by Status</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-2 d-flex justify-content-end">
              <Button variant="primary" className="w-100">
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* --- Finance Table --- */}
      <div className="p-4">
        {fetchingFinance ? (
          <div className="d-flex justify-content-center align-items-center">
            <Spinner animation="border" />
          </div>
        ) : (
          <CustomDataTable
            title="Finance Records"
            columns={[
              { name: "S.no", selector: (row) => row.sno, sortable: true },
              { name: "Customer Name", selector: (row) => row.customer_name, sortable: true },
              { name: "Amount", selector: (row) => row.amount, sortable: true },
              { name: "Balance", selector: (row) => row.balance },
              { name: "Date", selector: (row) => row.date, sortable: true },
              { name: "Location", selector: (row) => row.location },
              { name: "Area", selector: (row) => row.area },
              { name: "Status", selector: (row) => row.status },
              {
                name: "Actions",
                selector: (row) => row.actions,
                cell: (row) => (
                  <>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => ViewInstallmentDetails(row.id)}>View</button>
                    <button className="btn btn-sm btn-outline-danger">Delete</button>
                  </>
                ),
              },
            ]}
            data={financeData.map((record, index) => {
              const cust = customers.find((c) => c.id === record.customer) || null;
              const locationName = cust
                ? locations.find((loc) => loc.id === cust.location)?.city || "N/A"
                : record.location_name || "N/A";

              let areaName = "N/A";
              if (cust && cust.area) areaName = areaMap[cust.area] || "N/A";
              else if (record.area_name) areaName = record.area_name;
              else if (record.area) areaName = areaMap[record.area] || "N/A";

              return {
                id: record.id,
                sno: index + 1,
                customer_name: cust?.name || record.customer_name || record.name || "N/A",
                amount: record.amount,
                balance: record.initial_deduction || "N/A",
                date: record.date || "N/A",
                location: locationName,
                area: areaName,
                status: record.status || "N/A",
                actions: null,
              };
            })}
          />
        )}
      </div>

      {/* --- Modal --- */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Add Finance Customer Installments</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Customers</Form.Label>
              <Select
                options={customerOptions}
                placeholder="Select Customer"
                isSearchable={true}
                value={selectedCustomer}
                onChange={handleCustomerChange}
              />
            </Form.Group>
            <Form.Group controlId="formFinanceAmount">
              <Form.Label>Amount</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Basic</Form.Label>
              <Form.Select
                value={basic}
                onChange={(e) => setBasic(e.target.value)}
              >
                <option value="">Select Basic </option>
                <option value="1">Weekly</option>
                <option value="2">Monthly</option>
                <option value="3">Yearly</option>
              </Form.Select>
            </Form.Group>
            <Form.Group controlId="formFinanceDate">
              <Form.Label>Initial Deduction</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter Initial Deduction"
                value={initialDeduction}
                onChange={(e) => setInitialDeduction(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-0">
              <Form.Label className="mb-1">Date</Form.Label>
              <Form.Control
                type="date"
                placeholder="Select Date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={loading}>
            {loading && (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                />
                &nbsp;
              </>
            )}
            {loading ? "Saving..." : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default Finance;
    