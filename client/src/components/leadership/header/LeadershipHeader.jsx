
import {
  FaBell,
  FaBars,
  FaChevronLeft,
} from "react-icons/fa";

import { useLocation } from "react-router-dom";

import { useDashboard } from "../../../context/DashboardContext";

import "./LeadershipHeader.css";

function LeadershipHeader({
  collapsed,
  setCollapsed,
  position,
  category,
}) {
  const location = useLocation();

  const {
    member,
    notifications = [],
  } = useDashboard();

  // ======================================================
  // PAGE TITLE
  // ======================================================

  const getPageTitle = () => {
    const pathname = location.pathname
      .replace(/\/+$/, "")
      .toLowerCase();

    const pageTitles = {
      "/workspace/leadership":
        "LEADERSHIP WORKSPACE",

      "/workspace/leadership/card":
        "MY LEADERSHIP CARD",

      "/workspace/leadership/certificate":
        "MY LEADERSHIP CERTIFICATE",

      "/workspace/leadership/members":
        "LEADERSHIP MEMBERS",

      "/workspace/leadership/meetings":
        "LEADERSHIP MEETINGS",

      "/workspace/leadership/announcements":
        "LEADERSHIP ANNOUNCEMENTS",

      "/workspace/leadership/committees":
        "LEADERSHIP COMMITTEES",

      "/workspace/leadership/reports":
        "LEADERSHIP REPORTS",

      "/workspace/leadership/documents":
        "LEADERSHIP DOCUMENTS",

      "/workspace/leadership/analytics":
        "LEADERSHIP ANALYTICS",

      "/workspace/leadership/profile":
        "MY PROFILE",

      "/workspace/leadership/settings":
        "LEADERSHIP SETTINGS",
    };

    // Exact route matching
    if (pageTitles[pathname]) {
      return pageTitles[pathname];
    }

    // Individual meeting details
    if (
      pathname.startsWith(
        "/workspace/leadership/meetings/"
      )
    ) {
      return "MEETING DETAILS";
    }

    // Default title
    return "LEADERSHIP WORKSPACE";
  };

  // ======================================================
  // UNREAD NOTIFICATIONS
  // ======================================================

  const unreadNotifications = notifications.filter(
    (notification) => !notification.read
  ).length;

  // ======================================================
  // GREETING
  // ======================================================

  const greeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";

    return "Good Evening";
  };

  // ======================================================
  // LEADERSHIP CATEGORY
  // ======================================================

  const formattedCategory = category
    ? category
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) =>
          letter.toUpperCase()
        )
    : "Leadership";

  // ======================================================
  // MEMBER DETAILS
  // ======================================================

  const fullName = [
    member?.firstName,
    member?.lastName,
  ]
    .filter(Boolean)
    .join(" ") || "Leadership Member";

  const profilePhoto =
    member?.profilePhoto || "/default-avatar.png";

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <header className="leadership-header">

      {/* LEFT SECTION */}
      <div className="leadership-header-left">

        {/* SIDEBAR TOGGLE */}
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

        {/* HEADER TITLE */}
        <div className="leadership-header-title">

          <span
            className="leadership-header-eyebrow"
            key={location.pathname}
          >
            {getPageTitle()}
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

            <span className="header-separator">
              •
            </span>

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
                event.currentTarget.src =
                  "/default-avatar.png";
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

              <small>
                {position || "Leader"}
              </small>

            </div>

          </div>

        </div>

      </div>

    </header>
  );
}

export default LeadershipHeader;
