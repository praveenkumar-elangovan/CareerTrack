
import { useDispatch } from "react-redux";
import { useNavigate, NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarDays,
  Settings,
  ChartNoAxesCombined,
  LogOut,
  Target
} from "lucide-react";

import { logout } from "../redux/authSlice";
import "../styles/sidebar.css";

function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <div className="logo-icon">
          <Target size={25} />
        </div>

        <div>
          <h2>CareerTrack</h2>
          <span>Career Management</span>
        </div>
      </div>

      <div className="sidebar-menu">

        <p className="menu-heading">MAIN MENU</p>

        <NavLink to="/" className="menu-link">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/applications" className="menu-link">
          <BriefcaseBusiness size={19} />
          <span>Applications</span>
        </NavLink>

        <NavLink to="/interviews" className="menu-link">
          <CalendarDays size={19} />
          <span>Interviews</span>
        </NavLink>

        <p className="menu-heading settings-heading">
          PREFERENCES
        </p>

        <NavLink to="/settings" className="menu-link">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

      </div>

      <div className="sidebar-bottom">

        <div className="sidebar-tip">
          <ChartNoAxesCombined size={23} />
          <h4>Keep Moving Forward!</h4>
          <p>Your next opportunity is waiting for you.</p>
        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;
