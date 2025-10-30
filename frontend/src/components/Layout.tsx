import React, { useState, useRef, useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import "../index.css";
import { useAuth } from "../context/authContext";

const Layout: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
  };

  return (
    <div className="layout">
      <nav className="navbar">
      <Link to="/" state={{ reset: true }} className="navbar-title-link">
        <h2 className="navbar-title">Movie App</h2>
      </Link>
        <ul className="navbar-menu">
          <li>
            <Link to="/" className="navbar-link">
              Home
            </Link>
          </li>
          {isAuthenticated && (
            <li>
              <Link to="/users" className="navbar-link">
                Find Users
              </Link>
            </li>
          )}
          <li className="navbar-profile-dropdown" ref={dropdownRef}>
            <button
              className="navbar-link profile-button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              Profile ▾
            </button>
            {isDropdownOpen && (
              <div className="navbar-dropdown-menu">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/user"
                      className="navbar-dropdown-item"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      My Profile
                    </Link>
                    <button className="navbar-dropdown-item" onClick={handleLogout}>
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="navbar-dropdown-item"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    Login
                  </Link>
                )}
              </div>
            )}
          </li>
        </ul>
      </nav>
      <main className="content">
        <Outlet />
      </main>
      <footer className="footer">
        <p>© Group T04: Iben, Jørgen, Oda, Sofie</p>
      </footer>
    </div>
  );
};

export default Layout;