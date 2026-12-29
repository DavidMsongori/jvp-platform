
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Landmark,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useLeaders } from "../../context/LeaderContext";
import "./Hero.css";

const DEFAULT_AVATAR = "/avatar.png";

/* ==========================================================
   LEADER HELPERS
========================================================== */

const normalizeOffice = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

const isPresident = (leader) => {
  if (!leader) return false;

  const possibleOffices = [
    leader.position,
    leader.office,
    leader.profile?.position,
    leader.profile?.office,
  ];

  return possibleOffices.some((value) => {
    const office = normalizeOffice(value);

    return (
      /\bpresident\b/.test(office) &&
      !/\b(deputy|vice)\b/.test(office)
    );
  });
};

const formatOffice = (value) => {
  const office = String(value || "")
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  if (!office) return "Regional President";

  return office.replace(/\b\w/g, (character) =>
    character.toUpperCase()
  );
};

const getPhoto = (leader) => {
  if (!leader) return DEFAULT_AVATAR;

  const candidates = [
    leader.profile?.photo,
    leader.profile?.avatar,
    leader.profile?.image,
    leader.profile?.profileImage,
    leader.profile?.profilePhoto,
    leader.profile?.photoUrl,
    leader.profile?.imageUrl,
    leader.photo,
    leader.avatar,
    leader.image,
    leader.profileImage,
    leader.profilePhoto,
    leader.photoUrl,
    leader.imageUrl,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate;
    }

    if (candidate && typeof candidate === "object") {
      const imageUrl =
        candidate.secureUrl ||
        candidate.secure_url ||
        candidate.url ||
        candidate.imageUrl;

      if (typeof imageUrl === "string" && imageUrl.trim()) {
        return imageUrl;
      }
    }
  }

  return DEFAULT_AVATAR;
};

const getLeaderName = (leader) => {
  if (!leader) return "Regional President";

  return (
    leader.profile?.fullName ||
    leader.profile?.name ||
    leader.fullName ||
    leader.name ||
    "Regional President"
  );
};

const getLeaderPosition = (leader) => {
  if (!leader) return "Regional President";

  return formatOffice(
    leader.position ||
    leader.office ||
    leader.profile?.position ||
    leader.profile?.office
  );
};

const getLeaderCounty = (leader) => {
  if (!leader) return "";

  return (
    leader.profile?.county ||
    leader.profile?.countyName ||
    leader.county ||
    leader.countyName ||
    leader.geography?.county ||
    leader.location?.county ||
    ""
  );
};

/* ==========================================================
   IMAGE FALLBACK
========================================================== */

const handleImageError = (event) => {
  const image = event.currentTarget;

  if (image.dataset.fallbackApplied === "true") {
    return;
  }

  image.dataset.fallbackApplied = "true";
  image.src = DEFAULT_AVATAR;
};

/* ==========================================================
   PRESIDENT HERO
========================================================== */

export default function PresidentHero() {
  const {
    leaders = [],
    executive = [],
    loading,
    error,
  } = useLeaders();

  const president =
    executive.find(isPresident) ||
    leaders.find(isPresident) ||
    null;

  const fullName = getLeaderName(president);
  const position = getLeaderPosition(president);
  const county = getLeaderCounty(president);
  const photo = getPhoto(president);

  const isLoading = loading && !president;

  return (
    <section
      className="president-hero"
      aria-labelledby="president-hero-title"
      aria-busy={isLoading}
    >
      <div className="president-container">

        {/* Back navigation */}

        <Link
          to="/leadership"
          className="president-back-link"
          aria-label="Return to the leadership directory"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Leadership</span>
        </Link>

        {/* Main hero content */}

        <div className="president-hero__grid">

          {/* Office introduction */}

          <div className="president-hero__content">

            <span className="president-eyebrow">
              <Landmark size={15} aria-hidden="true" />
              <span>Office of the President</span>
            </span>

            <h1 id="president-hero-title">
              {isLoading
                ? "Hon. Loading..."
                : `Hon. ${fullName}`}
            </h1>

            <div
              className="president-title-rule"
              aria-hidden="true"
            />

            <p className="president-hero__lead">
              Providing strategic direction, uniting regional
              leadership and championing an empowered coastal
              youth community.
            </p>

            {/* Hero actions */}

            <div className="president-hero__actions">

              <a
                href="#presidential-mandate"
                className="president-primary-link"
              >
                <span>Explore the Office</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>

              <Link
                to="/leadership"
                className="president-secondary-link"
              >
                Meet Our Leadership
              </Link>

            </div>
          </div>

          {/* President profile */}

          <div className="president-portrait">

            <div className="president-portrait__frame">

              <img
                src={photo}
                alt={
                  president
                    ? `Portrait of Hon. ${fullName}, ${position}`
                    : "JVP Regional President profile"
                }
                onError={handleImageError}
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />

            </div>

            <div className="president-portrait__caption">

              <span className="president-portrait__label">
                {isLoading
                  ? "Loading leadership..."
                  : position}
              </span>

              <p>
                {county
                  ? `${county} · Jumuiya ya Vijana wa Pwani`
                  : "Jumuiya ya Vijana wa Pwani"}
              </p>

              {!loading && !president && (
                <p role="status">
                  The President&apos;s profile is not currently
                  available.
                </p>
              )}

            </div>
          </div>

        </div>

        {/* Leadership data feedback */}

        {error && (
          <p
            className="president-data-message"
            role="status"
            aria-live="polite"
          >
            Leadership information could not be fully loaded.
            Displaying available information.
          </p>
        )}

        {/* Hero footer */}

        <div className="president-hero__footer">

          <span>
            <Building2 size={15} aria-hidden="true" />
            Office of the President
          </span>

          <span>
            Leadership · Coordination · Service
          </span>

        </div>

      </div>
    </section>
  );
}
