import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import "./LoginForm.css";

const LoginForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Mock API call
    const isAuthenticated = email === "test@example.com" && password === "password123";
    if (isAuthenticated) {
        const mockToken = "mock-jwt-token"; // Replace with actual API call
        const userId = email.trim().toLowerCase();
        login(mockToken, userId); // Save the token
        navigate("/user");
    } else {
      alert("Invalid credentials");
    }
  };

  const handleDemoLogin = () => {
    const demoToken = "demo-token";
    const demoUserId = "demo-user";
    login(demoToken, demoUserId);
    navigate("/user");
  };

  return (
    <div className="login-form-container content">
      <h2 className="form-title">Login</h2>
      <form onSubmit={handleLogin} className="form">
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
        />

        <button type="submit" className="form-button">
          Login
        </button>
      </form>
      <p className="form-footer">
        New user? <Link to="/register" className="form-link">Register here</Link>
      </p>
      <button
          type="button"
          className="form-button"
          style={{ marginTop: "0.75rem", background: "var(--color-primary)" }}
          onClick={handleDemoLogin}
        >
          Logg inn med demo-bruker
      </button>
    </div>
  );
};

export default LoginForm;