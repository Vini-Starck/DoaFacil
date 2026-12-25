import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function PrivateRoute() {
  return useAuth().currentUser ? <Outlet /> : <Navigate to="/login" replace />;
}
