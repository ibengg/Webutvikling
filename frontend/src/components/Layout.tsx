import React from "react";
import { Link } from "react-router-dom";
import "../index.css";

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="layout">
      <nav className="navbar">
        <Link to="/project2/" className="navbar-title-link">
          <h2 className="navbar-title">Movie App</h2>
        </Link>
        <ul className="navbar-menu">
          <li>
            <Link to="/project2/" className="navbar-link">
              Home
            </Link>
          </li>
          <li>
            <Link to="/project2/user" className="navbar-link">
              Profile
            </Link>
          </li>
        </ul>
      </nav>

      <main className="content">{children}</main>

      <footer className="footer">
        <p>© Group T04: Iben, Jørgen, Oda, Sofie</p>
      </footer>
    </div>
  );
};

export default Layout;
