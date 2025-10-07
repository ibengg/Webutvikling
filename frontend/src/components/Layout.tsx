import React from "react";
import { Link, Outlet } from "react-router-dom";
import "../index.css";

const Layout: React.FC = () => {
  return (
    <div className="layout">
      <nav className="navbar">
        <Link to="/" className="navbar-title-link">
          <h2 className="navbar-title">Movie App</h2>
        </Link>
        <ul className="navbar-menu">
          <li>
            <Link to="/" className="navbar-link">
              Home
            </Link>
          </li>
          <li>
            <Link to="user" className="navbar-link">
              Profile
            </Link>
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
