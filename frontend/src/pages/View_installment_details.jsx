import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom';
import { Button ,Card, Row, Col,Modal,Form, Alert,Spinner} from "react-bootstrap";

function ViewInstallmentDetails() {

const { finance_id } = useParams();
const [show, setShow] = useState(false);
const [amount, setAmount] = useState("");
const [installment_date ,  setinstallmentDate]=  useState("");
const [editingId, setEditingId] = useState(null);
const [fetchInstallmentsData, setFetchInstallmentsData] = useState([]);
const [totalAmount, setTotalAmount] = useState(0);
const [sumofTotalInstallments, setSumofTotalInstallments] = useState(0);
const [customer_id, setGetCustomerName] = useState(null);
const [customerName, setCustomerName] = useState("");

const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [success, setSuccess] = useState(null);

  const handleShow = () => {
    setShow(true);
    setError(null);
    setSuccess(null);

  };

async function fetchInstallments() {
    setLoading(true);
    setError(null);

    try {
        const res = await fetch(`/api/View_installment_details/${finance_id}/`);
        if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
        const data = await res.json();
        setFetchInstallmentsData(data);
        const total = data.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
        setSumofTotalInstallments(total);
    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  }
    useEffect(() => {
      fetchInstallments();
  }, [finance_id]);

  const onEdit = (loc) => {
    setShow(true);
    setError(null);
    setSuccess(null);
    if (!loc) return;
    if (typeof loc === 'object') {
      setAmount(loc.amount || "");
      setinstallmentDate(loc.installment_date || "");
      setEditingId(loc.id || null);
    } else {
      setEditingId(loc);
    }
  }
    const handleClose = () => setShow(false);   

  function getCookie(name) {
    const matches = document.cookie.match(
      new RegExp(
        "(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") + "=([^;]*)"
      )
    );
    return matches ? decodeURIComponent(matches[1]) : undefined;
  }
    async function handleSave() {
    setLoading(true);
    setError(null);
    setSuccess(null);
      if(!amount && !installment_date){
            setError("Please fill all fields");
            return
        }
    try{
        const playload = { id: editingId, amount: amount, installment_date: installment_date, finanace_installment_id: parseInt(finance_id) };
        const url = editingId ? `/api/View_installment_details/${finance_id}/` : `/api/View_installment_details`;
        const method = editingId ? "PUT" : "POST";

        const res = await fetch(url, {
            method: method,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie("csrftoken"),
            },
            body: JSON.stringify(playload),
        });

        if(!res.ok) throw new Error(`Failed to save: ${res.status}`);
        const data = await res.json();
        setSuccess("Record saved successfully");
        setShow(false);
    }catch(err){
       
        setError(err.message);
        setShow(true);
    }finally{
        setLoading(false);
        setAmount("");
    setinstallmentDate("");
    setEditingId(null);
    }
  }

async function getFinanceSummary(finance_id) {
    try {
        const res = await fetch(`/api/financial_records/${finance_id}/`);
        if (!res.ok) throw new Error(`Failed to fetch finance summary: ${res.status}`);
        const data = await res.json();
        setTotalAmount(data.amount || 0);
        setGetCustomerName(data.customer || 'N/A');
        return data;
    } catch (err) {
        setError(err.message);
        return null;
    }finally {
        setLoading(false);
    }   
}
    useEffect(()=>{
        getFinanceSummary(finance_id);
    }, [finance_id])

    async function onDelete(installment) {
    if (!window.confirm(`Are you sure you want to delete this installment of amount ₹${installment.amount}?`)) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
        const res = await fetch(`/api/View_installment_details/${finance_id}/`, {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie("csrftoken"),
            },
            body: JSON.stringify({ id: installment.id }),
        });
        if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
        setSuccess("Installment deleted successfully");
        await fetchInstallments();
    } catch (err) {
        setError(err.message);
    }
}

  async function getCustomers() {
    try {
      const response = await fetch(`/api/customers/${customer_id}/`);
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      console.log(data);
      setCustomerName(data.name || 'N/A');
    } catch {}
  }
  useEffect(() => {
    getCustomers();
  }, [customer_id]);

  return (
    <>
      <div className="p-4">
        <div className="col-12">
          <div className="row">
            <div className="col-6">
              <h3 className="mb-4"> Installment Details for - {customerName}</h3>
            </div>
            <div className="col-6">
              <Button className="float-end" onClick={handleShow}>
                Add Amount
              </Button>
            </div>
          </div>
        </div>
      </div>

   <div className="p-4">
    
        {success && <Alert variant="success">{success}</Alert>}
      <Card className="shadow-sm rounded-3">
        <Card.Body>
          <h4 className="mb-4 text-primary">Installment Summary</h4>
          <Row className="g-3"> {/* g-3 adds spacing between cols */}
            <Col md={3}>
              <div
                style={{
                  border: "1px solid blue",
                  borderRadius: "11px",
                  textAlign: "center",
                  padding: "15px",
                  background: "#f9f9ff",
                }}
              >
                <h6 className="text-muted">Total Amount</h6>
                <p className="fw-bold">₹{totalAmount}</p>
              </div>
            </Col>
            <Col md={3}>
              <div
                style={{
                  border: "1px solid blue",
                  borderRadius: "11px",
                  textAlign: "center",
                  padding: "15px",
                  background: "#f9f9ff",
                }}
              >
                <h6 className="text-muted">Paid Amount</h6>
                <p className="fw-bold text-success">₹{sumofTotalInstallments}</p>
              </div>
            </Col>
            <Col md={3}>
              <div
                style={{
                  border: "1px solid blue",
                  borderRadius: "11px",
                  textAlign: "center",
                  padding: "15px",
                  background: "#f9f9ff",
                }}
              >
                <h6 className="text-muted">Pending Amount</h6>
                <p className="fw-bold text-danger">₹{totalAmount - sumofTotalInstallments}</p>
              </div>
            </Col>
            <Col md={3}>
              <div
                style={{
                  border: "1px solid blue",
                  borderRadius: "11px",
                  textAlign: "center",
                  padding: "15px",
                  background: "#f9f9ff",
                }}
              >
                <h6 className="text-muted">Status</h6>
            <p className={`fw-bold ${
                        Number(sumofTotalInstallments) > Number(totalAmount)
                        ? "text-warning"
                        : Number(sumofTotalInstallments) === Number(totalAmount)
                        ? "text-success"
                        : "text-danger"
                    }`}
                    >
                    {Number(sumofTotalInstallments) > Number(totalAmount)
                        ? "Overpaid"
                        : Number(sumofTotalInstallments) === Number(totalAmount)
                        ? "Completed"
                        : "Pending"}
                    </p>


              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>


      <table className="table">
        <thead>
          <tr>
            <th scope="col">S.No</th>
            <th scope="col">Paid Amount</th>
            <th scope="col">Installment Date</th>
            <th scope="col">Actions</th>
            </tr>
        </thead>
        
        <tbody>
        {fetchInstallmentsData.map((installment, index) => (
            <tr key={installment.id}>
            <td>{index + 1}</td>
            <td>{installment.amount}</td>
            <td>{installment.installment_date}</td>
            <td>
                <Button variant="outline-primary" size="sm" onClick={() => onEdit(installment)}>
                Edit
                </Button>{' '}
                <Button variant="outline-danger" size="sm" onClick={() => onDelete(installment)}>
                Delete
                </Button>
            </td>
            </tr>
        ))}
        <tr>
            <td colSpan="5" className="text-end">
            <Button onClick={() => onEdit(null)}>Add New Installment</Button>
            </td>
        </tr>
        </tbody>

    </table>


     {/* Modal Popup */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            Add Location
             {error && <Alert variant="danger">{error}</Alert>}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Amount</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={loading}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                placeholder="Enter Amount"
                value={installment_date}
                onChange={(e) => setinstallmentDate(e.target.value)}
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
    </>
  );
}

export default ViewInstallmentDetails;
