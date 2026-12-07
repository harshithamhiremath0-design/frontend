import {
  CalendarDays,
  ClipboardList,
  LogOut,
  UserRound,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout(): void {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/dashboard" aria-label="Appointment home">
          <span className="brand-mark"><CalendarDays size={20} /></span>
          <span>daybook<span className="brand-period">.</span></span>
        </NavLink>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <ClipboardList size={18} />
            My appointments
          </NavLink>
          <NavLink
            to="/appointments/new"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <CalendarDays size={18} />
            Book a time
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <UserRound size={18} />
            Profile
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CalendarDays size={17} /></div>
            <p>Make time for what matters.</p>
            <span>Your schedule, a little simpler.</span>
          </div>
          <button type="button" className="logout-button" onClick={handleLogout}>
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Appointments</div>
          <div className="topbar-user">
            <span className="topbar-user-name">{user?.name}</span>
            <span className="user-avatar" aria-hidden="true">
              {user?.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
