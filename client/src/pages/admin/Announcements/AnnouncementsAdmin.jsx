
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  FaBullhorn,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaArchive,
  FaPaperPlane,
  FaSyncAlt,
  FaTimes,
  FaCalendarAlt,
  FaThumbtack,
  FaExclamationCircle,
  FaFileAlt,
  FaFilter,
} from "react-icons/fa";

import {
  getAdminAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  publishAnnouncement,
  archiveAnnouncement,
  deleteAnnouncement,
} from "../../../services/announcement.service";

import {
  COAST_COUNTIES,
  getConstituencies,
  getWards,
} from "../../../data/geography";

import "./AnnouncementsAdmin.css";

/* ==========================================================
   CONSTANTS
========================================================== */

const CATEGORIES = [
  { value: "meeting", label: "Meeting" },
  { value: "decision", label: "Decision" },
  { value: "activity", label: "Activity" },
  { value: "minutes", label: "Minutes" },
  { value: "document", label: "Document" },
  { value: "general", label: "General update" },
];

const PRIORITIES = [
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const STATUSES = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

const LEADERSHIP_LEVELS = [
  {
    value: "regional_cabinet",
    label: "Regional Cabinet",
  },
  {
    value: "regional_youth_assembly",
    label: "Regional Youth Assembly",
  },
  {
    value: "council_of_governors",
    label: "Council of Governors",
  },
  {
    value: "county_cabinet",
    label: "County Cabinets",
  },
  {
    value: "county_youth_assembly",
    label: "County Youth Assemblies",
  },
];

const EMPTY_FORM = {
  title: "",
  summary: "",
  content: "",
  category: "general",
  priority: "normal",
  expiresAt: "",

  allLeaders: true,

  leadershipLevels: [],
  counties: [],
  constituencies: [],
  wards: [],

  isPinned: false,
};

/* ==========================================================
   HELPERS
========================================================== */

const unwrapResponse = (response) => {
  return response?.data ?? response;
};

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const toDateInputValue = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getStatusLabel = (status) => {
  const labels = {
    draft: "Draft",
    published: "Published",
    archived: "Archived",
  };

  return labels[status] || status || "Unknown";
};

const getCategoryLabel = (category) => {
  return (
    CATEGORIES.find((item) => item.value === category)?.label ||
    category ||
    "General update"
  );
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

/* ==========================================================
   MAIN COMPONENT
========================================================== */

export default function AnnouncementsAdmin() {
  const [announcements, setAnnouncements] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 100,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const [showEditor, setShowEditor] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [targetCounty, setTargetCounty] = useState("");
  const [targetConstituency, setTargetConstituency] = useState("");
  const [targetWard, setTargetWard] = useState("");

  /* --------------------------------------------------------
     LOAD ANNOUNCEMENTS
  -------------------------------------------------------- */

  const loadAnnouncements = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await getAdminAnnouncements({
          page: 1,
          limit: 100,
          status: statusFilter === "all" ? undefined : statusFilter,
          category:
            categoryFilter === "all" ? undefined : categoryFilter,
          search: search.trim() || undefined,
        });

        const result = unwrapResponse(response);
        const data = result?.data ?? result;

        setAnnouncements(
          Array.isArray(data?.announcements)
            ? data.announcements
            : []
        );

        setPagination(
          data?.pagination || {
            page: 1,
            limit: 100,
            total: 0,
            totalPages: 1,
          }
        );
      } catch (err) {
        setError(getErrorMessage(err));
        setAnnouncements([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter, categoryFilter, search]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadAnnouncements();
    }, 250);

    return () => clearTimeout(timeout);
  }, [loadAnnouncements]);

  /* --------------------------------------------------------
     SUMMARY COUNTS
  -------------------------------------------------------- */

  const summary = useMemo(() => {
    return announcements.reduce(
      (counts, announcement) => {
        counts.total += 1;

        if (announcement.status === "published") {
          counts.published += 1;
        } else if (announcement.status === "draft") {
          counts.drafts += 1;
        } else if (announcement.status === "archived") {
          counts.archived += 1;
        }

        return counts;
      },
      {
        total: 0,
        published: 0,
        drafts: 0,
        archived: 0,
      }
    );
  }, [announcements]);

  /* --------------------------------------------------------
     EDITOR
  -------------------------------------------------------- */

  const resetTargetSelectors = () => {
    setTargetCounty("");
    setTargetConstituency("");
    setTargetWard("");
  };

  const openCreateEditor = () => {
    setEditingAnnouncement(null);
    setForm({ ...EMPTY_FORM });

    resetTargetSelectors();

    setShowEditor(true);
  };

  const openEditEditor = (announcement) => {
    const audience = announcement.audience || {};

    setEditingAnnouncement(announcement);

    setForm({
      title: announcement.title || "",
      summary: announcement.summary || "",
      content: announcement.content || "",
      category: announcement.category || "general",
      priority: announcement.priority || "normal",
      expiresAt: toDateInputValue(announcement.expiresAt),

      allLeaders: audience.allLeaders !== false,

      leadershipLevels: audience.leadershipLevels || [],
      counties: audience.counties || [],
      constituencies: audience.constituencies || [],
      wards: audience.wards || [],

      isPinned: Boolean(announcement.isPinned),
    });

    resetTargetSelectors();

    setShowEditor(true);
  };

  const closeEditor = () => {
    if (saving) return;

    setShowEditor(false);
    setEditingAnnouncement(null);
    setForm({ ...EMPTY_FORM });

    resetTargetSelectors();
  };

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  /* --------------------------------------------------------
     AUDIENCE TARGETING
  -------------------------------------------------------- */

  const toggleAudienceValue = (field, value) => {
    setForm((current) => {
      const values = current[field] || [];
      const exists = values.includes(value);

      return {
        ...current,
        [field]: exists
          ? values.filter((item) => item !== value)
          : [...values, value],
      };
    });
  };

  const addConstituencyTarget = () => {
    if (!targetCounty || !targetConstituency) {
      return;
    }

    setForm((current) => {
      const exists = current.constituencies.some(
        (item) =>
          item.county === targetCounty &&
          item.constituency === targetConstituency
      );

      if (exists) return current;

      return {
        ...current,
        constituencies: [
          ...current.constituencies,
          {
            county: targetCounty,
            constituency: targetConstituency,
          },
        ],
      };
    });

    setTargetConstituency("");
    setTargetWard("");
  };

  const addWardTarget = () => {
    if (!targetCounty || !targetConstituency || !targetWard) {
      return;
    }

    setForm((current) => {
      const exists = current.wards.some(
        (item) =>
          item.county === targetCounty &&
          item.constituency === targetConstituency &&
          item.ward === targetWard
      );

      if (exists) return current;

      return {
        ...current,
        wards: [
          ...current.wards,
          {
            county: targetCounty,
            constituency: targetConstituency,
            ward: targetWard,
          },
        ],
      };
    });

    setTargetWard("");
  };

  const removeConstituencyTarget = (county, constituency) => {
    setForm((current) => ({
      ...current,

      constituencies: current.constituencies.filter(
        (item) =>
          !(
            item.county === county &&
            item.constituency === constituency
          )
      ),
    }));
  };

  const removeWardTarget = (county, constituency, ward) => {
    setForm((current) => ({
      ...current,

      wards: current.wards.filter(
        (item) =>
          !(
            item.county === county &&
            item.constituency === constituency &&
            item.ward === ward
          )
      ),
    }));
  };

  const hasAudienceTarget =
    form.allLeaders ||
    form.leadershipLevels.length > 0 ||
    form.counties.length > 0 ||
    form.constituencies.length > 0 ||
    form.wards.length > 0;

  /* --------------------------------------------------------
     SAVE ANNOUNCEMENT
  -------------------------------------------------------- */

  const handleSave = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      window.alert("Please enter an announcement title.");
      return;
    }

    if (!form.content.trim()) {
      window.alert("Please enter the announcement content.");
      return;
    }

    if (!hasAudienceTarget) {
      window.alert(
        "Please select at least one audience target or enable all leaders."
      );

      return;
    }

    const payload = {
      title: form.title.trim(),
      summary: form.summary.trim(),
      content: form.content.trim(),
      category: form.category,
      priority: form.priority,

      expiresAt: form.expiresAt
        ? new Date(`${form.expiresAt}T23:59:59`).toISOString()
        : null,

      audience: {
        allLeaders: form.allLeaders,

        leadershipLevels: form.allLeaders
          ? []
          : form.leadershipLevels,

        counties: form.allLeaders
          ? []
          : form.counties,

        constituencies: form.allLeaders
          ? []
          : form.constituencies,

        wards: form.allLeaders
          ? []
          : form.wards,
      },

      isPinned: form.isPinned,
    };

    try {
      setSaving(true);

      if (editingAnnouncement?._id) {
        await updateAnnouncement(editingAnnouncement._id, payload);
      } else {
        await createAnnouncement(payload);
      }

      setShowEditor(false);
      setEditingAnnouncement(null);
      setForm({ ...EMPTY_FORM });

      resetTargetSelectors();

      await loadAnnouncements({ silent: true });

      window.alert(
        editingAnnouncement
          ? "Announcement updated successfully."
          : "Announcement saved as a draft."
      );
    } catch (err) {
      window.alert(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* --------------------------------------------------------
     ANNOUNCEMENT ACTIONS
  -------------------------------------------------------- */

  const runAction = async (announcement, action) => {
    const announcementId = announcement?._id;

    if (!announcementId) return;

    const actionLabels = {
      publish: "publish this announcement",
      archive: "archive this announcement",
      delete: "delete this announcement",
    };

    if (
      !window.confirm(
        `Are you sure you want to ${actionLabels[action]}?`
      )
    ) {
      return;
    }

    try {
      setActionLoading(`${action}-${announcementId}`);

      if (action === "publish") {
        await publishAnnouncement(announcementId);
      } else if (action === "archive") {
        await archiveAnnouncement(announcementId);
      } else if (action === "delete") {
        await deleteAnnouncement(announcementId);
      }

      await loadAnnouncements({ silent: true });
    } catch (err) {
      window.alert(getErrorMessage(err));
    } finally {
      setActionLoading("");
    }
  };

  /* --------------------------------------------------------
     RENDER
  -------------------------------------------------------- */

  return (
    <div className="announcements-admin">

      {/* PAGE HEADER */}

      <div className="announcements-page-header">
        <div className="announcements-heading">
          <div className="announcements-heading-icon">
            <FaBullhorn />
          </div>

          <div>
            <span className="announcements-eyebrow">
              LEADERSHIP WORKSPACE
            </span>

            <h1>Announcements</h1>

            <p>
              Create and manage official communications for JVP
              leadership.
            </p>
          </div>
        </div>

        <div className="announcements-header-actions">
          <button
            type="button"
            className="announcements-refresh-btn"
            onClick={() => loadAnnouncements({ silent: true })}
            disabled={refreshing || loading}
          >
            <FaSyncAlt className={refreshing ? "is-spinning" : ""} />
            Refresh
          </button>

          <button
            type="button"
            className="announcements-create-btn"
            onClick={openCreateEditor}
          >
            <FaPlus />
            New announcement
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}

      <div className="announcements-summary-grid">
        <div className="announcement-summary-card">
          <div className="announcement-summary-icon total">
            <FaFileAlt />
          </div>

          <div>
            <span>Total listed</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="announcement-summary-card">
          <div className="announcement-summary-icon published">
            <FaPaperPlane />
          </div>

          <div>
            <span>Published</span>
            <strong>{summary.published}</strong>
          </div>
        </div>

        <div className="announcement-summary-card">
          <div className="announcement-summary-icon draft">
            <FaEdit />
          </div>

          <div>
            <span>Drafts</span>
            <strong>{summary.drafts}</strong>
          </div>
        </div>

        <div className="announcement-summary-card">
          <div className="announcement-summary-icon archived">
            <FaArchive />
          </div>

          <div>
            <span>Archived</span>
            <strong>{summary.archived}</strong>
          </div>
        </div>
      </div>

      {/* LIST SECTION */}

      <section className="announcements-list-panel">
        <div className="announcements-list-heading">
          <div>
            <h2>All announcements</h2>

            <p>
              Review, update and control leadership communications.
            </p>
          </div>

          <span className="announcements-total-label">
            {pagination.total || announcements.length} records
          </span>
        </div>

        {/* FILTERS */}

        <div className="announcements-toolbar">
          <div className="announcements-search">
            <FaSearch />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search announcements..."
              aria-label="Search announcements"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <FaTimes />
              </button>
            )}
          </div>

          <div className="announcements-filter">
            <FaFilter />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filter by status"
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <div className="announcements-filter">
            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>

              {CATEGORIES.map((category) => (
                <option
                  key={category.value}
                  value={category.value}
                >
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="announcements-error">
            <FaExclamationCircle />

            <span>{error}</span>

            <button
              type="button"
              onClick={() => loadAnnouncements()}
            >
              Try again
            </button>
          </div>
        )}

        {/* LOADING */}

        {loading ? (
          <div className="announcements-loading">
            <span className="announcements-spinner" />
            <p>Loading announcements...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="announcements-empty">
            <div className="announcements-empty-icon">
              <FaBullhorn />
            </div>

            <h3>No announcements found</h3>

            <p>
              {search ||
              statusFilter !== "all" ||
              categoryFilter !== "all"
                ? "Try changing your search or filters."
                : "Create your first leadership announcement to get started."}
            </p>

            {!search &&
              statusFilter === "all" &&
              categoryFilter === "all" && (
                <button
                  type="button"
                  className="announcements-create-btn"
                  onClick={openCreateEditor}
                >
                  <FaPlus />
                  Create announcement
                </button>
              )}
          </div>
        ) : (
          <div className="announcements-table-wrap">
            <table className="announcements-table">
              <thead>
                <tr>
                  <th>Announcement</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Expiry</th>
                  <th className="actions-column">Actions</th>
                </tr>
              </thead>

              <tbody>
                {announcements.map((announcement) => {
                  const id = announcement._id;

                  return (
                    <tr key={id}>
                      <td>
                        <div className="announcement-title-cell">
                          <div className="announcement-row-icon">
                            <FaBullhorn />
                          </div>

                          <div className="announcement-row-content">
                            <strong>
                              {announcement.title ||
                                "Untitled announcement"}
                            </strong>

                            <span>
                              {announcement.summary ||
                                "No summary provided"}
                            </span>

                            {announcement.isPinned && (
                              <small className="announcement-pinned">
                                <FaThumbtack />
                                Pinned
                              </small>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="announcement-category">
                          {getCategoryLabel(announcement.category)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`announcement-priority priority-${announcement.priority || "normal"}`}
                        >
                          {announcement.priority || "normal"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`announcement-status status-${announcement.status || "draft"}`}
                        >
                          {getStatusLabel(announcement.status)}
                        </span>
                      </td>

                      <td>
                        <span className="announcement-date">
                          {formatDate(announcement.createdAt)}
                        </span>
                      </td>

                      <td>
                        <span className="announcement-date">
                          {formatDate(announcement.expiresAt)}
                        </span>
                      </td>

                      <td>
                        <div className="announcement-row-actions">
                          <button
                            type="button"
                            className="announcement-action-btn edit"
                            title="Edit announcement"
                            aria-label="Edit announcement"
                            onClick={() =>
                              openEditEditor(announcement)
                            }
                          >
                            <FaEdit />
                          </button>

                          {announcement.status === "draft" && (
                            <button
                              type="button"
                              className="announcement-action-btn publish"
                              title="Publish announcement"
                              aria-label="Publish announcement"
                              disabled={
                                actionLoading === `publish-${id}`
                              }
                              onClick={() =>
                                runAction(announcement, "publish")
                              }
                            >
                              <FaPaperPlane />
                            </button>
                          )}

                          {announcement.status === "published" && (
                            <button
                              type="button"
                              className="announcement-action-btn archive"
                              title="Archive announcement"
                              aria-label="Archive announcement"
                              disabled={
                                actionLoading === `archive-${id}`
                              }
                              onClick={() =>
                                runAction(announcement, "archive")
                              }
                            >
                              <FaArchive />
                            </button>
                          )}

                          <button
                            type="button"
                            className="announcement-action-btn delete"
                            title="Delete announcement"
                            aria-label="Delete announcement"
                            disabled={
                              actionLoading === `delete-${id}`
                            }
                            onClick={() =>
                              runAction(announcement, "delete")
                            }
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && announcements.length > 0 && (
          <div className="announcements-list-footer">
            Showing {announcements.length} of{" "}
            {pagination.total || announcements.length} announcements
          </div>
        )}
      </section>

      {/* CREATE / EDIT MODAL */}

      {showEditor && (
        <div
          className="announcement-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor();
            }
          }}
        >
          <section
            className="announcement-editor-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="announcement-editor-title"
          >
            {/* EDITOR HEADER */}

            <div className="announcement-editor-header">
              <div>
                <span className="announcements-eyebrow">
                  LEADERSHIP COMMUNICATION
                </span>

                <h2 id="announcement-editor-title">
                  {editingAnnouncement
                    ? "Edit announcement"
                    : "Create announcement"}
                </h2>

                <p>
                  Prepare an official update for JVP leaders.
                </p>
              </div>

              <button
                type="button"
                className="announcement-modal-close"
                onClick={closeEditor}
                disabled={saving}
                aria-label="Close editor"
              >
                <FaTimes />
              </button>
            </div>

            <form
              className="announcement-editor-form"
              onSubmit={handleSave}
            >
              {/* TITLE */}

              <div className="announcement-form-group">
                <label htmlFor="announcement-title">
                  Announcement title <span>*</span>
                </label>

                <input
                  id="announcement-title"
                  type="text"
                  maxLength={200}
                  value={form.title}
                  onChange={(event) =>
                    updateForm("title", event.target.value)
                  }
                  placeholder="Enter a clear announcement title"
                  required
                />
              </div>

              {/* SUMMARY */}

              <div className="announcement-form-group">
                <label htmlFor="announcement-summary">
                  Summary
                </label>

                <textarea
                  id="announcement-summary"
                  rows={2}
                  maxLength={500}
                  value={form.summary}
                  onChange={(event) =>
                    updateForm("summary", event.target.value)
                  }
                  placeholder="A short summary for the announcement..."
                />

                <small>
                  {form.summary.length}/500 characters
                </small>
              </div>

              {/* CATEGORY AND PRIORITY */}

              <div className="announcement-form-grid">
                <div className="announcement-form-group">
                  <label htmlFor="announcement-category">
                    Category
                  </label>

                  <select
                    id="announcement-category"
                    value={form.category}
                    onChange={(event) =>
                      updateForm("category", event.target.value)
                    }
                  >
                    {CATEGORIES.map((category) => (
                      <option
                        key={category.value}
                        value={category.value}
                      >
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="announcement-form-group">
                  <label htmlFor="announcement-priority">
                    Priority
                  </label>

                  <select
                    id="announcement-priority"
                    value={form.priority}
                    onChange={(event) =>
                      updateForm("priority", event.target.value)
                    }
                  >
                    {PRIORITIES.map((priority) => (
                      <option
                        key={priority.value}
                        value={priority.value}
                      >
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* CONTENT */}

              <div className="announcement-form-group">
                <label htmlFor="announcement-content">
                  Announcement content <span>*</span>
                </label>

                <textarea
                  id="announcement-content"
                  className="announcement-content-input"
                  rows={9}
                  value={form.content}
                  onChange={(event) =>
                    updateForm("content", event.target.value)
                  }
                  placeholder="Write the full announcement here..."
                  required
                />
              </div>

              {/* EXPIRY AND DISPLAY OPTIONS */}

              <div className="announcement-form-grid">
                <div className="announcement-form-group">
                  <label htmlFor="announcement-expiry">
                    <FaCalendarAlt />
                    Expiry date
                  </label>

                  <input
                    id="announcement-expiry"
                    type="date"
                    value={form.expiresAt}
                    onChange={(event) =>
                      updateForm("expiresAt", event.target.value)
                    }
                  />

                  <small>
                    Leave blank if the announcement has no expiry date.
                  </small>
                </div>

                <div className="announcement-form-options">
                  <label className="announcement-checkbox">
                    <input
                      type="checkbox"
                      checked={form.isPinned}
                      onChange={(event) =>
                        updateForm("isPinned", event.target.checked)
                      }
                    />

                    <span>
                      <FaThumbtack />
                      Pin this announcement
                    </span>
                  </label>

                  <label className="announcement-checkbox">
                    <input
                      type="checkbox"
                      checked={form.allLeaders}
                      onChange={(event) => {
                        const checked = event.target.checked;

                        updateForm("allLeaders", checked);
                      }}
                    />

                    <span>
                      Make available to all leaders
                    </span>
                  </label>
                </div>
              </div>

              {/* TARGETED AUDIENCE */}

              {!form.allLeaders && (
                <section className="announcement-audience-section">
                  <div className="announcement-audience-heading">
                    <h3>Targeted audience</h3>

                    <p>
                      Select the leadership groups and geographical
                      areas that should receive this announcement.
                    </p>
                  </div>

                  {/* LEADERSHIP LEVELS */}

                  <div className="announcement-form-group">
                    <label>Leadership levels</label>

                    <div className="announcement-audience-options">
                      {LEADERSHIP_LEVELS.map((level) => (
                        <label
                          className="announcement-checkbox"
                          key={level.value}
                        >
                          <input
                            type="checkbox"
                            checked={form.leadershipLevels.includes(
                              level.value
                            )}
                            onChange={() =>
                              toggleAudienceValue(
                                "leadershipLevels",
                                level.value
                              )
                            }
                          />

                          <span>{level.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* COUNTY TARGETING */}

                  <div className="announcement-form-group">
                    <label>Counties</label>

                    <div className="announcement-audience-options">
                      {COAST_COUNTIES.map((county) => (
                        <label
                          className="announcement-checkbox"
                          key={county}
                        >
                          <input
                            type="checkbox"
                            checked={form.counties.includes(county)}
                            onChange={() =>
                              toggleAudienceValue("counties", county)
                            }
                          />

                          <span>{county}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* GEOGRAPHICAL TARGET SELECTOR */}

                  <div className="announcement-form-group">
                    <label>Geographical targeting</label>

                    <div className="announcement-form-grid">
                      <select
                        value={targetCounty}
                        onChange={(event) => {
                          setTargetCounty(event.target.value);
                          setTargetConstituency("");
                          setTargetWard("");
                        }}
                        aria-label="Select target county"
                      >
                        <option value="">Select county</option>

                        {COAST_COUNTIES.map((county) => (
                          <option key={county} value={county}>
                            {county}
                          </option>
                        ))}
                      </select>

                      <select
                        value={targetConstituency}
                        onChange={(event) => {
                          setTargetConstituency(event.target.value);
                          setTargetWard("");
                        }}
                        disabled={!targetCounty}
                        aria-label="Select target constituency"
                      >
                        <option value="">
                          Select constituency
                        </option>

                        {getConstituencies(targetCounty).map(
                          (constituency) => (
                            <option
                              key={constituency}
                              value={constituency}
                            >
                              {constituency}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <select
                      value={targetWard}
                      onChange={(event) =>
                        setTargetWard(event.target.value)
                      }
                      disabled={
                        !targetCounty || !targetConstituency
                      }
                      aria-label="Select target ward"
                    >
                      <option value="">Select ward</option>

                      {getWards(
                        targetCounty,
                        targetConstituency
                      ).map((ward) => (
                        <option key={ward} value={ward}>
                          {ward}
                        </option>
                      ))}
                    </select>

                    <div className="announcement-audience-actions">
                      <button
                        type="button"
                        className="announcements-refresh-btn"
                        onClick={addConstituencyTarget}
                        disabled={
                          !targetCounty || !targetConstituency
                        }
                      >
                        <FaPlus />
                        Add constituency
                      </button>

                      <button
                        type="button"
                        className="announcements-refresh-btn"
                        onClick={addWardTarget}
                        disabled={
                          !targetCounty ||
                          !targetConstituency ||
                          !targetWard
                        }
                      >
                        <FaPlus />
                        Add ward
                      </button>
                    </div>
                  </div>

                  {/* SELECTED CONSTITUENCIES */}

                  {form.constituencies.length > 0 && (
                    <div className="announcement-form-group">
                      <label>Selected constituencies</label>

                      <div className="announcement-audience-selected">
                        {form.constituencies.map((item) => (
                          <div
                            className="announcement-audience-chip"
                            key={`${item.county}-${item.constituency}`}
                          >
                            <span>
                              {item.constituency}, {item.county}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                removeConstituencyTarget(
                                  item.county,
                                  item.constituency
                                )
                              }
                              aria-label={`Remove ${item.constituency}`}
                            >
                              <FaTimes />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SELECTED WARDS */}

                  {form.wards.length > 0 && (
                    <div className="announcement-form-group">
                      <label>Selected wards</label>

                      <div className="announcement-audience-selected">
                        {form.wards.map((item) => (
                          <div
                            className="announcement-audience-chip"
                            key={`${item.county}-${item.constituency}-${item.ward}`}
                          >
                            <span>
                              {item.ward}, {item.constituency},{" "}
                              {item.county}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                removeWardTarget(
                                  item.county,
                                  item.constituency,
                                  item.ward
                                )
                              }
                              aria-label={`Remove ${item.ward}`}
                            >
                              <FaTimes />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* AUDIENCE MATCHING NOTICE */}

                  <div className="announcement-audience-notice">
                    <strong>Audience matching:</strong>{" "}
                    A leader will receive this announcement if they
                    match at least one of the selected leadership
                    levels, counties, constituencies or wards.
                  </div>
                </section>
              )}

              {/* EDITOR FOOTER */}

              <div className="announcement-editor-footer">
                <button
                  type="button"
                  className="announcement-cancel-btn"
                  onClick={closeEditor}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="announcements-create-btn"
                  disabled={saving || !hasAudienceTarget}
                >
                  {saving ? (
                    <>
                      <span className="announcement-button-spinner" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <FaFileAlt />
                      {editingAnnouncement
                        ? "Save changes"
                        : "Save as draft"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
