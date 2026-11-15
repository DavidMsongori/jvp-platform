
import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import leaderService from "../../services/leader.service";

import "./LeadershipStructure.css";

const FALLBACK_IMAGE = "/images/branding/jvp-logo.png";

function extractLeaders(response) {
  const candidates = [
    response?.data,
    response?.data?.data,
    response?.data?.leaders,
    response?.data?.data?.leaders,
    response?.leaders,
  ];

  return candidates.find(Array.isArray) || [];
}

function getText(...values) {
  return (
    values.find(
      (value) =>
        typeof value === "string" && value.trim()
    )?.trim() || ""
  );
}

function normalize(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function isPresident(leader) {
  const titles = [
    normalize(leader.office),
    normalize(leader.title),
    normalize(leader.position),
    normalize(leader.designation),
    normalize(leader.role),
  ];

  return titles.some(
    (value) =>
      value === "president" ||
      value === "regional president" ||
      value === "jvp president"
  );
}

function getLeaderName(leader) {
  if (!leader) return "David Msongori";

  const directName = getText(
    leader.name,
    leader.fullName,
    leader.full_name
  );

  if (directName) return directName;

  return (
    [
      getText(leader.firstName, leader.first_name),
      getText(leader.middleName, leader.middle_name),
      getText(leader.lastName, leader.last_name),
    ]
      .filter(Boolean)
      .join(" ") || "David Msongori"
  );
}

function getLeaderImage(leader) {
  if (!leader) return FALLBACK_IMAGE;

  const possibleImages = [
    leader.image,
    leader.imageUrl,
    leader.imageURL,
    leader.profileImage,
    leader.profileImageUrl,
    leader.profilePhoto,
    leader.photo,
    leader.photoUrl,
    leader.avatar,
    leader.avatarUrl,
    leader.picture,

    leader.member?.image,
    leader.member?.imageUrl,
    leader.member?.profileImage,
    leader.member?.profileImageUrl,
    leader.member?.profilePhoto,
    leader.member?.photo,
    leader.member?.photoUrl,
    leader.member?.avatar,
    leader.member?.avatarUrl,

    leader.user?.image,
    leader.user?.imageUrl,
    leader.user?.profileImage,
    leader.user?.profileImageUrl,
    leader.user?.profilePhoto,
    leader.user?.photo,
    leader.user?.photoUrl,
    leader.user?.avatar,
    leader.user?.avatarUrl,

    leader.cloudinaryUrl,
    leader.cloudinaryImage,
    leader.cloudinaryImageUrl,
    leader.member?.cloudinaryUrl,
    leader.user?.cloudinaryUrl,

    leader.image?.url,
    leader.image?.secure_url,
    leader.profileImage?.url,
    leader.profileImage?.secure_url,
    leader.photo?.url,
    leader.photo?.secure_url,
  ];

  const image = possibleImages.find(
    (value) =>
      typeof value === "string" && value.trim()
  );

  return image?.trim() || FALLBACK_IMAGE;
}

function LeadershipStructure() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPublicLeadership() {
      try {
        setLoading(true);
        setLoadError(false);

        const response =
          await leaderService.getPublicLeaders();

        if (isMounted) {
          setLeaders(extractLeaders(response));
        }
      } catch (error) {
        console.error(
          "Failed to load About page leadership:",
          error
        );

        if (isMounted) {
          setLeaders([]);
          setLoadError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadPublicLeadership();

    return () => {
      isMounted = false;
    };
  }, []);

  const president = useMemo(() => {
    const regionalExecutives = leaders.filter(
      (leader) =>
        normalize(leader.level) === "regional cabinet" &&
        normalize(leader.category) === "executive"
    );

    return (
      regionalExecutives.find(isPresident) ||
      leaders.find(isPresident) ||
      regionalExecutives[0] ||
      null
    );
  }, [leaders]);

  return (
    <section className="leadership">
      <div className="leadership-container">

        {/* SECTION INTRODUCTION */}

        <header className="leadership-header">

          <span className="leadership-eyebrow">
            OUR LEADERSHIP
          </span>

          <h2>
            Leadership built around
            <span> service.</span>
          </h2>

          <p>
            JVP is guided by a youth-led leadership structure
            designed to promote accountability, participation
            and impact across the Coast Region.
          </p>

        </header>

        {/* PRESIDENT PROFILE */}

        <div className="leadership-president">

          <div className="leadership-president__image">

            {loading ? (
              <div className="leadership-image-skeleton" />
            ) : (
              <img
                src={getLeaderImage(president)}
                alt={getLeaderName(president)}
                onError={(event) => {
                  if (
                    event.currentTarget.dataset
                      .fallbackApplied === "true"
                  ) {
                    return;
                  }

                  event.currentTarget.dataset
                    .fallbackApplied = "true";

                  event.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
            )}

          </div>

          <div className="leadership-president__content">

            <span className="leadership-president__label">
              REGIONAL PRESIDENT
            </span>

            <h3>
              {loading
                ? "Loading leadership..."
                : president
                  ? getLeaderName(president)
                  : loadError
                    ? "Leadership unavailable"
                    : "President's profile pending"}
            </h3>

          </div>

        </div>

        {/* EXPLORE LEADERSHIP */}

        <div className="leadership-footer">
          <Link
            to="/leadership"
            className="leadership-footer__link"
          >
            Explore our leadership structure
            <ArrowRight size={16} />
          </Link>
        </div>

      </div>
    </section>
  );
}

export default LeadershipStructure;
