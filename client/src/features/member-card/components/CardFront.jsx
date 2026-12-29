
import { useState } from "react";
import { ShieldCheck } from "lucide-react";

import jvpLogo from "../../../assets/images/jvp-logo.png";

const CardFront = ({
  profile,
  fullName,
  memberNumber,
  membershipStatus,
  joinedDate,
}) => {
  const photo = profile?.profilePhoto;

  const county = profile?.county || "Not specified";

  const constituency =
    profile?.constituency ||
    profile?.constituencyName ||
    "Not specified";

  const status =
    membershipStatus
      ?.replace(/_/g, " ")
      .replace(/\b\w/g, (character) => character.toUpperCase()) ||
    "Not specified";

  const isActive = membershipStatus === "active";

  const initials = fullName
    ? fullName
        .trim()
        .split(/\s+/)
        .map((name) => name[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "JV";

  const [photoError, setPhotoError] = useState(false);

  return (
    <div className="card-front">

      {/* =====================================
          TOP NAVY ORGANIZATION HEADER
      ===================================== */}

      <div className="card-front-header">

        <div className="card-front-logo">
          <img
            src={jvpLogo}
            alt="JVP Logo"
          />
        </div>

        <div className="card-front-brand">
          <h2>Jumuiya ya Vijana wa Pwani</h2>
          <h3>MEMBERSHIP CARD</h3>
        </div>

        <div className="card-front-shield">
          <ShieldCheck size={22} />
        </div>

      </div>

      {/* =====================================
          TOP YELLOW DIVIDER
      ===================================== */}

      <div className="card-front-yellow-line" />

      {/* =====================================
          WHITE MEMBER INFORMATION SECTION
      ===================================== */}

      <div className="card-front-content">

        {/* MEMBER PORTRAIT */}

        <div className="card-front-photo">

          {photo && !photoError ? (
            <img
              src={photo}
              alt={fullName || "JVP Member"}
              onError={() => setPhotoError(true)}
              crossOrigin="anonymous"
            />
          ) : (
            <div className="card-front-initials">
              {initials}
            </div>
          )}

        </div>

        {/* MEMBER INFORMATION */}

        <div className="card-front-information">

          {/* MEMBER NAME */}

          <div className="front-member-identity">

            <h4>
              {fullName || "JVP Member"}
            </h4>

            <span className="front-member-category">
              MEMBER
            </span>

          </div>

          {/* MEMBER NUMBER AND DATE ISSUED */}

          <div className="front-info-grid">

            <div className="front-info-item">

              <span className="front-info-label">
                MEMBER NUMBER
              </span>

              <strong>
                {memberNumber || "Not assigned"}
              </strong>

            </div>

            <div className="front-info-item">

              <span className="front-info-label">
                DATE ISSUED
              </span>

              <strong>
                {joinedDate || "-"}
              </strong>

            </div>

          </div>

          {/* COUNTY AND CONSTITUENCY */}

          <div className="front-info-grid">

            <div className="front-info-item">

              <span className="front-info-label">
                COUNTY
              </span>

              <strong>
                {county}
              </strong>

            </div>

            <div className="front-info-item">

              <span className="front-info-label">
                CONSTITUENCY
              </span>

              <strong>
                {constituency}
              </strong>

            </div>

          </div>

          {/* MEMBERSHIP STATUS */}

          <div className="front-status-section">

            <span className="front-info-label">
              MEMBERSHIP STATUS
            </span>

            <span
              className={`front-status-badge ${
                isActive ? "active" : "inactive"
              }`}
            >
              <span className="front-status-dot" />
              {status}
            </span>

          </div>

        </div>

      </div>

      {/* =====================================
          BOTTOM YELLOW BORDER
      ===================================== */}

      <div className="card-front-bottom-line" />

    </div>
  );
};

export default CardFront;
