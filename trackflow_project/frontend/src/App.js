import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Staff from "./pages/Staff";
import Sales from "./pages/Sales";
import Invoice from "./pages/Invoice";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import { ToastProvider } from "./context/ToastContext";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const user = localStorage.getItem("trackflow_user");
    if (user) {
      setIsAuthenticated(true);
    }

    const savedTheme = localStorage.getItem("trackflow_theme") || "light";
    setTheme(savedTheme);
    if (savedTheme === "dark") document.body.classList.add("dark-theme");

    setLoading(false);
  }, []);

  const handleLogin = (username) => {
    localStorage.setItem("trackflow_user", username);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("trackflow_user");
    setIsAuthenticated(false);
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("trackflow_theme", newTheme);
    if (newTheme === "dark") {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }
  };

  if (loading) return <div className="loading-screen">Starting TrackFlow...</div>;

  return (
    <ToastProvider>
      <Router>
        <div className="app-container">
        {!isAuthenticated ? (
          <main className="main-content-login">
            <Routes>
              <Route path="/login" element={<Login onLogin={handleLogin} />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </main>
        ) : (
          <div className="dashboard-layout">
            <Sidebar onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme} />
            <main className="main-content">
              <div className="content-wrapper">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/inventory" element={<Inventory />} />
                  <Route path="/sales" element={<Sales />} />
                  <Route path="/staff" element={<Staff />} />
                  <Route path="/invoice" element={<Invoice />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </main>
          </div>
        )}
      </div>
    </Router>
    </ToastProvider>
  );
}

export default App;