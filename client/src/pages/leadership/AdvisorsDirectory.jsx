
import {
  Award,
  Building2,
  Crown,
  GraduationCap,
  Landmark,
  Users,
} from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import { useLeadership } from "../../context/LeadershipContext";

import "./AdvisorsDirectory.css";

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

function normalizeValue(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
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

function getLeaderName(leader, office) {
  return (
    firstText(
      leader?.patron?.fullName,
      leader?.profile?.fullName,
      leader?.name,
      leader?.fullName,
      leader?.displayName
    ) || office
  );
}

function getLeaderTitle(leader, office) {
  return (
    firstText(
      leader?.patron?.title,
      leader?.profile?.title,
      leader?.title,
      leader?.position,
      leader?.office
    ) || office
  );
}

function getLeaderOrganization(leader) {
  return firstText(
    leader?.patron?.organization,
    leader?.profile?.organization,
    leader?.organization
  );
}

function getLeaderBio(leader, fallbackBio) {
  return (
    firstText(
      leader?.patron?.bio,
      leader?.profile?.bio,
      leader?.bio
    ) || fallbackBio
  );
}

/* ==========================================================
   ADVISOR CARD
========================================================== */

function AdvisorCard({
  leader,
  office,
  icon: Icon,
  fallbackBio,
}) {
  if (!leader) return null;

  const fullName = getLeaderName(leader, office);
  const title = getLeaderTitle(leader, office);
  const organization = getLeaderOrganization(leader);
  const bio = getLeaderBio(leader, fallbackBio);
  const photo = getPhoto(leader);

  return (
    <article className="advisor-card">
      <div className="advisor-card__media">
        <img
          src={photo}
          alt={fullName}
          className="advisor-card__image"
          loading="lazy"
          onError={handleImageError}
        />

        <span className="advisor-card__badge">
          <Icon size={12} />
          {office}
        </span>
      </div>

      <div className="advisor-card__content">
        <span className="advisor-card__role">
          {title}
        </span>

        <h3 className="advisor-card__name">
          {fullName}
        </h3>

        {organization && (
          <div className="advisor-card__organization">
            <Building2 size={13} />

            <span>{organization}</span>
          </div>
        )}

        <p className="advisor-card__bio">
          {bio}
        </p>
      </div>
    </article>
  );
}

/* ==========================================================
   EMPTY STATE
========================================================== */

function EmptyState({ title, description }) {
  return (
    <div className="advisors-directory__empty">
      <Users size={22} />

      <h3>{title}</h3>

      <p>{description}</p>
    </div>
  );
}

/* ==========================================================
   BOARD OF ADVISORS DIRECTORY
========================================================== */

export default function AdvisorsDirectory() {
  const {
    patron,
    matron,
    mentors,
    loading,
    error,
  } = useLeadership();

  const totalAdvisors =
    Number(Boolean(patron)) +
    Number(Boolean(matron)) +
    mentors.length;

  return (
    <>
      <Navbar />

      <main className="advisors-directory">
        <div className="advisors-directory__container">

          {/* =================================================
              HEADER
          ================================================= */}

          <header className="advisors-directory__header">
            <div className="advisors-directory__heading">
              <span className="advisors-directory__eyebrow">
                <Landmark size={12} />
                Guidance · Mentorship · Leadership
              </span>

              <h1 className="advisors-directory__title">
                Board of Advisors
              </h1>

              <div className="advisors-directory__accent" />

              <p className="advisors-directory__description">
                Meet the distinguished individuals who provide
                guidance, mentorship and strategic counsel to
                Jumuiya ya Vijana wa Pwani. Through their
                experience, leadership and commitment, they
                support the growth and development of young
                people across the Coast Region.
              </p>
            </div>

            <div
              className="advisors-directory__count"
              aria-label={`${totalAdvisors} advisors`}
            >
              <Users size={15} />

              <strong>{totalAdvisors}</strong>

              <span>
                {totalAdvisors === 1
                  ? "Advisor"
                  : "Advisors"}
              </span>
            </div>
          </header>

          {/* =================================================
              LOADING / ERROR
          ================================================= */}

          {loading && (
            <div
              className="advisors-directory__message"
              role="status"
            >
              Loading the Board of Advisors...
            </div>
          )}

          {error && !loading && (
            <div
              className="advisors-directory__message advisors-directory__message--error"
              role="alert"
            >
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {/* =============================================
                  PATRON AND MATRON
              ============================================= */}

              <section
                className="advisors-directory__section"
                aria-labelledby="advisors-patronage-title"
              >
                <div className="advisors-directory__bar">
                  <div className="advisors-directory__label">
                    <Award size={13} />
                    Organizational Patronage
                  </div>

                  <span className="advisors-directory__note">
                    Patron & Matron
                  </span>
                </div>

                {patron || matron ? (
                  <div className="advisors-directory__patronage-grid">
                    {patron && (
                      <AdvisorCard
                        leader={patron}
                        office="Patron"
                        icon={Award}
                        fallbackBio="The Patron provides strategic leadership, mentorship and guidance while championing youth development, partnerships and regional transformation."
                      />
                    )}

                    {matron && (
                      <AdvisorCard
                        leader={matron}
                        office="Matron"
                        icon={Crown}
                        fallbackBio="The Matron provides guidance, mentorship and support while championing the inclusion, empowerment and development of young people."
                      />
                    )}
                  </div>
                ) : (
                  <EmptyState
                    title="Patronage"
                    description="No Patron or Matron records are currently available."
                  />
                )}
              </section>

              {/* =============================================
                  MENTORS
              ============================================= */}

              <section
                className="advisors-directory__section"
                aria-labelledby="advisors-mentors-title"
              >
                <div className="advisors-directory__bar">
                  <div className="advisors-directory__label">
                    <GraduationCap size={14} />
                    Mentorship & Guidance
                  </div>

                  <span className="advisors-directory__note">
                    {mentors.length}{" "}
                    {mentors.length === 1
                      ? "Mentor"
                      : "Mentors"}
                  </span>
                </div>

                {mentors.length > 0 ? (
                  <div className="advisors-directory__mentors-grid">
                    {mentors.map((mentor, index) => (
                      <AdvisorCard
                        key={
                          mentor?._id ||
                          mentor?.id ||
                          mentor?.slug ||
                          index
                        }
                        leader={mentor}
                        office="Mentor"
                        icon={GraduationCap}
                        fallbackBio="A mentor supporting the development, leadership and empowerment of young people through experience, guidance and knowledge sharing."
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="Our Mentors"
                    description="Mentor profiles will be published here as appointments are made."
                  />
                )}
              </section>

              {/* =============================================
                  FOOTER NOTE
              ============================================= */}

              <div className="advisors-directory__footer">
                <Award size={18} />

                <p>
                  Building a generation of responsible,
                  empowered and visionary young leaders
                  through guidance and mentorship.
                </p>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
