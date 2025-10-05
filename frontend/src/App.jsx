import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Locations from "./pages/Location";
import Areas from "./pages/Areas";
import Users from "./pages/Users";
import Login from "./pages/Login";
import Finance from "./pages/Finance";
import ViewInstallmentDetails from "./pages/View_installment_details";
import auth from "./auth";
import { Navigate, useLocation } from "react-router-dom";



function App() {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();

  function Protected({ children }) {
    if (auth.isAuthenticated()) return children;
    // preserve next path
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="d-flex">
      {/* Hide sidebar/topbar on login page */}
      {location.pathname !== "/login" && <Sidebar isOpen={isOpen} />}

      <div className="flex-grow-1">
        {location.pathname !== "/login" && (
          <Topbar toggleSidebar={() => setIsOpen(!isOpen)} />
        )}
        <div className="p-3">
          <Routes>
            <Route path="/login" element={<Login />} />
              <Route path="/"element={
                  <Protected>
                    <Dashboard />
                  </Protected>
                }
              />
              <Route path="/customers" element={
                  <Protected>
                    <Customers />
                  </Protected>
                }
              />
              <Route
                path="/locations" element={
                  <Protected>
                    <Locations />
                  </Protected>
                }
              />
              <Route
                path="/areas/:locationId" element={
                  <Protected>
                    <Areas />
                  </Protected>
                }
              />
              <Route
                path="/users" element={
                  <Protected>
                    <Users />
                  </Protected>
                }
              />
               <Route
                path="/finances"  element={
                  <Protected>
                    <Finance />
                  </Protected>
                }
              />
              <Route
                path="/View_installment_details/:finance_id" element={
                  <Protected>
                    <ViewInstallmentDetails />
                  </Protected>
                }
              />
            </Routes>
          </div>
        </div>
      </div>
    );
}

export default App;
