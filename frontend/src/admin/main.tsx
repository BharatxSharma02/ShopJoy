
import React from "react";
import ReactDOM from "react-dom/client";
import AdminDashboard from "./pages/AdminDashboard";

const rootElement = document.getElementById("admin-root");

if (!rootElement) {
  throw new Error("Admin root element was not found.");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <AdminDashboard />
  </React.StrictMode>
);
