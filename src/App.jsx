import React from "react";
import { Routes, Route } from "react-router-dom";
import ShopList from "./pages/ShopList";
import ShopPage from "./pages/ShopPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OwnerDashboard from "./pages/OwnerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ShopList />} />
      <Route path="/shop/:shopId" element={<ShopPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/owner/*"
        element={
          <ProtectedRoute requiredRole="shopOwner">
            <OwnerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
