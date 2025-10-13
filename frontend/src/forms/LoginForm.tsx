// frontend/src/forms/LoginForm.tsx

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import "./LoginForm.css";

const LoginForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Mock validation - replace with real API call later
      // For now, just check that credentials are not empty
      if (!email || !password) {
        throw new Error("Email and password are required");
      }

      // Mock: Accept test@example.com with password123
      // In real implementation, this will be an API call
      if (email === "test@example.com" && password === "password123") {
        const mockToken = "mock-jwt-token";
        login(mockToken);
        navigate("/user");
      } else {
        throw new Error("Invalid email or password");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-form-container content">
      <h2 className="form-title">Login</h2>
      <form onSubmit={handleLogin} className="form">
        {error && (
          <div style={{ color: 'red', marginBottom: '1rem' }} data-testid="error-message">
            {error}
          </div>
        )}
        
        <label htmlFor="email" className="form-label">
          Email
        </label>
        <input
          type="email"
          id="email"
          className="form-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />

        <label htmlFor="password" className="form-label">
          Password
        </label>
        <input
          type="password"
          id="password"
          className="form-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
        />

        <button type="submit" className="form-button" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p className="form-footer">
        New user? <Link to="/register" className="form-link">Register here</Link>
      </p>
    </div>
  );
};

export default LoginForm;