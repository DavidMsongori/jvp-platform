import {
  useRef,
  useState,
  useEffect,
} from "react";

import {
  Camera,
  LoaderCircle,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import { useProfile } from "../../context/ProfileContext";
import { useDashboard } from "../../context/DashboardContext";

import "./ProfileHeader.css";

function ProfileHeader() {
  const {
    profile,
    updateProfilePhoto,
    fullName,
    initials,
    memberNumber,
    membershipStatus,
    profilePhoto,
    joinedDate,
  } = useProfile();

  const { reloadDashboard } = useDashboard();

  const inputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  const [preview, setPreview] = useState(null);
  const [photoVersion, setPhotoVersion] = useState(0);

  // Clean up temporary preview URLs.
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Prevent the browser from displaying a previously cached photo.
  const photoSrc = profilePhoto
    ? `${profilePhoto}${profilePhoto.includes("?") ? "&" : "?"}v=${photoVersion}`
    : "";

  /* ==========================================
     MEMBERSHIP STATUS
  ========================================== */

  const status = (
    membershipStatus || "inactive"
  ).toLowerCase();

  const statusMap = {
    active: {
      label: "Active Member",
      className: "active",
      icon: <CheckCircle2 size={16} />,
    },
    pending_payment: {
      label: "Pending Payment",
      className: "pending",
      icon: <Clock3 size={16} />,
    },
    expired: {
      label: "Expired",
      className: "expired",
      icon: <XCircle size={16} />,
    },
    inactive: {
      label: "Inactive",
      className: "inactive",
      icon: <XCircle size={16} />,
    },
  };

  const badge = statusMap[status] || statusMap.inactive;

  /* ==========================================
     PHOTO UPLOAD
  ========================================== */

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setImageFailed(false);

    // Validate file type.
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    // Validate file size.
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must not exceed 2 MB.");
      event.target.value = "";
      return;
    }

    // Create temporary preview.
    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    try {
      setUploading(true);

      // Update the shared ProfileContext.
      await updateProfilePhoto(file);

      // Force the browser to request the updated image.
      setPhotoVersion(Date.now());

      setPreview(null);
      setImageFailed(false);

      // Refresh dashboard data without treating a refresh
      // failure as an unsuccessful photo upload.
      try {
        await reloadDashboard();
      } catch (dashboardError) {
        console.warn(
          "Dashboard refresh failed:",
          dashboardError
        );
      }
    } catch (err) {
      console.error("Profile photo upload failed:", err);

      setPreview(null);
      setImageFailed(false);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to upload profile photo."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  /* ==========================================
     RENDER
  ========================================== */

  return (
    <section className="profile-header">

      {/* PROFILE PHOTO */}

      <div className="profile-avatar">

        {preview ? (
          <img
            src={preview}
            alt="Profile preview"
          />
        ) : photoSrc && !imageFailed ? (
          <img
            src={photoSrc}
            alt={fullName || "Profile photo"}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="avatar-placeholder">
            {initials || "M"}
          </div>
        )}

        {uploading && (
          <div className="upload-overlay">
            <LoaderCircle
              size={28}
              className="spin"
            />
          </div>
        )}

        <button
          type="button"
          className="change-photo-btn"
          aria-label="Upload profile photo"
          title="Upload Profile Photo"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <LoaderCircle
              size={18}
              className="spin"
            />
          ) : (
            <Camera size={18} />
          )}
        </button>

        <input
          ref={inputRef}
          type="file"
          hidden
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleUpload}
        />

      </div>

      {/* PROFILE DETAILS */}

      <div className="profile-details">

        <h1>
          {fullName || "Member"}
        </h1>

        <p className="member-number">
          {memberNumber || "Membership Number Pending"}
        </p>

        <div className={`status-badge ${badge.className}`}>
          {badge.icon}
          <span>{badge.label}</span>
        </div>

        <div className="member-meta">

          <span>
            <MapPin size={16} />
            {profile?.county || "County Not Set"}
          </span>

          <span>
            <CalendarDays size={16} />
            {joinedDate
              ? `Joined ${new Date(joinedDate).toLocaleDateString(
                  "en-KE",
                  {
                    month: "long",
                    year: "numeric",
                  }
                )}`
              : "Join Date Pending"}
          </span>

        </div>

        {error && (
          <div className="upload-error">
            {error}
          </div>
        )}

      </div>

    </section>
  );
}

export default ProfileHeader;