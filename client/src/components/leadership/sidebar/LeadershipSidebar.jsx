
import { useEffect, useState } from "react";

import { NavLink, useNavigate } from "react-router-dom";

import {
  FaHome,
  FaIdCard,
  FaUsers,
  FaCalendarAlt,
  FaBullhorn,
  FaClipboardList,
  FaFolderOpen,
  FaSitemap,
  FaChartBar,
  FaCog,
  FaTimes,
  FaSignOutAlt,
  FaUserCircle,
} from "react-icons/fa";

import { Award } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import { useProfile } from "../../../context/ProfileContext";

import "./LeadershipSidebar.css";

function LeadershipSidebar({
  collapsed = false,
  mobileOpen = false,
  onClose,
  position,
  category,
}) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { profilePhoto } = useProfile();

  const [loggingOut, setLoggingOut] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [profilePhoto]);

  const positionInitial =
    position?.charAt(0)?.toUpperCase() || "L";

  // ======================================================
  // SIDEBAR NAVIGATION GROUPS
  // ======================================================

  const menuSections = [
    {
      title: "Leadership",
      items: [
        {
          name: "Overview",
          icon: <FaHome />,
          path: "/workspace/leadership",
          end: true,
        },
        {
          name: "My Leadership Card",
          icon: <FaIdCard />,
          path: "/workspace/leadership/card",
        },
        {
          name: "My Leadership Certificate",
          icon: <Award />,
          path: "/workspace/leadership/certificate",
        },
      ],
    },

    {
      title: "Governance & Operations",
      items: [
        {
          name: "Members",
          icon: <FaUsers />,
          path: "/workspace/leadership/members",
        },
        {
          name: "Meetings",
          icon: <FaCalendarAlt />,
          path: "/workspace/leadership/meetings",
        },
        {
          name: "Announcements",
          icon: <FaBullhorn />,
          path: "/workspace/leadership/announcements",
        },
        {
          name: "Committees",
          icon: <FaSitemap />,
          path: "/workspace/leadership/committees",
        },
      ],
    },

    {
      title: "Resources & Performance",
      items: [
        {
          name: "Reports",
          icon: <FaClipboardList />,
          path: "/workspace/leadership/reports",
        },
        {
          name: "Documents",
          icon: <FaFolderOpen />,
          path: "/workspace/leadership/documents",
        },
        {
          name: "Analytics",
          icon: <FaChartBar />,
          path: "/workspace/leadership/analytics",
        },
      ],
    },

    {
      title: "Personal",
      items: [
        {
          name: "My Profile",
          icon: <FaUserCircle />,
          path: "/workspace/leadership/profile",
        },
        {
          name: "Settings",
          icon: <FaCog />,
          path: "/workspace/leadership/settings",
        },
      ],
    },
  ];

  // ======================================================
  // LOGOUT
  // ======================================================

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await logout();

      onClose?.();

      navigate("/login", {
        replace: true,
      });
    } finally {
      setLoggingOut(false);
    }
  };

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <aside
      className={[
        "leadership-sidebar",
        collapsed ? "collapsed" : "",
        mobileOpen ? "mobile-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Leadership workspace navigation"
    >
      {/* MOBILE CLOSE BUTTON */}

      <button
        type="button"
        className="leadership-mobile-close"
        onClick={onClose}
        aria-label="Close leadership navigation"
      >
        <FaTimes />
      </button>

      {/* BRAND */}

      <div className="leadership-sidebar-brand">
        {!collapsed ? (
          <>
            <h2>Leadership</h2>
            <span>Workspace</span>
          </>
        ) : (
          <h2>LW</h2>
        )}
      </div>

      {/* PROFILE */}

      <div className="leadership-profile">
        <div className="leadership-avatar">
          {profilePhoto && !imageFailed ? (
            <img
              src={profilePhoto}
              alt={`${position || "Leader"} profile`}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span>{positionInitial}</span>
          )}
        </div>

        {!collapsed && (
          <div className="leadership-profile-info">
            <h4>{position || "Leader"}</h4>

            <p>
              {category
                ?.replace(/_/g, " ")
                ?.replace(/\b\w/g, (character) =>
                  character.toUpperCase()
                ) || "Leadership"}
            </p>
          </div>
        )}
      </div>

      {/* GROUPED NAVIGATION */}

      <nav className="leadership-nav">

        {menuSections.map((section) => (
          <div
            className="leadership-nav-section"
            key={section.title}
          >
            {!collapsed && (
              <h5 className="leadership-nav-heading">
                {section.title}
              </h5>
            )}

            <div className="leadership-nav-section-items">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  title={collapsed ? item.name : undefined}
                  className={({ isActive }) =>
                    isActive
                      ? "leadership-nav-link active"
                      : "leadership-nav-link"
                  }
                >
                  <span className="leadership-nav-icon">
                    {item.icon}
                  </span>

                  {!collapsed && (
                    <span>{item.name}</span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}

      </nav>

      {/* LOGOUT */}

      <div className="leadership-sidebar-footer">
        <button
          type="button"
          className="leadership-logout-button"
          onClick={handleLogout}
          disabled={loggingOut}
          title={collapsed ? "Log Out" : undefined}
        >
          <span className="leadership-nav-icon">
            <FaSignOutAlt />
          </span>

          {!collapsed && (
            <span>
              {loggingOut ? "Logging Out..." : "Log Out"}
            </span>
          )}
        </button>
      </div>

    </aside>
  );
}

export default LeadershipSidebar;
