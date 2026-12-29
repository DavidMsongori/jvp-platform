
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  FileText,
  Megaphone,
  Pin,
  Search,
  X,
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  getLeadershipAnnouncements,
  getLeadershipAnnouncementById,
  markLeadershipAnnouncementAsRead,
} from "../../services/announcement.service";

import "./LeadershipAnnouncements.css";

/* ==========================================================
   CONSTANTS
========================================================== */

const PAGE_LIMIT = 10;

const CATEGORIES = [
  { value: "", label: "All announcements" },
  { value: "meeting", label: "Meetings" },
  { value: "decision", label: "Decisions" },
  { value: "activity", label: "Activities" },
  { value: "minutes", label: "Minutes" },
  { value: "document", label: "Documents" },
  { value: "general", label: "General updates" },
];

const CATEGORY_LABELS = {
  meeting: "Meeting",
  decision: "Decision",
  activity: "Activity",
  minutes: "Minutes",
  document: "Document",
  general: "General update",
};

const PRIORITY_LABELS = {
  normal: "Normal",
  high: "High priority",
  urgent: "Urgent",
};

/* ==========================================================
   HELPERS
========================================================== */

const getPayload = (response) => {
  return response?.data ?? response ?? {};
};

const getApiErrorMessage = (error, fallback) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
};

const formatDate = (value) => {
  if (!value) return "Date not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatDateTime = (value) => {
  if (!value) return "Date not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const getInitials = (title = "") => {
  return title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");
};

/* ==========================================================
   ANNOUNCEMENT CARD
========================================================== */

function AnnouncementCard({
  announcement,
  onOpen,
}) {
  const category =
    CATEGORY_LABELS[announcement.category] ||
    "Announcement";

  const priority =
    PRIORITY_LABELS[announcement.priority] ||
    "Normal";

  return (
    <article
      className={[
        "la-announcement-card",
        announcement.isRead
          ? "is-read"
          : "is-unread",
        announcement.isPinned
          ? "is-pinned"
          : "",
      ].join(" ")}
    >
      <div className="la-card-icon">
        {announcement.isPinned ? (
          <Pin size={21} />
        ) : (
          <Megaphone size={21} />
        )}
      </div>

      <div className="la-card-content">
        <div className="la-card-topline">
          <div className="la-card-tags">
            <span
              className={`la-category-tag category-${announcement.category}`}
            >
              {category}
            </span>

            {announcement.priority !== "normal" && (
              <span
                className={`la-priority-tag priority-${announcement.priority}`}
              >
                {priority}
              </span>
            )}

            {announcement.isPinned && (
              <span className="la-pinned-tag">
                Pinned
              </span>
            )}
          </div>

          {!announcement.isRead && (
            <span
              className="la-unread-indicator"
              title="Unread announcement"
            >
              New
            </span>
          )}
        </div>

        <button
          type="button"
          className="la-announcement-title"
          onClick={() => onOpen(announcement)}
        >
          {announcement.title}
        </button>

        {announcement.summary && (
          <p className="la-announcement-summary">
            {announcement.summary}
          </p>
        )}

        <div className="la-card-footer">
          <span>
            <CalendarDays size={14} />
            {formatDate(announcement.publishedAt)}
          </span>

          <button
            type="button"
            className="la-read-more"
            onClick={() => onOpen(announcement)}
          >
            Read announcement
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

/* ==========================================================
   ANNOUNCEMENT DETAILS
========================================================== */

function AnnouncementDetails({
  announcement,
  onClose,
}) {
  if (!announcement) return null;

  const category =
    CATEGORY_LABELS[announcement.category] ||
    "Announcement";

  const attachments =
    Array.isArray(announcement.attachments)
      ? announcement.attachments
      : [];

  return (
    <div
      className="la-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="la-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="la-detail-title"
      >
        <div className="la-detail-header">
          <div>
            <span className="la-detail-eyebrow">
              Leadership announcement
            </span>

            <h2 id="la-detail-title">
              Announcement details
            </h2>
          </div>

          <button
            type="button"
            className="la-close-button"
            onClick={onClose}
            aria-label="Close announcement"
          >
            <X size={21} />
          </button>
        </div>

        <div className="la-detail-body">
          <div className="la-detail-tags">
            <span
              className={`la-category-tag category-${announcement.category}`}
            >
              {category}
            </span>

            {announcement.priority !== "normal" && (
              <span
                className={`la-priority-tag priority-${announcement.priority}`}
              >
                {PRIORITY_LABELS[announcement.priority] ||
                  announcement.priority}
              </span>
            )}

            {announcement.isPinned && (
              <span className="la-pinned-tag">
                Pinned announcement
              </span>
            )}
          </div>

          <h1 className="la-detail-title">
            {announcement.title}
          </h1>

          <div className="la-detail-meta">
            <span>
              <CalendarDays size={15} />
              Published {formatDateTime(
                announcement.publishedAt
              )}
            </span>
          </div>

          {announcement.summary && (
            <div className="la-detail-summary">
              {announcement.summary}
            </div>
          )}

          <div className="la-detail-content">
            {announcement.content
              ?.split(/\r?\n/)
              .map((paragraph, index) => (
                paragraph.trim() ? (
                  <p key={index}>{paragraph}</p>
                ) : (
                  <br key={index} />
                )
              ))}
          </div>

          {attachments.length > 0 && (
            <div className="la-attachments">
              <h3>
                <FileText size={19} />
                Attached documents
              </h3>

              <div className="la-attachment-list">
                {attachments.map((attachment, index) => (
                  <a
                    key={attachment._id || index}
                    href={attachment.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="la-attachment-item"
                  >
                    <span className="la-attachment-icon">
                      <FileText size={20} />
                    </span>

                    <span className="la-attachment-info">
                      <strong>
                        {attachment.title ||
                          attachment.fileName ||
                          "Attachment"}
                      </strong>

                      <small>
                        {attachment.fileName || "Document"}
                      </small>
                    </span>

                    <Download size={18} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="la-detail-footer">
          <span>
            <CheckCircle2 size={16} />
            Announcement opened
          </span>

          <button
            type="button"
            className="la-primary-button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================
   MAIN PAGE
========================================================== */

function LeadershipAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 0,
  });

  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  /* --------------------------------------------------------
     LOAD ANNOUNCEMENTS
  -------------------------------------------------------- */

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getLeadershipAnnouncements({
        page,
        limit: PAGE_LIMIT,
        ...(category ? { category } : {}),
      });

      const payload = getPayload(response);

      setAnnouncements(
        Array.isArray(payload.announcements)
          ? payload.announcements
          : []
      );

      setPagination(
        payload.pagination || {
          page,
          limit: PAGE_LIMIT,
          total: 0,
          totalPages: 0,
        }
      );
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "Unable to load leadership announcements."
        )
      );

      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  }, [page, category]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  /* --------------------------------------------------------
     SEARCH
  -------------------------------------------------------- */

  const filteredAnnouncements = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) return announcements;

    return announcements.filter((announcement) => {
      return [
        announcement.title,
        announcement.summary,
        announcement.content,
        CATEGORY_LABELS[announcement.category],
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(searchTerm)
        );
    });
  }, [announcements, search]);

  const pinnedAnnouncements = useMemo(
    () =>
      filteredAnnouncements.filter(
        (announcement) => announcement.isPinned
      ),
    [filteredAnnouncements]
  );

  const regularAnnouncements = useMemo(
    () =>
      filteredAnnouncements.filter(
        (announcement) => !announcement.isPinned
      ),
    [filteredAnnouncements]
  );

  const unreadOnPage = announcements.filter(
    (announcement) => !announcement.isRead
  ).length;

  /* --------------------------------------------------------
     CATEGORY CHANGE
  -------------------------------------------------------- */

  const handleCategoryChange = (value) => {
    setCategory(value);
    setPage(1);
    setSearch("");
  };

  /* --------------------------------------------------------
     OPEN ANNOUNCEMENT
  -------------------------------------------------------- */

  const handleOpenAnnouncement = async (item) => {
    setSelectedAnnouncement(item);
    setDetailLoading(true);

    try {
      const response =
        await getLeadershipAnnouncementById(item._id);

      const payload = getPayload(response);

      const detail =
        payload.announcement ||
        payload;

      setSelectedAnnouncement(detail);

      try {
        await markLeadershipAnnouncementAsRead(item._id);

        setAnnouncements((current) =>
          current.map((announcement) =>
            announcement._id === item._id
              ? {
                  ...announcement,
                  isRead: true,
                  readAt: new Date().toISOString(),
                }
              : announcement
          )
        );

        setSelectedAnnouncement((current) =>
          current?._id === item._id
            ? {
                ...current,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : current
        );
      } catch (readError) {
        console.error(
          "Unable to update announcement read status:",
          readError
        );
      }
    } catch (requestError) {
      setSelectedAnnouncement(null);

      setError(
        getApiErrorMessage(
          requestError,
          "Unable to open this announcement."
        )
      );
    } finally {
      setDetailLoading(false);
    }
  };

  /* --------------------------------------------------------
     PAGINATION
  -------------------------------------------------------- */

  const goToPreviousPage = () => {
    setPage((current) => Math.max(1, current - 1));
  };

  const goToNextPage = () => {
    setPage((current) =>
      Math.min(
        pagination.totalPages || current,
        current + 1
      )
    );
  };

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <div className="leadership-announcements-page">

      {/* HERO */}
      <section className="la-hero">
        <div className="la-hero-content">
          <div className="la-hero-icon">
            <Megaphone size={27} />
          </div>

          <div>
            <span className="la-hero-eyebrow">
              LEADERSHIP WORKSPACE
            </span>

            <h1>Announcements</h1>

            <p>
              Official communications, leadership decisions,
              meetings and important updates from JVP.
            </p>
          </div>
        </div>

        <div className="la-hero-stat">
          <span className="la-stat-icon">
            <Bell size={21} />
          </span>

          <div>
            <strong>{unreadOnPage}</strong>
            <span>Unread on this page</span>
          </div>
        </div>
      </section>

      {/* TOOLBAR */}
      <section className="la-toolbar">
        <div className="la-toolbar-heading">
          <div>
            <h2>Leadership communications</h2>
            <p>
              {pagination.total || 0} announcement
              {pagination.total === 1 ? "" : "s"} available
            </p>
          </div>

          <button
            type="button"
            className="la-refresh-button"
            onClick={loadAnnouncements}
            disabled={loading}
            title="Refresh announcements"
          >
            <RefreshCw
              size={17}
              className={loading ? "la-spinning" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="la-filter-row">
          <div className="la-search-box">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search this page..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              aria-label="Search announcements on this page"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="la-category-select">
            <label htmlFor="la-category-filter">
              Category
            </label>

            <select
              id="la-category-filter"
              value={category}
              onChange={(event) =>
                handleCategoryChange(event.target.value)
              }
            >
              {CATEGORIES.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="la-error-state">
          <AlertTriangle size={20} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => {
              setError("");
              loadAnnouncements();
            }}
          >
            Try again
          </button>
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="la-loading-state">
          <LoaderCircle
            size={34}
            className="la-spinning"
          />

          <p>Loading leadership announcements...</p>
        </div>
      ) : (
        <>
          {/* PINNED ANNOUNCEMENTS */}
          {pinnedAnnouncements.length > 0 && (
            <section className="la-feed-section">
              <div className="la-section-heading">
                <div>
                  <span className="la-section-icon pinned">
                    <Pin size={17} />
                  </span>

                  <h2>Important announcements</h2>
                </div>

                <span className="la-section-count">
                  {pinnedAnnouncements.length}
                </span>
              </div>

              <div className="la-announcement-list">
                {pinnedAnnouncements.map((announcement) => (
                  <AnnouncementCard
                    key={announcement._id}
                    announcement={announcement}
                    onOpen={handleOpenAnnouncement}
                  />
                ))}
              </div>
            </section>
          )}

          {/* REGULAR ANNOUNCEMENTS */}
          <section className="la-feed-section">
            <div className="la-section-heading">
              <div>
                <span className="la-section-icon">
                  <Clock3 size={17} />
                </span>

                <h2>
                  {pinnedAnnouncements.length > 0
                    ? "Recent announcements"
                    : "All announcements"}
                </h2>
              </div>

              <span className="la-section-count">
                {regularAnnouncements.length}
              </span>
            </div>

            {filteredAnnouncements.length === 0 ? (
              <div className="la-empty-state">
                <div className="la-empty-icon">
                  <Megaphone size={29} />
                </div>

                <h3>
                  {search
                    ? "No matching announcements"
                    : "No announcements available"}
                </h3>

                <p>
                  {search
                    ? "Try another search term."
                    : "There are currently no announcements available for your leadership audience."}
                </p>

                {search && (
                  <button
                    type="button"
                    className="la-secondary-button"
                    onClick={() => setSearch("")}
                  >
                    Clear search
                  </button>
                )}
              </div>
            ) : regularAnnouncements.length === 0 ? (
              <div className="la-all-pinned-state">
                All matching announcements are currently pinned.
              </div>
            ) : (
              <div className="la-announcement-list">
                {regularAnnouncements.map((announcement) => (
                  <AnnouncementCard
                    key={announcement._id}
                    announcement={announcement}
                    onOpen={handleOpenAnnouncement}
                  />
                ))}
              </div>
            )}
          </section>

          {/* PAGINATION */}
          {pagination.totalPages > 1 && !search && (
            <div className="la-pagination">
              <span>
                Page {pagination.page} of{" "}
                {pagination.totalPages}
              </span>

              <div>
                <button
                  type="button"
                  onClick={goToPreviousPage}
                  disabled={page <= 1}
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={goToNextPage}
                  disabled={page >= pagination.totalPages}
                >
                  Next
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* DETAIL MODAL */}
      {detailLoading && (
        <div className="la-detail-loading">
          <LoaderCircle
            size={28}
            className="la-spinning"
          />
          <span>Opening announcement...</span>
        </div>
      )}

      {selectedAnnouncement && !detailLoading && (
        <AnnouncementDetails
          announcement={selectedAnnouncement}
          onClose={() => setSelectedAnnouncement(null)}
        />
      )}
    </div>
  );
}

export default LeadershipAnnouncements;
