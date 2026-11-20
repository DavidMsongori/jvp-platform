
import {
  Award,
  ArrowRight,
  Building2,
  Crown,
} from "lucide-react";

import { Link } from "react-router-dom";

import "./PatronSection.css";

const DEFAULT_AVATAR = "/avatar.png";

/* ==========================================================
   HELPERS
========================================================== */

function firstText(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "";
}

function getPhotoUrl(value) {
  if (typeof value === "string") {
    return value.trim();
  }

  if (value && typeof value === "object") {
    return firstText(
      value.secureUrl,
      value.secure_url,
      value.url,
      value.imageUrl,
      value.image_url,
      value.src,
      value.path
    );
  }

  return "";
}

function getPhoto(leader) {
  const profile = leader?.profile || {};
  const patronageProfile = leader?.patron || {};

  const candidates = [
    patronageProfile.photo,
    patronageProfile.profilePhoto,
    patronageProfile.profilePhotoUrl,
    patronageProfile.profileImage,
    patronageProfile.image,
    patronageProfile.avatar,

    profile.patron?.photo,
    profile.patron?.profilePhoto,
    profile.patron?.image,
    profile.patron?.avatar,

    profile.profilePicture,
    profile.profilePhoto,
    profile.profilePhotoUrl,
    profile.profileImage,
    profile.profileImageUrl,
    profile.photo,
    profile.photoUrl,
    profile.image,
    profile.imageUrl,
    profile.avatar,

    leader?.profilePicture,
    leader?.profilePhoto,
    leader?.profilePhotoUrl,
    leader?.profileImage,
    leader?.profileImageUrl,
    leader?.photo,
    leader?.photoUrl,
    leader?.image,
    leader?.imageUrl,
    leader?.avatar,
  ];

  for (const candidate of candidates) {
    const url = getPhotoUrl(candidate);

    if (url) return url;
  }

  return DEFAULT_AVATAR;
}

function handleImageError(event) {
  const image = event.currentTarget;

  if (image.dataset.fallbackApplied === "true") {
    return;
  }

  image.dataset.fallbackApplied = "true";
  image.src = DEFAULT_AVATAR;
}

/* ==========================================================
   PROFILE CARD
========================================================== */

function PatronageCard({
  leader,
  office,
  icon: Icon,
  fallbackBio,
}) {
  if (!leader) return null;

  const profile = leader.profile || {};
  const patronageProfile = leader.patron || {};

  const fullName =
    firstText(
      patronageProfile.fullName,
      profile.fullName,
      leader.name,
      leader.fullName,
      leader.displayName
    ) || office;

  const title =
    firstText(
      patronageProfile.title,
      profile.title,
      leader.title,
      leader.position,
      leader.office
    ) || office;

  const organization =
    firstText(
      patronageProfile.organization,
      profile.organization,
      leader.organization
    );

  const bio =
    firstText(
      patronageProfile.bio,
      profile.bio,
      leader.bio
    ) || fallbackBio;

  const photo = getPhoto(leader);

  return (
    <article className="patron-card">
      <div className="patron-card__media">
        <img
          src={photo}
          alt={fullName}
          className="patron-card__image"
          loading="lazy"
          onError={handleImageError}
        />

        <span className="patron-card__badge">
          <Icon size={11} />
          {office}
        </span>
      </div>

      <div className="patron-card__content">
        <span className="patron-card__role">
          {title}
        </span>

        <h3 className="patron-card__name">
          {fullName}
        </h3>

        {organization && (
          <div className="patron-card__organization">
            <Building2
              size={13}
              strokeWidth={1.8}
            />

            <span>{organization}</span>
          </div>
        )}

        <p className="patron-card__bio">
          {bio}
        </p>
      </div>
    </article>
  );
}

/* ==========================================================
   PATRONAGE SECTION
========================================================== */

export default function PatronSection({
  patron,
  matron,
}) {
  if (!patron && !matron) return null;

  return (
    <section
      className="patron-section"
      aria-labelledby="patron-section-title"
    >
      <div className="patron-section__container">
        <header className="patron-section__header">
          <div className="patron-section__heading">
            <span className="patron-section__eyebrow">
              <Award size={12} />
              Leadership
            </span>

            <h2
              id="patron-section-title"
              className="patron-section__title"
            >
              Our Patronage
            </h2>

            <div className="patron-section__accent" />

            <p className="patron-section__description">
              Guided by distinguished leadership,
              mentorship and commitment to the
              development and empowerment of young
              people across the Coast Region.
            </p>
          </div>
        </header>

        <div className="patron-section__grid">
          <PatronageCard
            leader={patron}
            office="Patron"
            icon={Award}
            fallbackBio="The Patron provides strategic leadership, mentorship and guidance to the organization while championing youth development, partnerships and regional transformation."
          />

          <PatronageCard
            leader={matron}
            office="Matron"
            icon={Crown}
            fallbackBio="The Matron provides guidance, mentorship and support while championing the inclusion, empowerment and development of young people."
          />
        </div>

        <div className="patron-section__action">
          <Link
            to="/leadership/advisors"
            className="patron-section__advisors-button"
          >
            View Board of Advisors

            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
