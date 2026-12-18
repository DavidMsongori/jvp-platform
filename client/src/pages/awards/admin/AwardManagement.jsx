
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock,
  Edit3,
  FileText,
  LoaderCircle,
  Plus,
  Save,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from "lucide-react";

import {
  getAdminAwardById,
  updateAward,
  updateAwardStatus,
} from "../../../services/awardService";

import "./AwardManagement.css";

/* =========================================================
   HELPERS
========================================================= */

const unwrapResponse = (response) => {
  return (
    response?.data?.data ??
    response?.data?.award ??
    response?.data ??
    response?.award ??
    response
  );
};

const getErrorMessage = (error, fallback) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
};

const formatDate = (value) => {
  if (!value) return "Not configured";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not configured";
  }

  return date.toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getStatusClass = (status) => {
  switch (status) {
    case "published":
    case "active":
      return "success";

    case "closed":
    case "inactive":
      return "neutral";

    case "draft":
      return "warning";

    default:
      return "neutral";
  }
};

const getVotingStatus = (voting = {}) => {
  if (!voting.enabled) return "Disabled";

  if (!voting.opensAt || !voting.closesAt) {
    return "Schedule incomplete";
  }

  const now = new Date();
  const opensAt = new Date(voting.opensAt);
  const closesAt = new Date(voting.closesAt);

  if (now < opensAt) return "Scheduled";
  if (now >= closesAt) return "Voting ended";

  return "Open";
};

/* =========================================================
   COMPONENT
========================================================= */

function AwardManagement() {
  const { awardId } = useParams();
  const navigate = useNavigate();

  const [award, setAward] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
  });

  /* -------------------------------------------------------
     LOAD AWARD
  ------------------------------------------------------- */

  const loadAward = useCallback(async () => {
    if (!awardId) {
      setError("Award event ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getAdminAwardById(awardId);
      const data = unwrapResponse(response);

      if (!data || !data._id) {
        throw new Error("Award event could not be found.");
      }

      setAward(data);

      setForm({
        title: data.title || "",
        description: data.description || "",
      });
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load this awards event."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [awardId]);

  useEffect(() => {
    loadAward();
  }, [loadAward]);

  /* -------------------------------------------------------
     FORM HANDLING
  ------------------------------------------------------- */

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveDetails = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Please provide an award event title.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await updateAward({
        awardId,
        title: form.title.trim(),
        description: form.description.trim(),
      });

      setEditing(false);
      setSuccess("Award event details updated successfully.");

      await loadAward();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to update award event details."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    setForm({
      title: award?.title || "",
      description: award?.description || "",
    });

    setEditing(false);
    setError("");
  };

  /* -------------------------------------------------------
     AWARD STATUS
  ------------------------------------------------------- */

  const handleStatusChange = async (nextStatus) => {
    const messages = {
      published:
        "Publish this awards event? It will become publicly visible.",
      closed:
        "Close this awards event? This action cannot be reversed.",
    };

    const confirmed = window.confirm(
      messages[nextStatus] ||
        `Change the event status to ${nextStatus}?`
    );

    if (!confirmed) return;

    try {
      setStatusUpdating(true);
      setError("");
      setSuccess("");

      await updateAwardStatus(awardId, nextStatus);

      setSuccess(
        nextStatus === "published"
          ? "Awards event published successfully."
          : "Awards event closed successfully."
      );

      await loadAward();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to update the awards event status."
        )
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  /* -------------------------------------------------------
     LOADING / ERROR STATES
  ------------------------------------------------------- */

  if (loading) {
    return (
      <div className="award-management-state">
        <LoaderCircle className="spin" size={32} />
        <h3>Loading award event</h3>
        <p>Please wait while we retrieve the event details.</p>
      </div>
    );
  }

  if (!award) {
    return (
      <div className="award-management-state">
        <CircleAlert size={36} />
        <h3>Unable to load award event</h3>
        <p>
          {error ||
            "The requested award event could not be found."}
        </p>

        <button
          type="button"
          className="am-button am-button-primary"
          onClick={() => navigate("/admin/awards")}
        >
          <ArrowLeft size={17} />
          Back to Awards
        </button>
      </div>
    );
  }

  /* -------------------------------------------------------
     DERIVED DATA
  ------------------------------------------------------- */

  const categories = [...(award.categories || [])].sort(
    (a, b) =>
      (a.displayOrder || 0) - (b.displayOrder || 0)
  );

  const totalCategories = categories.length;

  const activeCategories = categories.filter(
    (category) => category.status === "active"
  ).length;

  const totalContestants = categories.reduce(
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

  const isDraft = award.status === "draft";
  const isPublished = award.status === "published";
  const isClosed = award.status === "closed";

  const votingStatus = getVotingStatus(award.voting);

  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  return (
    <div className="award-management">
      {/* HEADER */}
      <div className="am-topbar">
        <Link to="/admin/awards" className="am-back-link">
          <ArrowLeft size={18} />
          <span>All Awards</span>
        </Link>

        <div className="am-topbar-actions">
          {!isClosed && !editing && (
            <button
              type="button"
              className="am-button am-button-outline"
              onClick={() => {
                setError("");
                setSuccess("");
                setEditing(true);
              }}
            >
              <Edit3 size={16} />
              Edit Event
            </button>
          )}
        </div>
      </div>

      {/* FEEDBACK */}
      {error && (
        <div className="am-alert am-alert-error">
          <CircleAlert size={18} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="am-alert am-alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* EVENT HERO */}
      <section className="am-event-hero">
        <div className="am-event-icon">
          <Award size={34} />
        </div>

        <div className="am-event-information">
          <div className="am-event-label">
            JVP AWARDS AND RECOGNITION
          </div>

          <h1>{award.title}</h1>

          <p>
            {award.description ||
              "Manage this awards event, its categories, contestants and voting."}
          </p>

          <div className="am-event-meta">
            <span>
              <CalendarDays size={15} />
              {award.year}
            </span>

            <span>
              <ShieldCheck size={15} />
              Event management
            </span>

            <span>
              <BadgeCheck size={15} />
              {totalCategories} categories
            </span>
          </div>
        </div>

        <div className="am-event-status">
          <span
            className={`am-status ${getStatusClass(award.status)}`}
          >
            {award.status}
          </span>
          <small>Event status</small>
        </div>
      </section>

      {/* EVENT EDIT FORM */}
      {editing && (
        <section className="am-panel am-edit-panel">
          <div className="am-panel-heading">
            <div>
              <h2>Edit Award Event</h2>
              <p>Update the event's basic information.</p>
            </div>

            <button
              type="button"
              className="am-icon-button"
              onClick={cancelEditing}
              aria-label="Close edit form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSaveDetails}>
            <div className="am-form-group">
              <label htmlFor="award-title">Event title</label>
              <input
                id="award-title"
                name="title"
                type="text"
                value={form.title}
                onChange={handleFormChange}
                placeholder="Enter award event title"
                maxLength={150}
                required
              />
            </div>

            <div className="am-form-group">
              <label htmlFor="award-description">
                Event description
              </label>
              <textarea
                id="award-description"
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="Describe this awards event..."
                rows={4}
              />
            </div>

            <div className="am-form-actions">
              <button
                type="button"
                className="am-button am-button-outline"
                onClick={cancelEditing}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="am-button am-button-primary"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle size={17} className="spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* STATISTICS */}
      <section className="am-stats-grid">
        <div className="am-stat-card">
          <div className="am-stat-icon blue">
            <Trophy size={21} />
          </div>
          <div>
            <span>Total Categories</span>
            <strong>{totalCategories}</strong>
            <small>{activeCategories} active</small>
          </div>
        </div>

        <div className="am-stat-card">
          <div className="am-stat-icon yellow">
            <Users size={21} />
          </div>
          <div>
            <span>Total Contestants</span>
            <strong>{totalContestants}</strong>
            <small>{activeContestants} active</small>
          </div>
        </div>

        <div className="am-stat-card">
          <div className="am-stat-icon green">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Voting Status</span>
            <strong className="am-stat-text">
              {votingStatus}
            </strong>
            <small>
              {award.voting?.enabled
                ? "Voting is enabled"
                : "Voting is disabled"}
            </small>
          </div>
        </div>

        <div className="am-stat-card">
          <div className="am-stat-icon purple">
            <FileText size={21} />
          </div>
          <div>
            <span>Results</span>
            <strong className="am-stat-text">
              {award.voting?.resultsPublished
                ? "Published"
                : "Unpublished"}
            </strong>
            <small>Results visibility</small>
          </div>
        </div>
      </section>

      {/* EVENT MANAGEMENT */}
      <div className="am-content-grid">
        {/* CATEGORIES */}
        <section className="am-panel am-categories-panel">
          <div className="am-panel-heading">
            <div>
              <h2>Award Categories</h2>
              <p>
                Categories and contestants registered under this event.
              </p>
            </div>

            {!isClosed && (
              <Link
                to={`/admin/awards/${awardId}/categories/new`}
                className="am-button am-button-primary"
              >
                <Plus size={17} />
                Add Category
              </Link>
            )}
          </div>

          {categories.length === 0 ? (
            <div className="am-empty-state">
              <Trophy size={32} />
              <h3>No categories created</h3>
              <p>
                You can create categories before or after publishing
                this awards event.
              </p>

              {!isClosed && (
                <Link
                  to={`/admin/awards/${awardId}/categories/new`}
                  className="am-button am-button-primary"
                >
                  <Plus size={17} />
                  Add Category
                </Link>
              )}
            </div>
          ) : (
            <div className="am-category-list">
              {categories.map((category, index) => {
                const contestants = category.contestants || [];

                const activeCount = contestants.filter(
                  (contestant) =>
                    contestant.status === "active"
                ).length;

                return (
                  <article
                    className="am-category-card"
                    key={category._id}
                  >
                    <div className="am-category-main">
                      <div className="am-category-icon">
                        {category.icon || "🏆"}
                      </div>

                      <div className="am-category-details">
                        <div className="am-category-title">
                          <h3>{category.name}</h3>

                          <span
                            className={`am-status ${getStatusClass(
                              category.status
                            )}`}
                          >
                            {category.status}
                          </span>
                        </div>

                        <p>
                          {category.description ||
                            "No category description provided."}
                        </p>

                        <div className="am-category-meta">
                          <span>
                            <Users size={14} />
                            {contestants.length} contestants
                          </span>

                          <span>{activeCount} active</span>

                          <span>
                            Order: {category.displayOrder ?? index}
                          </span>
                        </div>

                        {contestants.length === 0 && (
                          <small className="am-category-empty-hint">
                            Contestants have not yet been added.
                          </small>
                        )}
                      </div>
                    </div>

                    <div className="am-category-actions">
                      <Link
                        to={`/admin/awards/${awardId}/categories/${category._id}`}
                        className="am-manage-link"
                      >
                        Manage Category
                        <ChevronRight size={17} />
                      </Link>

                      <Link
                        to={`/admin/awards/${awardId}/categories/${category._id}/contestants`}
                        className="am-manage-link"
                      >
                        <Users size={15} />
                        Manage Contestants
                        <ChevronRight size={17} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT COLUMN */}
        <div className="am-side-column">
          {/* EVENT CONTROLS */}
          <section className="am-panel">
            <div className="am-panel-heading">
              <div>
                <h2>Event Controls</h2>
                <p>Manage the event lifecycle.</p>
              </div>
            </div>

            <div className="am-control-list">
              {isDraft && (
                <div className="am-control-item">
                  <div className="am-control-copy">
                    <strong>Publish Awards Event</strong>
                    <p>
                      Make this awards event publicly available.
                      Categories and contestants can be added later.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="am-button am-button-primary"
                    onClick={() =>
                      handleStatusChange("published")
                    }
                    disabled={statusUpdating}
                  >
                    {statusUpdating ? (
                      <LoaderCircle size={16} className="spin" />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
                    Publish
                  </button>
                </div>
              )}

              {isPublished && (
                <>
                  <div className="am-control-item">
                    <div className="am-control-copy">
                      <strong>Event Published</strong>
                      <p>
                        This awards event is publicly available.
                      </p>
                    </div>

                    <span className="am-status success">
                      Published
                    </span>
                  </div>

                  <div className="am-control-item">
                    <div className="am-control-copy">
                      <strong>Close Awards Event</strong>
                      <p>
                        Permanently close the event and disable voting.
                      </p>
                    </div>

                    <button
                      type="button"
                      className="am-button am-button-danger"
                      onClick={() =>
                        handleStatusChange("closed")
                      }
                      disabled={statusUpdating}
                    >
                      {statusUpdating ? (
                        <LoaderCircle size={16} className="spin" />
                      ) : (
                        <X size={16} />
                      )}
                      Close Event
                    </button>
                  </div>
                </>
              )}

              {isClosed && (
                <div className="am-closed-notice">
                  <ShieldCheck size={23} />
                  <div>
                    <strong>Event Closed</strong>
                    <p>
                      This event is permanently closed. Its details
                      can no longer be modified.
                    </p>
                  </div>
                </div>
              )}

              {isDraft && (
                <p className="am-control-hint">
                  You can publish this awards event before adding
                  categories, contestants or voting dates. You can
                  continue preparing the event after publication.
                  Voting will remain unavailable until its requirements
                  are completed.
                </p>
              )}
            </div>
          </section>

          {/* VOTING */}
          <section className="am-panel">
            <div className="am-panel-heading">
              <div>
                <h2>Voting Management</h2>
                <p>Configure and monitor the voting period.</p>
              </div>
            </div>

            <div className="am-voting-status">
              <div>
                <span>Current status</span>
                <strong>{votingStatus}</strong>
              </div>

              <span
                className={`am-status ${
                  votingStatus === "Open"
                    ? "success"
                    : "neutral"
                }`}
              >
                {votingStatus}
              </span>
            </div>

            <div className="am-date-row">
              <span>Opens</span>
              <strong>
                {formatDate(award.voting?.opensAt)}
              </strong>
            </div>

            <div className="am-date-row">
              <span>Closes</span>
              <strong>
                {formatDate(award.voting?.closesAt)}
              </strong>
            </div>

            <Link
              to={`/admin/awards/${awardId}/voting`}
              className="am-button am-button-outline am-full-button"
            >
              <Clock size={17} />
              Manage Voting
              <ChevronRight size={16} />
            </Link>
          </section>

          {/* RESULTS */}
          <section className="am-panel">
            <div className="am-panel-heading">
              <div>
                <h2>Results Management</h2>
                <p>Review and publish award results.</p>
              </div>
            </div>

            <div className="am-results-status">
              <div className="am-results-icon">
                <Trophy size={22} />
              </div>

              <div>
                <strong>
                  {award.voting?.resultsPublished
                    ? "Results Published"
                    : "Results Not Published"}
                </strong>
                <p>
                  {award.voting?.resultsPublished
                    ? "The results are publicly available."
                    : "Results are currently not visible to the public."}
                </p>
              </div>
            </div>

            <Link
              to={`/admin/awards/${awardId}/results`}
              className="am-button am-button-outline am-full-button"
            >
              Manage Results
              <ChevronRight size={16} />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AwardManagement;
