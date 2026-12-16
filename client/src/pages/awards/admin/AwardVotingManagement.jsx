
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock,
  LoaderCircle,
  Save,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  X,
} from "lucide-react";

import {
  getAdminAwardById,
  updateAwardVotingSettings,
} from "../../../services/awardService";

import "./AwardVotingManagement.css";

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

// Convert a stored date into the format required by datetime-local.
const toDateTimeLocal = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const pad = (number) => String(number).padStart(2, "0");

  return [
    date.getFullYear(),
    "-",
    pad(date.getMonth() + 1),
    "-",
    pad(date.getDate()),
    "T",
    pad(date.getHours()),
    ":",
    pad(date.getMinutes()),
  ].join("");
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

const getVotingStatus = (voting = {}, awardStatus) => {
  if (awardStatus === "draft") return "Awaiting publication";
  if (awardStatus === "closed") return "Event closed";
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

function AwardVotingManagement() {
  const { awardId } = useParams();

  const [award, setAward] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    enabled: false,
    opensAt: "",
    closesAt: "",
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

      if (!data?._id) {
        throw new Error("Award event could not be found.");
      }

      setAward(data);

      setForm({
        enabled: Boolean(data.voting?.enabled),
        opensAt: toDateTimeLocal(data.voting?.opensAt),
        closesAt: toDateTimeLocal(data.voting?.closesAt),
      });
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load voting settings."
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

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
    setSuccess("");
  };

  const isDraft = award?.status === "draft";
  const isClosed = award?.status === "closed";
  const canConfigure = Boolean(award && !isDraft && !isClosed);

  /* -------------------------------------------------------
     SAVE SETTINGS
  ------------------------------------------------------- */

  const handleSave = async (event) => {
    event.preventDefault();

    if (!canConfigure) {
      setError(
        "Voting settings can only be configured after the awards event has been published and before it is closed."
      );
      return;
    }

    if (form.enabled) {
      if (!form.opensAt || !form.closesAt) {
        setError(
          "Please provide both the voting opening and closing dates."
        );
        return;
      }

      const opensAt = new Date(form.opensAt);
      const closesAt = new Date(form.closesAt);

      if (
        Number.isNaN(opensAt.getTime()) ||
        Number.isNaN(closesAt.getTime())
      ) {
        setError("Please provide valid voting dates.");
        return;
      }

      if (closesAt <= opensAt) {
        setError(
          "The voting closing date must be later than the opening date."
        );
        return;
      }

      if (closesAt <= new Date()) {
        setError(
          "The voting closing date must be in the future."
        );
        return;
      }
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await updateAwardVotingSettings(awardId, {
        enabled: form.enabled,
        opensAt: form.opensAt
          ? new Date(form.opensAt).toISOString()
          : null,
        closesAt: form.closesAt
          ? new Date(form.closesAt).toISOString()
          : null,
      });

      setSuccess("Voting settings updated successfully.");

      await loadAward();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to save voting settings."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  /* -------------------------------------------------------
     LOADING STATE
  ------------------------------------------------------- */

  if (loading) {
    return (
      <div className="avm-state">
        <LoaderCircle size={34} className="avm-spin" />
        <h3>Loading voting settings</h3>
        <p>Please wait while we retrieve the awards event.</p>
      </div>
    );
  }

  if (!award) {
    return (
      <div className="avm-state avm-state-error">
        <CircleAlert size={36} />
        <h3>Unable to load voting settings</h3>
        <p>{error || "The requested awards event could not be found."}</p>

        <Link to="/admin/awards" className="avm-button avm-button-primary">
          <ArrowLeft size={17} />
          Back to Awards
        </Link>
      </div>
    );
  }

  /* -------------------------------------------------------
     DERIVED DATA
  ------------------------------------------------------- */

  const votingStatus = getVotingStatus(
    award.voting,
    award.status
  );

  const statusClass =
    votingStatus === "Open"
      ? "open"
      : votingStatus === "Scheduled"
        ? "scheduled"
        : votingStatus === "Voting ended" ||
            votingStatus === "Event closed"
          ? "ended"
          : "disabled";

  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  return (
    <div className="award-voting-management">
      {/* HEADER */}
      <div className="avm-header">
        <div className="avm-heading">
          <Link
            to={`/admin/awards/${awardId}`}
            className="avm-back-link"
          >
            <ArrowLeft size={17} />
            Back to Event
          </Link>

          <span className="avm-eyebrow">
            JVP AWARDS AND RECOGNITION
          </span>

          <h1>Voting Management</h1>

          <p>
            Configure the voting period and control whether members
            can cast their votes.
          </p>
        </div>

        <div className="avm-header-icon">
          <CalendarClock size={30} />
        </div>
      </div>

      {/* EVENT SUMMARY */}
      <section className="avm-event-card">
        <div className="avm-event-icon">
          <CalendarDays size={23} />
        </div>

        <div className="avm-event-info">
          <span>Awards Event</span>
          <h2>{award.title}</h2>
          <p>{award.year}</p>
        </div>

        <div className="avm-event-status">
          <span className={`avm-status ${award.status}`}>
            {award.status}
          </span>
          <small>Event status</small>
        </div>
      </section>

      {/* FEEDBACK */}
      {error && (
        <div className="avm-alert avm-alert-error" role="alert">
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
        <div className="avm-alert avm-alert-success" role="status">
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

      {/* DRAFT / CLOSED NOTICE */}
      {isDraft && (
        <div className="avm-notice avm-notice-warning">
          <CircleAlert size={21} />
          <div>
            <strong>Event not yet published</strong>
            <p>
              Publish the awards event before configuring its voting
              schedule. You can prepare the voting settings once the
              event is published.
            </p>
          </div>
        </div>
      )}

      {isClosed && (
        <div className="avm-notice avm-notice-danger">
          <ShieldCheck size={21} />
          <div>
            <strong>This awards event is closed</strong>
            <p>
              Voting settings cannot be changed after an event has
              been permanently closed.
            </p>
          </div>
        </div>
      )}

      {/* CURRENT STATUS */}
      <section className="avm-status-panel">
        <div className="avm-status-copy">
          <div className="avm-status-icon">
            <Clock size={22} />
          </div>

          <div>
            <span>Current voting status</span>
            <h2>{votingStatus}</h2>
            <p>
              {award.voting?.enabled
                ? "Voting has been enabled for this event."
                : "Voting is currently disabled for this event."}
            </p>
          </div>
        </div>

        <span className={`avm-status-pill ${statusClass}`}>
          {votingStatus}
        </span>
      </section>

      {/* VOTING CONFIGURATION */}
      <section className="avm-panel">
        <div className="avm-panel-heading">
          <div>
            <h2>Voting Configuration</h2>
            <p>
              Set when eligible JVP members can participate in voting.
            </p>
          </div>

          <div className="avm-panel-heading-icon">
            <CalendarClock size={22} />
          </div>
        </div>

        <form onSubmit={handleSave}>
          {/* ENABLE / DISABLE */}
          <div className="avm-toggle-card">
            <div className="avm-toggle-copy">
              <div className="avm-toggle-icon">
                {form.enabled ? (
                  <ToggleRight size={27} />
                ) : (
                  <ToggleLeft size={27} />
                )}
              </div>

              <div>
                <strong>Enable member voting</strong>
                <p>
                  Allow eligible members to vote during the configured
                  voting period.
                </p>
              </div>
            </div>

            <label className="avm-switch">
              <input
                type="checkbox"
                name="enabled"
                checked={form.enabled}
                onChange={handleChange}
                disabled={!canConfigure || saving}
              />
              <span className="avm-switch-track" />
              <span className="avm-switch-label">
                {form.enabled ? "Enabled" : "Disabled"}
              </span>
            </label>
          </div>

          {/* SCHEDULE */}
          <div className="avm-schedule-heading">
            <div>
              <h3>Voting Schedule</h3>
              <p>
                Select the opening and closing dates for voting.
              </p>
            </div>
          </div>

          <div className="avm-date-grid">
            <div className="avm-field">
              <label htmlFor="voting-opens">
                <CalendarDays size={16} />
                Voting opens
              </label>

              <input
                id="voting-opens"
                type="datetime-local"
                name="opensAt"
                value={form.opensAt}
                onChange={handleChange}
                disabled={!canConfigure || saving}
              />

              <small>
                Members can begin voting from this date and time.
              </small>
            </div>

            <div className="avm-field">
              <label htmlFor="voting-closes">
                <CalendarDays size={16} />
                Voting closes
              </label>

              <input
                id="voting-closes"
                type="datetime-local"
                name="closesAt"
                value={form.closesAt}
                onChange={handleChange}
                disabled={!canConfigure || saving}
              />

              <small>
                Voting will no longer be accepted after this date and time.
              </small>
            </div>
          </div>

          {/* SCHEDULE PREVIEW */}
          <div className="avm-schedule-preview">
            <div>
              <span>Opening date</span>
              <strong>{form.opensAt
                ? formatDate(new Date(form.opensAt).toISOString())
                : "Not configured"}
              </strong>
            </div>

            <div>
              <span>Closing date</span>
              <strong>{form.closesAt
                ? formatDate(new Date(form.closesAt).toISOString())
                : "Not configured"}
              </strong>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="avm-form-footer">
            <p>
              <ShieldCheck size={16} />
              Only eligible, activated JVP members will be able to vote.
            </p>

            <button
              type="submit"
              className="avm-button avm-button-primary"
              disabled={!canConfigure || saving}
            >
              {saving ? (
                <LoaderCircle size={17} className="avm-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving Settings..." : "Save Voting Settings"}
            </button>
          </div>
        </form>
      </section>

      {/* CURRENT SAVED SCHEDULE */}
      <section className="avm-saved-panel">
        <div className="avm-saved-heading">
          <CheckCircle2 size={19} />
          <h2>Saved Voting Schedule</h2>
        </div>

        <div className="avm-saved-grid">
          <div>
            <span>Voting enabled</span>
            <strong>
              {award.voting?.enabled ? "Yes" : "No"}
            </strong>
          </div>

          <div>
            <span>Opens</span>
            <strong>{formatDate(award.voting?.opensAt)}</strong>
          </div>

          <div>
            <span>Closes</span>
            <strong>{formatDate(award.voting?.closesAt)}</strong>
          </div>

          <div>
            <span>Results published</span>
            <strong>
              {award.voting?.resultsPublished ? "Yes" : "No"}
            </strong>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <div className="avm-footer">
        <Link
          to={`/admin/awards/${awardId}`}
          className="avm-back-link"
        >
          <ArrowLeft size={17} />
          Return to Award Management
        </Link>
      </div>
    </div>
  );
}

export default AwardVotingManagement;
