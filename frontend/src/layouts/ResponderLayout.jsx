import { Outlet, useNavigate } from "react-router-dom";
import { Activity, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function ResponderLayout() {
  const { responder, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout("responder");
    navigate("/responder/login", { replace: true });
  };

  return (
    <div className="responder-layout">
      <header className="navbar navbar-dark">
        <div className="container navbar-inner">
          <div className="responder-brand">
            <ShieldCheck size={25} />
            <span>ASTRAAID <small>RESPONDER</small></span>
          </div>

          <div className="responder-nav-user">
            <Activity size={17} />
            <span>{responder?.full_name || "Responder"}</span>

            <button
              className="btn btn-outline-light btn-sm"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
