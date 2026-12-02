
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {

  const token = localStorage.getItem("token");
  const tokenExpiry = localStorage.getItem("tokenExpiry");

  // eslint-disable-next-line react-hooks/purity
  if(!token || Date.now() >= Number(tokenExpiry)){
    
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("tokenExpiry");

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}