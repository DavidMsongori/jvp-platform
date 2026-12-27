
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  FaBars,
  FaSearch,
  FaChevronDown,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaUserShield,
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";
import { useProfile } from "../../context/ProfileContext";

import "./Topbar.css";

function getDisplayName(profile, member, user, fullName) {
  const memberName = [
    member?.firstName,
    member?.middleName,
    member?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    fullName ||
    profile?.fullName ||
    memberName ||
    user?.fullName ||
    user?.name ||
    user?.email?.split("@")[0] ||
    "Administrator"
  );
}

function getRoleLabel(role) {
  const labels = {
    super_admin: "Super Administrator",
    admin: "Administrator",
    finance: "Finance Administrator",
    events: "Events Administrator",
  };

  const normalizedRole = String(role || "admin").toLowerCase();

  return (
    labels[normalizedRole] ||
    normalizedRole
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, member, role, logout } = useAuth();

  const {
    profile,
    fullName,
    profilePhoto,
    email,
  } = useProfile();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  const dropdownRef = useRef(null);

  const displayName = getDisplayName(
    profile,
    member,
    user,
    fullName
  );

  const displayEmail =
    email ||
    profile?.user?.email ||
    member?.user?.email ||
    user?.email ||
    "";

  const photoUrl =
    profilePhoto ||
    profile?.profilePhoto ||
    member?.profilePhoto ||
    member?.photo ||
    user?.profilePhoto ||
    "";

  const roleLabel = getRoleLabel(
    role || user?.role
  );

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    setPhotoError(false);
  }, [photoUrl]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchValue.trim();

    if (!query) {
      navigate("/admin/members");
      return;
    }

    navigate(
      `/admin/members?search=${encodeURIComponent(query)}`
    );
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setDropdownOpen(false);

    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-left">
        <button
          type="button"
          className="admin-topbar-menu"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <FaBars />
        </button>

        <form
          className="admin-topbar-search"
          onSubmit={handleSearch}
          role="search"
        >
          <FaSearch className="admin-topbar-search-icon" />

          <input
            type="search"
            value={searchValue}
            onChange={(event) =>
              setSearchValue(event.target.value)
            }
            placeholder="Search members..."
            aria-label="Search members"
          />

          <button
            type="submit"
            className="admin-topbar-search-submit"
            aria-label="Submit search"
          >
            Search
          </button>
        </form>
      </div>

      <div className="admin-topbar-right">
        <div className="admin-topbar-clock">
          <span>
            {currentTime.toLocaleDateString("en-KE", {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>

          <strong>
            {currentTime.toLocaleTimeString("en-KE", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </strong>
        </div>

        <div
          className="admin-topbar-profile"
          ref={dropdownRef}
        >
          <button
            type="button"
            className={`admin-topbar-profile-trigger ${
              dropdownOpen ? "is-open" : ""
            }`}
            onClick={() =>
              setDropdownOpen((previous) => !previous)
            }
            aria-expanded={dropdownOpen}
            aria-haspopup="true"
            aria-label="Open administrator menu"
          >
            <div className="admin-topbar-avatar">
              {photoUrl && !photoError ? (
                <img
                  src={photoUrl}
                  alt={displayName}
                  onError={() => setPhotoError(true)}
                />
              ) : (
                <span>{initials || <FaUser />}</span>
              )}
            </div>

            <div className="admin-topbar-profile-info">
              <strong>{displayName}</strong>
              <span>{roleLabel}</span>
            </div>

            <FaChevronDown
              className={`admin-topbar-chevron ${
                dropdownOpen ? "rotated" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="admin-topbar-dropdown">
              <div className="admin-topbar-dropdown-header">
                <strong>{displayName}</strong>
                <span>{displayEmail || roleLabel}</span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/admin/profile")}
              >
                <FaUser />
                <span>My Profile</span>
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/settings")}
              >
                <FaCog />
                <span>Settings</span>
              </button>

              <div className="admin-topbar-dropdown-divider" />

              <button
                type="button"
                className="admin-topbar-logout"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <FaSignOutAlt />
                <span>
                  {loggingOut ? "Signing out..." : "Logout"}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
