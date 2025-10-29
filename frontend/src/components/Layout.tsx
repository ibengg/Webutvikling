import React from "react";
import { Link, Outlet } from "react-router-dom";
import "../index.css";
import { useAuth } from "../context/authContext";

const Layout: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();

  return (
    <div className="layout">
      <nav className="navbar">
      <Link to="/" state={{ reset: true }} className="navbar-title-link">
        <h2 className="navbar-title">Movie App</h2>
      </Link>
        <ul className="navbar-menu">
          <li>
          <Link to="/" state={{ reset: true }} className="navbar-link">
            Home
          </Link>
            {isAuthenticated ? (
              <>
                <Link to="users" className="navbar-link">
                  Find Users
                </Link>
                <Link to="user" className="navbar-link">
                  Profile
                </Link>
                <Link to="/" className="navbar-link" onClick={logout}>
                  Logout
                </Link>
              </>
            ) : (
              <Link to="/login" className="navbar-link">
                Login
              </Link>
            )}
          </li>
        </ul>
      </nav>

      <main className="content">
        <Outlet /> {/* <- her rendres HomePage/ProfilePage */}
      </main>

      <footer className="footer">
        <p>© Group T04: Iben, Jørgen, Oda, Sofie</p>
      </footer>
    </div>
  );
};

export default Layout;
