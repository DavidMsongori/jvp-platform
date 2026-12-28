
import { useEffect, useRef, useState } from "react";

import {
  Bell,
  Search,
  ChevronDown,
  User,
  CreditCard,
  Settings,
  LogOut,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useProfile } from "../../context/ProfileContext";
import { useDashboard } from "../../context/DashboardContext";
import { useDashboardUI } from "../../context/DashboardUIContext";

import "./Topbar.css";

const Topbar = () => {
  const { logout } = useAuth();
  const { member, summary } = useDashboard();

  const { profile, fullName, profilePhoto } = useProfile();

  const { search, setSearch } = useDashboardUI();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good Morning"
      : hour < 18
        ? "Good Afternoon"
        : "Good Evening";

  const firstName =
    member?.firstName ||
    profile?.firstName ||
    "Member";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
  };

  return (
    <header className="member-topbar">
      <div className="topbar-left">
        <span className="topbar-eyebrow">
          JVP CONNECT MEMBER PORTAL
        </span>

        <h2>
          {greeting}, {firstName}
        </h2>

        <small>
          Welcome back to your member workspace.
        </small>
      </div>

      <div className="topbar-right">
        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search events, programmes, news..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search dashboard"
          />
        </div>

        <Link
          to="/dashboard/notifications"
          className="notification-btn"
          aria-label={`Notifications, ${summary?.unreadNotifications || 0} unread`}
        >
          <Bell size={20} />

          {summary?.unreadNotifications > 0 && (
            <span className="notification-badge">
              {summary.unreadNotifications}
            </span>
          )}
        </Link>

        <div className="profile-menu" ref={menuRef}>
          <button
            type="button"
            className="profile-chip"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-expanded={menuOpen}
            aria-haspopup="true"
          >
            <img
              src={profilePhoto || "/images/default-avatar.png"}
              alt={fullName || "Member"}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src =
                  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Crect width='160' height='160' rx='80' fill='%23eef2f7'/%3E%3Ccircle cx='80' cy='61' r='28' fill='%2394a3b8'/%3E%3Cpath d='M34 139c4-28 22-43 46-43s42 15 46 43' fill='%2394a3b8'/%3E%3C/svg%3E";
              }}
            />

            <span>{fullName || "Member"}</span>
            <ChevronDown size={16} />
          </button>

          {menuOpen && (
            <div className="profile-dropdown">
              <Link
                to="/dashboard/profile"
                onClick={() => setMenuOpen(false)}
              >
                <User size={18} />
                My Profile
              </Link>

              <Link
                to="/dashboard/membership-card"
                onClick={() => setMenuOpen(false)}
              >
                <CreditCard size={18} />
                Membership Card
              </Link>

              <Link
                to="/dashboard/settings"
                onClick={() => setMenuOpen(false)}
              >
                <Settings size={18} />
                Settings
              </Link>

              <button
                type="button"
                onClick={handleLogout}
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
