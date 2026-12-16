
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Plus,
  RefreshCw,
  Search,
  CalendarDays,
  Layers3,
  Users,
  Vote,
  ArrowUpRight,
  Pencil,
  X,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  AlertCircle,
} from "lucide-react";

import {
  getAdminAwards,
  createAward,
  updateAwardStatus,
} from "../../../services/awardService";

import "./AwardsAdmin.css";

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? response ?? null;

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "Not configured";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not configured";

  return date.toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getAwardStats = (award) => {
  const categories = award?.categories || [];

  const activeCategories = categories.filter(
    (category) => category.status === "active"
  );

  const contestants = categories.reduce(
    (total, category) =>
      total + (category.contestants?.length || 0),
    0
  );

  const activeContestants = categories.reduce(
    (total, category) =>
      total +
      (category.contestants || []).filter(
        (contestant) => contestant.status === "active"
      ).length,
    0
  );

  return {
    categories: categories.length,
    activeCategories: activeCategories.length,
    contestants,
    activeContestants,
  };
};

const statusMeta = {
  draft: {
    label: "Draft",
    className: "draft",
    icon: Clock3,
  },
  published: {
    label: "Published",
    className: "published",
    icon: CheckCircle2,
  },
  closed: {
    label: "Closed",
    className: "closed",
    icon: LockKeyhole,
  },
};

function AwardsAdmin() {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    year: new Date().getFullYear(),
    title: "",
    description: "",
  });

  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const loadAwards = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await getAdminAwards();
      const data = getResponseData(response);

      setAwards(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAwards();
  }, [loadAwards]);

  const filteredAwards = useMemo(() => {
    const query = search.trim().toLowerCase();

    return awards.filter((award) => {
      const matchesSearch =
        !query ||
        String(award.title || "").toLowerCase().includes(query) ||
        String(award.year || "").includes(query) ||
        String(award.description || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || award.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [awards, search, statusFilter]);

  const summary = useMemo(
    () => ({
      total: awards.length,
      draft: awards.filter((award) => award.status === "draft").length,
      published: awards.filter((award) => award.status === "published").length,
      closed: awards.filter((award) => award.status === "closed").length,
    }),
    [awards]
  );

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleCreateAward = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccess("");

    const year = Number(form.year);

    if (!Number.isInteger(year) || year < 2020 || year > 2100) {
      setFormError("Enter a valid awards year.");
      return;
    }

    setCreating(true);

    try {
      await createAward({
        year,
        title: form.title.trim(),
        description: form.description.trim(),
      });

      setForm({
        year: new Date().getFullYear(),
        title: "",
        description: "",
      });

      setShowCreateForm(false);
      setSuccess("Awards event created successfully.");

      await loadAwards(true);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (award) => {
    let nextStatus = "";

    if (award.status === "draft") {
      const stats = getAwardStats(award);

      if (stats.activeCategories === 0 || stats.activeContestants === 0) {
        setError(
          "This event needs at least one active category and one active contestant before it can be published."
        );
        return;
      }

      nextStatus = "published";
    } else if (award.status === "published") {
      const confirmed = window.confirm(
        `Close "${award.title}"? This will disable voting and the event cannot be reopened.`
      );

      if (!confirmed) return;

      nextStatus = "closed";
    } else {
      return;
    }

    setError("");
    setSuccess("");
    setUpdatingStatusId(award._id);

    try {
      await updateAwardStatus(award._id, nextStatus);

      setSuccess(
        nextStatus === "published"
          ? "Awards event published successfully."
          : "Awards event closed successfully."
      );

      await loadAwards(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const closeCreateForm = () => {
    if (creating) return;

    setShowCreateForm(false);
    setFormError("");
  };

  return (
    <div className="awards-admin-page">
      <div className="awards-admin-header">
        <div className="awards-admin-heading">
          <div className="awards-admin-heading-icon">
            <Award size={25} />
          </div>

          <div>
            <span className="awards-admin-eyebrow">
              JVP CONNECT / SECRETARIAT
            </span>
            <h1>Awards Management</h1>
            <p>
              Create awards events, manage categories and contestants,
              configure voting, and publish results.
            </p>
          </div>
        </div>

        <div className="awards-admin-header-actions">
          <button
            type="button"
            className="awards-admin-button secondary"
            onClick={() => loadAwards(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "awards-spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className="awards-admin-button primary"
            onClick={() => {
              setShowCreateForm(true);
              setFormError("");
              setSuccess("");
            }}
          >
            <Plus size={17} />
            Create Awards Event
          </button>
        </div>
      </div>

      {error && (
        <div className="awards-admin-alert error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="awards-admin-alert success" role="status">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setSuccess("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      <section className="awards-admin-summary">
        <div className="awards-summary-card">
          <div className="awards-summary-icon total">
            <Award size={20} />
          </div>
          <div>
            <span>Total Events</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="awards-summary-card">
          <div className="awards-summary-icon draft">
            <Clock3 size={20} />
          </div>
          <div>
            <span>Draft Events</span>
            <strong>{summary.draft}</strong>
          </div>
        </div>

        <div className="awards-summary-card">
          <div className="awards-summary-icon published">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Published</span>
            <strong>{summary.published}</strong>
          </div>
        </div>

        <div className="awards-summary-card">
          <div className="awards-summary-icon closed">
            <LockKeyhole size={20} />
          </div>
          <div>
            <span>Closed Events</span>
            <strong>{summary.closed}</strong>
          </div>
        </div>
      </section>

      {showCreateForm && (
        <div className="awards-create-panel">
          <div className="awards-create-panel-header">
            <div>
              <span className="awards-admin-eyebrow">NEW EVENT</span>
              <h2>Create an Awards Event</h2>
              <p>
                The event will be saved as a draft. You can add categories
                and contestants before publishing it.
              </p>
            </div>

            <button
              type="button"
              className="awards-icon-button"
              onClick={closeCreateForm}
              disabled={creating}
              aria-label="Close form"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleCreateAward}>
            <div className="awards-form-grid">
              <label className="awards-form-field">
                <span>Awards Year *</span>
                <input
                  type="number"
                  name="year"
                  min="2020"
                  max="2100"
                  value={form.year}
                  onChange={handleFormChange}
                  required
                />
              </label>

              <label className="awards-form-field full">
                <span>Event Title</span>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder={`JVP Awards and Recognition ${form.year}`}
                  maxLength={160}
                />
                <small>
                  Leave blank to use the default title for the selected year.
                </small>
              </label>

              <label className="awards-form-field full">
                <span>Description</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Briefly describe this awards event..."
                  maxLength={2000}
                />
              </label>
            </div>

            {formError && (
              <div className="awards-form-error">
                <AlertCircle size={16} />
                {formError}
              </div>
            )}

            <div className="awards-form-actions">
              <button
                type="button"
                className="awards-admin-button secondary"
                onClick={closeCreateForm}
                disabled={creating}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="awards-admin-button primary"
                disabled={creating}
              >
                {creating ? "Creating..." : "Create Draft Event"}
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="awards-events-section">
        <div className="awards-events-toolbar">
          <div>
            <h2>Awards Events</h2>
            <p>Manage all JVP awards and recognition events.</p>
          </div>

          <div className="awards-events-filters">
            <div className="awards-search-box">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search awards..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter awards by status"
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="awards-admin-state">
            <RefreshCw size={24} className="awards-spinning" />
            <p>Loading awards events...</p>
          </div>
        ) : filteredAwards.length === 0 ? (
          <div className="awards-admin-empty">
            <div className="awards-empty-icon">
              <Award size={30} />
            </div>
            <h3>
              {awards.length === 0
                ? "No awards events yet"
                : "No matching awards events"}
            </h3>
            <p>
              {awards.length === 0
                ? "Create your first awards event to begin adding categories and contestants."
                : "Try changing your search or status filter."}
            </p>

            {awards.length === 0 && (
              <button
                type="button"
                className="awards-admin-button primary"
                onClick={() => setShowCreateForm(true)}
              >
                <Plus size={17} />
                Create First Event
              </button>
            )}
          </div>
        ) : (
          <div className="awards-events-grid">
            {filteredAwards.map((award) => {
              const stats = getAwardStats(award);
              const meta = statusMeta[award.status] || statusMeta.draft;
              const StatusIcon = meta.icon;
              const isUpdating = updatingStatusId === award._id;

              return (
                <article className="awards-event-card" key={award._id}>
                  <div className="awards-event-card-top">
                    <div className="awards-event-year-icon">
                      <Award size={23} />
                    </div>

                    <span className={`awards-event-status ${meta.className}`}>
                      <StatusIcon size={14} />
                      {meta.label}
                    </span>
                  </div>

                  <div className="awards-event-card-content">
                    <span className="awards-event-year">
                      {award.year} AWARDS
                    </span>

                    <h3>{award.title}</h3>

                    <p className="awards-event-description">
                      {award.description || "No event description has been added."}
                    </p>

                    <div className="awards-event-stats">
                      <div>
                        <Layers3 size={16} />
                        <span>
                          <strong>{stats.categories}</strong>
                          Categories
                        </span>
                      </div>

                      <div>
                        <Users size={16} />
                        <span>
                          <strong>{stats.activeContestants}</strong>
                          Active contestants
                        </span>
                      </div>

                      <div>
                        <Vote size={16} />
                        <span>
                          <strong>
                            {award.voting?.enabled ? "Enabled" : "Disabled"}
                          </strong>
                          Voting
                        </span>
                      </div>
                    </div>

                    {award.voting?.enabled && (
                      <div className="awards-voting-window">
                        <CalendarDays size={15} />
                        <span>
                          {formatDate(award.voting.opensAt)}
                          {" — "}
                          {formatDate(award.voting.closesAt)}
                        </span>
                      </div>
                    )}

                    {award.voting?.resultsPublished && (
                      <div className="awards-results-indicator">
                        <CheckCircle2 size={15} />
                        Results published
                      </div>
                    )}
                  </div>

                  <div className="awards-event-card-footer">
                    <Link
                      to={`/admin/awards/${award._id}`}
                      className="awards-manage-link"
                    >
                      Manage Event
                      <ArrowUpRight size={16} />
                    </Link>

                    {award.status !== "closed" && (
                      <button
                        type="button"
                        className={`awards-event-status-action ${
                          award.status === "published" ? "close" : "publish"
                        }`}
                        onClick={() => handleStatusChange(award)}
                        disabled={isUpdating}
                      >
                        {isUpdating
                          ? "Updating..."
                          : award.status === "draft"
                            ? "Publish"
                            : "Close Event"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default AwardsAdmin;
