
import {
  FaBell,
  FaBars,
  FaChevronLeft,
} from "react-icons/fa";

import { useDashboard } from "../../../context/DashboardContext";

import "./LeadershipHeader.css";

function LeadershipHeader({
  collapsed,
  setCollapsed,
  position,
  category,
}) {
  const {
    member,
    notifications = [],
  } = useDashboard();

  const unreadNotifications = notifications.filter(
    (notification) => !notification.read
  ).length;

  const greeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";

    return "Good Evening";
  };

  const formattedCategory = category
    ? category
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Leadership";

  const fullName = [
    member?.firstName,
    member?.lastName,
  ]
    .filter(Boolean)
    .join(" ") || "Leadership Member";

  const profilePhoto =
    member?.profilePhoto || "/default-avatar.png";

  return (
    <header className="leadership-header">

      {/* LEFT SECTION */}
      <div className="leadership-header-left">

        <button
          type="button"
          className="sidebar-toggle-button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          title={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
        >
          {collapsed ? <FaBars /> : <FaChevronLeft />}
        </button>

        <div className="leadership-header-title">

          <span className="leadership-header-eyebrow">
            LEADERSHIP WORKSPACE
          </span>

          <h1>
            {greeting()}
            {member?.firstName
              ? `, ${member.firstName}`
              : ""}
          </h1>

          <div className="leadership-header-subtitle">
            <span className="header-position">
              {position || "Leader"}
            </span>

            <span className="header-separator">•</span>

            <span className="header-category">
              {formattedCategory}
            </span>
          </div>

        </div>

      </div>

      {/* RIGHT SECTION */}
      <div className="leadership-header-right">

        {/* NOTIFICATIONS */}
        <button
          type="button"
          className="leadership-notification-button"
          aria-label={
            unreadNotifications > 0
              ? `${unreadNotifications} unread notifications`
              : "Notifications"
          }
          title="Notifications"
        >
          <FaBell />

          {unreadNotifications > 0 && (
            <span className="notification-badge">
              {unreadNotifications > 99
                ? "99+"
                : unreadNotifications}
            </span>
          )}
        </button>

        {/* USER PROFILE */}
        <div className="leadership-user">

          <div className="leadership-user-avatar">
            <img
              src={profilePhoto}
              alt={fullName}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = "/default-avatar.png";
              }}
            />

            <span className="leadership-user-online" />
          </div>

          <div className="leadership-user-info">

            <strong title={fullName}>
              {fullName}
            </strong>

            <div className="leadership-user-role">
              <span className="leadership-user-role-dot" />
              <small>{position || "Leader"}</small>
            </div>

          </div>

        </div>

      </div>

    </header>
  );
}

export default LeadershipHeader;
