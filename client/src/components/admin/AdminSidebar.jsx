
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  FaChartPie,
  FaUsers,
  FaUserTie,
  FaBriefcase,
  FaMoneyBillWave,
  FaTicketAlt,
  FaCalendarAlt,
  FaClipboardList,
  FaHistory,
  FaCog,
  FaUserCircle,
  FaSignOutAlt,
  FaTimes,
  FaVoteYea,
  FaNewspaper,
  FaEnvelope,
  FaBullseye,
  FaImages,
  FaTrophy,
  FaBullhorn,
} from "react-icons/fa";

import { PERMISSIONS } from "../../utils/permissions";

import {
  getManualMpesaQueue,
} from "../../services/admin.service";

import "./Sidebar.css";

function AdminSidebar({ isOpen, onClose }) {
  const { hasPermission, logout } = useAuth();

  const [pendingMpesaCount, setPendingMpesaCount] =
    useState(0);

  /* ==========================================
     LOAD MANUAL M-PESA QUEUE COUNT
  ========================================== */

  const loadPendingMpesaCount = async () => {
    try {
      const response = await getManualMpesaQueue();
      const data = response?.data || response;

      let queue = [];

      if (Array.isArray(data)) {
        queue = data;
      } else if (Array.isArray(data?.payments)) {
        queue = data.payments;
      } else if (Array.isArray(data?.queue)) {
        queue = data.queue;
      } else if (Array.isArray(data?.results)) {
        queue = data.results;
      }

      setPendingMpesaCount(queue.length);
    } catch (error) {
      console.error(
        "Unable to load pending M-Pesa count:",
        error
      );

      setPendingMpesaCount(0);
    }
  };

  /* ==========================================
     INITIAL LOAD + AUTO REFRESH
  ========================================== */

  useEffect(() => {
    if (!hasPermission(PERMISSIONS.VIEW_PAYMENTS)) {
      return;
    }

    loadPendingMpesaCount();

    const interval = setInterval(() => {
      loadPendingMpesaCount();
    }, 30000);

    return () => clearInterval(interval);
  }, [isOpen]);

  /* ==========================================
     LOGOUT
  ========================================== */

  const handleLogout = async () => {
    await logout();
  };

  /* ==========================================
     MENU
  ========================================== */

  const menuItems = [
    {
      name: "Dashboard",
      icon: <FaChartPie />,
      path: "/admin",
      permission: PERMISSIONS.VIEW_REPORTS,
    },
    {
      name: "Members",
      icon: <FaUsers />,
      path: "/admin/members",
      permission: PERMISSIONS.VIEW_MEMBERS,
    },
    {
      name: "Leadership",
      icon: <FaUserTie />,
      path: "/admin/leadership",
      permission: PERMISSIONS.VIEW_MEMBERS,
    },
    {
  name: "Assign Office",
  icon: <FaBriefcase />,
  path: "/admin/office-assignments",
  permission: PERMISSIONS.VIEW_MEMBERS,
},
    {
      name: "News",
      icon: <FaNewspaper />,
      path: "/admin/news",
      permission: PERMISSIONS.VIEW_NEWS,
    },
    {
  name: "Announcements",
  icon: <FaBullhorn />,
  path: "/admin/announcements",
  permission: PERMISSIONS.MANAGE_ANNOUNCEMENTS,
},
    {
      name: "Programs",
      icon: <FaBullseye />,
      path: "/admin/programs",
      permission: PERMISSIONS.VIEW_PROGRAMS,
    },
    {
      name: "Contact",
      icon: <FaEnvelope />,
      path: "/admin/contact",
      permission: PERMISSIONS.VIEW_CONTACT,
    },
    {
      name: "Elections",
      icon: <FaVoteYea />,
      path: "/admin/elections",
      permission: PERMISSIONS.MANAGE_ELECTIONS,
    },
    {
  name: "Awards",
  icon: <FaTrophy />,
  path: "/admin/awards",
  permission: PERMISSIONS.VIEW_AWARDS,
},
    {
      name: "Payments",
      icon: <FaMoneyBillWave />,
      path: "/admin/payments",
      permission: PERMISSIONS.VIEW_PAYMENTS,
      badge: pendingMpesaCount,
    },
    {
      name: "Events",
      icon: <FaCalendarAlt />,
      path: "/admin/events",
      permission: PERMISSIONS.VIEW_EVENTS,
    },
    {
  name: "JVP @ 1 Gallery",
  icon: <FaImages />,
  path: "/admin/jvp-at-one",
  permission: PERMISSIONS.VIEW_EVENTS,
},
    {
      name: "Summit",
      icon: <FaTicketAlt />,
      path: "/admin/summit",
      permission: PERMISSIONS.VIEW_EVENTS,
    },
    {
      name: "Summit Posters",
      icon: <FaTicketAlt />,
      path: "/admin/summit/posters",
      permission: PERMISSIONS.VIEW_EVENTS,
    },
    {
      name: "Reports",
      icon: <FaClipboardList />,
      path: "/admin/reports",
      permission: PERMISSIONS.VIEW_REPORTS,
    },
    {
      name: "Activity Logs",
      icon: <FaHistory />,
      path: "/admin/activity-logs",
      permission: PERMISSIONS.VIEW_REPORTS,
    },
    {
      name: "Settings",
      icon: <FaCog />,
      path: "/admin/settings",
      permission: PERMISSIONS.MANAGE_SETTINGS,
    },
    {
      name: "Profile",
      icon: <FaUserCircle />,
      path: "/admin/profile",
      permission: null,
    },
  ];

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      {/* HEADER */}
      <div className="sidebar-header">
        <div>
          <h2>JVP Connect</h2>
          <span>Admin Panel</span>
        </div>

        <button
          className="close-btn"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <FaTimes />
        </button>
      </div>

      {/* NAVIGATION */}
      <nav className="sidebar-nav">
        {menuItems
          .filter((item) => {
            if (!item.permission) {
              return true;
            }

            return hasPermission(item.permission);
          })
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
              onClick={onClose}
            >
              <span className="sidebar-icon">
                {item.icon}
              </span>

              <span className="sidebar-link-content">
                <span>{item.name}</span>

                {item.badge > 0 && (
                  <span className="sidebar-badge">
                    {item.badge > 99
                      ? "99+"
                      : item.badge}
                  </span>
                )}
              </span>
            </NavLink>
          ))}
      </nav>

      {/* FOOTER */}
      <div className="sidebar-footer">
        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;