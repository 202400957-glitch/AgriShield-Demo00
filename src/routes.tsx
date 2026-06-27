import React from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import ProtectedRoute from "./components/common/ProtectedRoute";
import Sidebar from "./components/common/Sidebar";
import Navbar from "./components/common/Navbar";
import Login from "./features/auth/Login";
import Register from "./features/auth/Register";
import Dashboard from "./features/dashboard/Dashboard";
import FarmsList from "./features/farms/FarmsList";
import DiseaseDetection from "./features/crops/DiseaseDetection";
import WeatherAdvisor from "./features/weather/WeatherAdvisor";
import MarketPrices from "./features/market/MarketPrices";
import ResearchHub from "./features/research/ResearchHub";
import AdminDashboard from "./features/admin/AdminDashboard";

// Base Dashboard Layout wrapper
const DashboardLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Navigation Drawer */}
      <Sidebar />

      {/* Primary Contents Column */}
      <div className="flex-1 pl-64 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-8 overflow-y-auto max-w-[1440px] mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Simple Unauthorized alert page
const Unauthorized: React.FC = () => {
  return (
    <div className="flex h-96 flex-col items-center justify-center text-center space-y-4">
      <h2 className="text-xl font-bold text-destructive">Access Level Forbidden</h2>
      <p className="text-sm text-muted-foreground max-w-sm">
        Your active user role does not possess the correct clearance permissions to inspect this control module.
      </p>
      <a href="/" className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
        Return to Overview
      </a>
    </div>
  );
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Session Auth pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Secured Telemetry Dashboard pages */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        
        <Route
          path="farms"
          element={
            <ProtectedRoute allowedRoles={["Farmer", "Researcher", "Admin"]}>
              <FarmsList />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="diagnose"
          element={
            <ProtectedRoute allowedRoles={["Farmer", "Admin"]}>
              <DiseaseDetection />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="weather"
          element={
            <ProtectedRoute allowedRoles={["Farmer", "Researcher", "Admin"]}>
              <WeatherAdvisor />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="market"
          element={
            <ProtectedRoute allowedRoles={["Farmer", "Researcher", "Admin"]}>
              <MarketPrices />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="research"
          element={
            <ProtectedRoute allowedRoles={["Farmer", "Researcher", "Admin"]}>
              <ResearchHub />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Redirect catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
export default AppRoutes;
