import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import auth from "../auth";
import login from '../assets/login.jpg';

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state && location.state.from ? location.state.from.pathname : "/";

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
      try {
      await auth.login({ username, password });
      // On success navigate to where the user wanted to go (or root)
      navigate(from || "/", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        backgroundImage: `url(${login})`,
        backgroundSize: "fit",
        backgroundPosition: "center",
      }}
    >
      <div
        className="card p-4 shadow-lg"
        style={{
          width: 360,
          backdropFilter: "blur(5px)",
          backgroundColor: "rgba(255,255,255,0.85)",
          borderRadius: "12px",
        }}
      >
        <h4 className="card-title mb-3 text-center">Sign in</h4>

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="d-grid">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
