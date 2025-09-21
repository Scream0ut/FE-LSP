import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Customers from "./pages/Customers";
import Items from "./pages/Items";
import SalesCreate from "./pages/SalesCreate";
import Users from "./pages/Users";
import AppLayout from "./Layout/AppLayout";
import { isLoggedIn, hasAnyLevel, getLevel } from "./util";
import SalesList from "./pages/SalesList";

function RequireAuth({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

function RequireLevel({ levels, children }) {
  return hasAnyLevel(...levels) ? children : <Navigate to="/sales/create" replace />;
}

export default function App() {
  // default route: kalau kasir, arahkan ke sales; kalau manager, ke customers
  const defaultPath = getLevel() === "KASIR" ? "/sales/create" : "/customers";

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/" element={<Navigate to={defaultPath} replace />} />

        {/* Manager: semua halaman */}
        <Route path="/customers" element={
          <RequireLevel levels={["MANAGER"]}><Customers /></RequireLevel>
        } />
        <Route path="/items" element={
          <RequireLevel levels={["MANAGER"]}><Items /></RequireLevel>
        } />
        <Route path="/users" element={
          <RequireLevel levels={["MANAGER"]}><Users /></RequireLevel>
        } />

        {/* Kasir & Manager boleh buat transaksi */}
        <Route path="/sales/create" element={
          <RequireLevel levels={["KASIR", "MANAGER"]}><SalesCreate /></RequireLevel>
        } />

        <Route path="/sales/list" element={
          <RequireLevel levels={["KASIR", "MANAGER"]}><SalesList /></RequireLevel>
        } />
      </Route>

      <Route path="*" element={<Navigate to={defaultPath} replace />} />
    </Routes>
  );
}
