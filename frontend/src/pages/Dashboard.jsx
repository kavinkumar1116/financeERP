import React, { useState, useEffect } from "react";
import { Card, Row, Col } from "react-bootstrap";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

function Dashboard() {
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalAmountInvest, setTotalAmountInvest] = useState(0);
  const [sumofAllTotalInstallments, setSumofAllTotalInstallments] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Dummy Data
  const dailyCollection = [
    { day: "Mon", amount: 1200 },
    { day: "Tue", amount: 1800 },
    { day: "Wed", amount: 1500 },
    { day: "Thu", amount: 2000 },
    { day: "Fri", amount: 1700 },
    { day: "Sat", amount: 2200 },
    { day: "Sun", amount: 1900 },
  ];

  const monthlyCollection = [
    { month: "Jan", amount: 15000 },
    { month: "Feb", amount: 22000 },
    { month: "Mar", amount: 18000 },
    { month: "Apr", amount: 26000 },
    { month: "May", amount: 20000 },
    { month: "Jun", amount: 30000 },
  ];


  async function getCustomerData() {
    try {
      const response = await fetch("/api/customers/");
      if (!response.ok) throw new Error("Failed to fetch customer data");
      const data = await response.json();
      const TotalCustomer = data.length;
      setTotalCustomers(TotalCustomer);
    } catch (error) {
      console.error(error);
    }
  }
  async function getFinanceSummary(finance_id) {
    try {
        const res = await fetch(`/api/financial_records/`);
        if (!res.ok) throw new Error(`Failed to fetch finance summary: ${res.status}`);
        const data = await res.json();
        const totalInvest = data.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
        setTotalAmountInvest(totalInvest);
        return data;
    } catch (err) {
        setError(err.message);
        return null;
    }finally {
        setLoading(false);
    }   
}

  async function getInvestmentSummary() {
    try {
         const res = await fetch(`/api/View_installment_details/`);
        if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
        const data = await res.json();
        const total = data.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
        setSumofAllTotalInstallments(total);
        return data;
    } catch (err) {
        setError(err.message);
        return null;
    }finally {
        setLoading(false);
    }   
}

  useEffect(() => {
    getCustomerData();
    getFinanceSummary();
    getInvestmentSummary();
  }, []);
  return (
    <div className="p-4">
      <h3 className="mb-4">Dashboard Overview</h3>

      {/* Summary Cards */}
      <Row className="mb-4 g-3">
        <Col>
          <Card className="shadow-sm border-0 text-center p-3">
            <h6 className="text-muted">Total Customers</h6>
            <h3 className="text-primary fw-bold">{totalCustomers}</h3>
          </Card>
        </Col>
         <Col>
          <Card className="shadow-sm border-0 text-center p-3">
            <h6 className="text-muted">Total Amount Invested</h6>
            <h3 className="text-primary fw-bold">{totalAmountInvest}</h3>
          </Card>
        </Col>
        <Col>
          <Card className="shadow-sm border-0 text-center p-3">
            <h6 className="text-muted">Today’s Collection</h6>
            <h3 className="text-success fw-bold">₹{sumofAllTotalInstallments}</h3>
          </Card>
        </Col>
        <Col>
          <Card className="shadow-sm border-0 text-center p-3">
            <h6 className="text-muted">This Week</h6>
            <h3 className="text-info fw-bold">₹52,300</h3>
          </Card>
        </Col>
        <Col>
          <Card className="shadow-sm border-0 text-center p-3">
            <h6 className="text-muted">This Month</h6>
            <h3 className="text-warning fw-bold">₹2,10,000</h3>
          </Card>
        </Col>
      </Row>

      {/* Charts Section */}
      <Row className="g-4">
        <Col md={6}>
          <Card className="shadow-sm border-0 p-3">
            <h6 className="mb-3 text-muted">Daily Collections</h6>
            <div style={{ width: "100%", height: 250 }}>
              <ResponsiveContainer>
                <AreaChart data={dailyCollection}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d6efd" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#0d6efd" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#0d6efd"
                    fillOpacity={1}
                    fill="url(#colorAmount)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="shadow-sm border-0 p-3">
            <h6 className="mb-3 text-muted">Monthly Collections</h6>
            <div style={{ width: "100%", height: 250 }}>
              <ResponsiveContainer>
                <BarChart data={monthlyCollection}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#198754" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Dashboard;
