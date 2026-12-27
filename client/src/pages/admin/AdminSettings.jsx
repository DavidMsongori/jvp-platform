
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useProfile } from "../../context/ProfileContext";

import {
  FaUser,
  FaShieldAlt,
  FaBell,
  FaArrowRight,
} from "react-icons/fa";

import "./AdminSettings.css";

function AdminSettings() {
  const { user, role } = useAuth();
  const { fullName, profilePhoto, email } = useProfile();

  const displayName =
    fullName ||
    user?.name ||
    user?.fullName ||
    "Administrator";

  const roleLabel = String(role || "admin")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-heading">
        <div>
          <span className="admin-settings-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Settings</h1>

          <p>
            Manage your administrator account and workspace preferences.
          </p>
        </div>
      </div>

      <section className="admin-settings-profile">
        <div className="admin-settings-avatar">
          {profilePhoto ? (
            <img src={profilePhoto} alt={displayName} />
          ) : (
            <FaUser />
          )}
        </div>

        <div className="admin-settings-profile-info">
          <h2>{displayName}</h2>
          <p>{email || user?.email || "Administrator account"}</p>
          <span>{roleLabel}</span>
        </div>
      </section>

      <div className="admin-settings-grid">
        <Link
          to="/admin/profile"
          className="admin-settings-card"
        >
          <div className="admin-settings-card-icon">
            <FaUser />
          </div>

          <div>
            <h3>Profile Information</h3>
            <p>
              Update your personal information and profile photo.
            </p>
          </div>

          <FaArrowRight className="admin-settings-arrow" />
        </Link>

        <div className="admin-settings-card admin-settings-card-disabled">
          <div className="admin-settings-card-icon">
            <FaShieldAlt />
          </div>

          <div>
            <h3>Security & Access</h3>
            <p>
              Administrator security and access-management options.
            </p>
            <small>Additional functionality pending integration</small>
          </div>
        </div>

        <div className="admin-settings-card admin-settings-card-disabled">
          <div className="admin-settings-card-icon">
            <FaBell />
          </div>

          <div>
            <h3>Notifications</h3>
            <p>
              Administrator notification preferences.
            </p>
            <small>Additional functionality pending integration</small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;
