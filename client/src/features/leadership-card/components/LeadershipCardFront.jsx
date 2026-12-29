
import React from "react";
import {
  ShieldCheck,
  CalendarDays,
  CreditCard,
  UserRound,
} from "lucide-react";

import jvpLogo from "../../../assets/images/jvp-logo.png";

const LOGO = jvpLogo;

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatLabel = (value) => {
  if (!value) return "Not specified";

  return String(value)
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const LeadershipCardFront = ({ leader }) => {
  if (!leader) return null;

  const photo =
    leader.profilePhoto ||
    "/images/default-avatar.png";

  const position =
    leader.officeDisplayTitle ||
    leader.position ||
    "JVP Leader";

  const level = formatLabel(
    leader.level || leader.category || leader.department || "Leadership"
  );

  const appointmentType = formatLabel(
    leader.appointmentType
  );

  const leadershipTerm = leader.termStart || leader.termEnd
    ? `${formatDate(leader.termStart)} – ${formatDate(leader.termEnd)}`
    : "Not specified";

  return (
    <div className="leadership-card-front">

      {/* ==================================================
          TOP NAVY HEADER
      ================================================== */}

      <div className="leadership-card-front-top">

        <img
          src={LOGO}
          alt="JVP Logo"
          className="leadership-card-logo"
        />

        <div className="leadership-card-organisation">
          <h2>JUMUIYA YA VIJANA WA PWANI</h2>
          <p>OFFICIAL LEADERSHIP IDENTIFICATION</p>
        </div>

        <ShieldCheck className="leadership-card-shield" />

      </div>

      {/* YELLOW SEPARATOR */}
      <div className="leadership-card-header-separator" />

      {/* ==================================================
          WHITE INFORMATION SECTION
      ================================================== */}

      <div className="leadership-card-front-body">

        {/* LEFT: LEADER PHOTO */}

        <div className="leadership-card-photo-wrap">

          <img
            src={photo}
            alt={leader.fullName || "JVP Leader"}
            className="leadership-card-photo"
            crossOrigin="anonymous"
          />

          <span className="leadership-card-photo-label">
            AUTHORISED LEADER
          </span>

        </div>

        {/* RIGHT: LEADERSHIP INFORMATION */}

        <div className="leadership-card-identity">

          <div className="leadership-card-name-section">

            <h1>
              {leader.fullName || "JVP Leader"}
            </h1>

            <h3>{position}</h3>

            <div className="leadership-card-category">
              {level}
            </div>

          </div>

          {/* TWO-COLUMN DETAILS */}

          <div className="leadership-card-details">

            {/* LEFT DETAILS */}

            <div className="leadership-card-detail-column">

              <div className="leadership-card-detail-item">
                <UserRound size={17} />

                <span>
                  <small>APPOINTMENT TYPE</small>
                  <strong>{appointmentType}</strong>
                </span>
              </div>

              <div className="leadership-card-detail-item">
                <CalendarDays size={17} />

                <span>
                  <small>LEADERSHIP TERM</small>
                  <strong>{leadershipTerm}</strong>
                </span>
              </div>

            </div>

            {/* RIGHT DETAILS */}

            <div className="leadership-card-detail-column">

              <div className="leadership-card-detail-item">
                <CreditCard size={17} />

                <span>
                  <small>JVP MEMBERSHIP NUMBER</small>
                  <strong>
                    {leader.memberNumber || "Not assigned"}
                  </strong>
                </span>
              </div>

              <div className="leadership-card-detail-item">
                <CalendarDays size={17} />

                <span>
                  <small>TERM COMMENCED</small>
                  <strong>{formatDate(leader.termStart)}</strong>
                </span>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ==================================================
          CENTRED ORGANISATIONAL VALUES
      ================================================== */}

      <div className="leadership-card-front-footer">
        LEADERSHIP <span>•</span> SERVICE <span>•</span> ACCOUNTABILITY
      </div>

      {/* BOTTOM YELLOW LINE */}

      <div className="leadership-card-bottom-line" />

    </div>
  );
};

export default LeadershipCardFront;
