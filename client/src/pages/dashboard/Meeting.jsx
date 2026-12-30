
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CalendarDays,
  Clock3,
  Video,
  MapPin,
  Users,
  Search,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Radio,
  CalendarCheck,
  CalendarClock,
  LoaderCircle,
  X,
  DoorOpen,
  Info,
  UserCheck,
  UserRound,
  AlertCircle,
  Clock,
  Building2,
  ListChecks,
  ArrowUpRight,
  RotateCw,
} from "lucide-react";

import {
  getMyMeetings,
  getMeetingById,
  respondToMeetingInvitation,
  joinMeeting,
  leaveMeeting,
} from "../../services/meeting.service";

import "./Meeting.css";

/* ==========================================================
   HELPERS
========================================================== */

const getPayload = (response) =>
  response?.data?.data ||
  response?.data ||
  response ||
  {};

const getMeetingList = (response) => {
  const payload = getPayload(response);

  if (Array.isArray(payload)) {
    return payload;
  }

  return (
    payload?.meetings ||
    payload?.data?.meetings ||
    []
  );
};

const getMeetingObject = (response) => {
  const payload = getPayload(response);

  return (
    payload?.meeting ||
    payload?.data?.meeting ||
    payload
  );
};

const getMeetingId = (meeting) =>
  meeting?._id || meeting?.id;

const getStatus = (meeting) =>
  String(
    meeting?.status || "scheduled"
  ).toLowerCase();

const getMyParticipant = (meeting) => {
  const participants = meeting?.participants || [];

  return participants.find(
    (participant) =>
      participant?.isCurrentUser === true ||
      participant?.isMe === true
  );
};

/*
  Prefer an explicit invitation status supplied by
  the backend. Otherwise inspect the populated participant
  record if the current-user identifier is available.

  The backend should ideally expose myInvitationStatus
  or myParticipant on member-facing meeting responses.
*/

const getInvitationStatus = (meeting) => {
  const participant = getMyParticipant(meeting);

  return String(
    meeting?.myInvitationStatus ||
    meeting?.myParticipant?.invitationStatus ||
    participant?.invitationStatus ||
    meeting?.invitationStatus ||
    meeting?.myResponse ||
    meeting?.response ||
    "pending"
  ).toLowerCase();
};

const isRemovedParticipant = (meeting) => {
  const participant =
    meeting?.myParticipant ||
    getMyParticipant(meeting);

  return (
    meeting?.removedFromMeeting === true ||
    participant?.removedFromMeeting === true
  );
};

const formatDate = (date) => {
  if (!date) {
    return "Date not available";
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date not available";
  }

  return parsed.toLocaleDateString("en-KE", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Nairobi",
  });
};

const formatTime = (date) => {
  if (!date) {
    return "Time not available";
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Time not available";
  }

  return parsed.toLocaleTimeString("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Nairobi",
  });
};

const getFormatLabel = (format) => {
  const labels = {
    jvp_connect: "JVP Connect",
    physical: "Physical",
    hybrid: "Hybrid",
  };

  return (
    labels[format] ||
    format ||
    "Not specified"
  );
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const getHostName = (meeting) => {
  const host = meeting?.host;

  if (!host) {
    return "Host not specified";
  }

  if (typeof host === "string") {
    return host;
  }

  return (
    host?.name ||
    host?.fullName ||
    host?.email ||
    "Meeting host"
  );
};

const getMeetingDate = (meeting) =>
  meeting?.scheduledStart ||
  meeting?.startTime;

const getInvitationLabel = (status) => {
  const labels = {
    pending: "Awaiting response",
    accepted: "Accepted",
    declined: "Declined",
    tentative: "Tentative",
  };

  return labels[status] || status;
};

/* ==========================================================
   COMPONENT
========================================================== */

function Meeting() {
  const [meetings, setMeetings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [processingId, setProcessingId] = useState(null);

  const [activeFilter, setActiveFilter] =
    useState("all");

  const [search, setSearch] = useState("");

  const [selectedMeeting, setSelectedMeeting] =
    useState(null);

  const [roomAccess, setRoomAccess] =
    useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* --------------------------------------------------------
     LOAD MEMBER MEETINGS
  -------------------------------------------------------- */

  const loadMeetings = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await getMyMeetings({
          page: 1,
          limit: 100,
        });

        setMeetings(
          getMeetingList(response)
        );
      } catch (err) {
        setError(
          getErrorMessage(err)
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  /* --------------------------------------------------------
     MEETING COLLECTIONS
  -------------------------------------------------------- */

  const liveMeetings = useMemo(
    () =>
      meetings.filter(
        (meeting) =>
          getStatus(meeting) === "live" &&
          !isRemovedParticipant(meeting) &&
          getInvitationStatus(meeting) !== "declined"
      ),
    [meetings]
  );

  const upcomingMeetings = useMemo(
    () =>
      meetings.filter((meeting) => {
        const status = getStatus(meeting);

        return [
          "scheduled",
          "postponed",
        ].includes(status);
      }),
    [meetings]
  );

  const completedMeetings = useMemo(
    () =>
      meetings.filter(
        (meeting) =>
          getStatus(meeting) === "completed"
      ),
    [meetings]
  );

  const pendingInvitations = useMemo(
    () =>
      meetings.filter(
        (meeting) =>
          getInvitationStatus(meeting) === "pending" &&
          !isRemovedParticipant(meeting) &&
          ![
            "completed",
            "cancelled",
          ].includes(getStatus(meeting))
      ),
    [meetings]
  );

  /* --------------------------------------------------------
     SEARCH AND FILTER
  -------------------------------------------------------- */

  const filteredMeetings = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    return meetings.filter((meeting) => {
      const status = getStatus(meeting);

      const matchesSearch =
        !query ||
        meeting?.title?.toLowerCase().includes(query) ||
        meeting?.description?.toLowerCase().includes(query) ||
        meeting?.meetingType?.toLowerCase().includes(query) ||
        meeting?.venue?.name?.toLowerCase().includes(query);

      let matchesFilter = true;

      if (activeFilter === "upcoming") {
        matchesFilter = [
          "scheduled",
          "postponed",
        ].includes(status);
      }

      if (activeFilter === "live") {
        matchesFilter =
          status === "live" &&
          !isRemovedParticipant(meeting) &&
          getInvitationStatus(meeting) !== "declined";
      }

      if (activeFilter === "completed") {
        matchesFilter =
          status === "completed";
      }

      if (activeFilter === "cancelled") {
        matchesFilter =
          status === "cancelled";
      }

      if (activeFilter === "invitations") {
        matchesFilter =
          getInvitationStatus(meeting) === "pending";
      }

      return (
        matchesSearch &&
        matchesFilter
      );
    });
  }, [
    meetings,
    search,
    activeFilter,
  ]);

  /* --------------------------------------------------------
     VIEW MEETING DETAILS
  -------------------------------------------------------- */

  const handleViewMeeting = async (meeting) => {
    const meetingId =
      getMeetingId(meeting);

    if (!meetingId) {
      setSelectedMeeting(meeting);
      return;
    }

    try {
      setProcessingId(meetingId);
      setError("");

      const response =
        await getMeetingById(meetingId);

      setSelectedMeeting(
        getMeetingObject(response)
      );
    } catch (err) {
      setError(
        getErrorMessage(err)
      );

      setSelectedMeeting(meeting);
    } finally {
      setProcessingId(null);
    }
  };

  /* --------------------------------------------------------
     RESPOND TO INVITATION
  -------------------------------------------------------- */

  const handleInvitationResponse = async (
    meeting,
    responseStatus
  ) => {
    const meetingId =
      getMeetingId(meeting);

    if (!meetingId) {
      return;
    }

    try {
      setProcessingId(meetingId);
      setError("");
      setSuccess("");

      await respondToMeetingInvitation(
        meetingId,
        responseStatus
      );

      const messages = {
        accepted:
          "You have accepted the meeting invitation.",

        declined:
          "You have declined the meeting invitation.",

        tentative:
          "Your tentative response has been recorded.",
      };

      setSuccess(
        messages[responseStatus] ||
        "Your invitation response has been recorded."
      );

      await loadMeetings(true);

      if (selectedMeeting &&
        getMeetingId(selectedMeeting) === meetingId) {
        setSelectedMeeting((previous) => ({
          ...previous,
          myInvitationStatus: responseStatus,
        }));
      }
    } catch (err) {
      setError(
        getErrorMessage(err)
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* --------------------------------------------------------
     JOIN LIVE MEETING
  -------------------------------------------------------- */

  const handleJoinMeeting = async (meeting) => {
    const meetingId =
      getMeetingId(meeting);

    if (!meetingId) {
      return;
    }

    if (isRemovedParticipant(meeting)) {
      setError(
        "You are no longer a participant in this meeting."
      );

      return;
    }

    const invitationStatus =
      getInvitationStatus(meeting);

    if (
      invitationStatus !== "accepted"
    ) {
      setError(
        invitationStatus === "pending"
          ? "Please accept the meeting invitation before joining."
          : "Your invitation response does not allow you to join this meeting."
      );

      return;
    }

    try {
      setProcessingId(meetingId);
      setError("");
      setSuccess("");
      setRoomAccess(null);

      const response =
        await joinMeeting(meetingId);

      const payload =
        getPayload(response);

      const waitingRoomRequired =
        payload?.waitingRoomRequired === true ||
        payload?.waitingRoom === true ||
        payload?.participant?.status === "waiting";

      setRoomAccess({
        meeting,
        data: payload,
        waitingRoomRequired,
      });

      setSuccess(
        waitingRoomRequired
          ? "You have entered the waiting room. Please wait for admission."
          : payload?.message ||
            "Your meeting access request was successful."
      );

      await loadMeetings(true);
    } catch (err) {
      setError(
        getErrorMessage(err)
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* --------------------------------------------------------
     LEAVE MEETING
  -------------------------------------------------------- */

  const handleLeaveMeeting = async (meeting) => {
    const meetingId =
      getMeetingId(meeting);

    if (!meetingId) {
      return;
    }

    try {
      setProcessingId(meetingId);
      setError("");

      await leaveMeeting(meetingId);

      setSuccess(
        "You have left the meeting."
      );

      setRoomAccess(null);

      await loadMeetings(true);
    } catch (err) {
      setError(
        getErrorMessage(err)
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* --------------------------------------------------------
     STATUS DISPLAY
  -------------------------------------------------------- */

  const renderStatus = (status) => {
    const statusConfig = {
      draft: "Draft",
      scheduled: "Upcoming",
      postponed: "Postponed",
      live: "Live Now",
      completed: "Completed",
      cancelled: "Cancelled",
    };

    return (
      <span
        className={`member-meeting-status status-${status}`}
      >
        {status === "live" && (
          <span className="live-dot" />
        )}

        {statusConfig[status] || status}
      </span>
    );
  };

  /* --------------------------------------------------------
     INVITATION BADGE
  -------------------------------------------------------- */

  const renderInvitationBadge = (status) => (
    <span
      className={`invitation-${status}`}
    >
      {getInvitationLabel(status)}
    </span>
  );

  /* --------------------------------------------------------
     INVITATION ACTIONS
  -------------------------------------------------------- */

  const renderInvitationActions = (
    meeting,
    isProcessing
  ) => {
    const status =
      getInvitationStatus(meeting);

    if (
      status !== "pending" ||
      isRemovedParticipant(meeting)
    ) {
      return null;
    }

    return (
      <>
        <button
          type="button"
          className="member-meeting-btn btn-accept"
          onClick={() =>
            handleInvitationResponse(
              meeting,
              "accepted"
            )
          }
          disabled={isProcessing}
        >
          <CheckCircle2 size={15} />
          Accept
        </button>

        <button
          type="button"
          className="member-meeting-btn btn-tentative"
          onClick={() =>
            handleInvitationResponse(
              meeting,
              "tentative"
            )
          }
          disabled={isProcessing}
        >
          <Clock size={15} />
          Tentative
        </button>

        <button
          type="button"
          className="member-meeting-btn btn-decline"
          onClick={() =>
            handleInvitationResponse(
              meeting,
              "declined"
            )
          }
          disabled={isProcessing}
        >
          <XCircle size={15} />
          Decline
        </button>
      </>
    );
  };

  /* --------------------------------------------------------
     MEETING CARD
  -------------------------------------------------------- */

  const renderMeetingCard = (
    meeting,
    options = {}
  ) => {
    const meetingId =
      getMeetingId(meeting);

    const status =
      getStatus(meeting);

    const invitationStatus =
      getInvitationStatus(meeting);

    const isProcessing =
      processingId === meetingId;

    const isLive =
      status === "live";

    const canJoin =
      isLive &&
      invitationStatus === "accepted" &&
      !isRemovedParticipant(meeting);

    const scheduledDate =
      getMeetingDate(meeting);

    return (
      <article
        className={`member-meeting-card ${
          isLive ? "is-live" : ""
        }`}
        key={meetingId}
      >
        <div className="member-meeting-card-top">
          <div className="member-meeting-icon">
            {isLive ? (
              <Radio size={21} />
            ) : (
              <CalendarDays size={21} />
            )}
          </div>

          <div className="member-meeting-card-badges">
            {renderStatus(status)}

            {isLive && (
              <span className="member-live-pill">
                LIVE
              </span>
            )}
          </div>
        </div>

        <div className="member-meeting-card-content">
          <h3>
            {meeting?.title ||
              "Untitled meeting"}
          </h3>

          <p className="member-meeting-description">
            {meeting?.description ||
              "No meeting description has been provided."}
          </p>

          <div className="member-meeting-meta">
            <span>
              <CalendarDays size={15} />
              {formatDate(scheduledDate)}
            </span>

            <span>
              <Clock3 size={15} />
              {formatTime(scheduledDate)}
            </span>

            <span>
              {meeting?.format === "physical" ? (
                <MapPin size={15} />
              ) : (
                <Video size={15} />
              )}

              {getFormatLabel(
                meeting?.format
              )}
            </span>
          </div>

          {meeting?.venue?.name && (
            <div className="member-meeting-venue">
              <MapPin size={14} />

              {meeting.venue.name}
            </div>
          )}

          {meeting?.host && (
            <div className="member-meeting-host">
              <UserRound size={14} />

              Host: {getHostName(meeting)}
            </div>
          )}
        </div>

        <div className="member-meeting-card-footer">
          <div className="member-meeting-invitation">
            <span>Invitation:</span>

            {renderInvitationBadge(
              invitationStatus
            )}
          </div>

          <div className="member-meeting-actions">
            <button
              type="button"
              className="member-meeting-btn btn-outline"
              onClick={() =>
                handleViewMeeting(meeting)
              }
              disabled={isProcessing}
            >
              {isProcessing ? (
                <LoaderCircle
                  size={15}
                  className="spin"
                />
              ) : (
                <Eye size={15} />
              )}

              View
            </button>

            {renderInvitationActions(
              meeting,
              isProcessing
            )}

            {canJoin && (
              <button
                type="button"
                className="member-meeting-btn btn-join"
                onClick={() =>
                  handleJoinMeeting(meeting)
                }
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <LoaderCircle
                    size={15}
                    className="spin"
                  />
                ) : (
                  <DoorOpen size={15} />
                )}

                Join Meeting
              </button>
            )}

            {isLive &&
              invitationStatus === "pending" && (
                <span className="member-meeting-join-hint">
                  Accept invitation to join
                </span>
              )}

            {isLive &&
              invitationStatus === "tentative" && (
                <span className="member-meeting-join-hint">
                  Confirm attendance to join
                </span>
              )}
          </div>
        </div>
      </article>
    );
  };

  /* --------------------------------------------------------
     EMPTY STATE
  -------------------------------------------------------- */

  const renderEmptyState = (
    title,
    description
  ) => (
    <div className="member-meetings-empty">
      <div>
        <CalendarDays size={30} />
      </div>

      <h3>{title}</h3>

      <p>{description}</p>
    </div>
  );

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <div className="member-meetings-page">

      {/* ====================================================
         PAGE HEADER
      ==================================================== */}

      <div className="member-meetings-header">
        <div>
          <span className="member-meetings-eyebrow">
            MEMBER WORKSPACE
          </span>

          <h1>My Meetings</h1>

          <p>
            Manage your invitations, follow the meeting
            schedule and participate in JVP activities.
          </p>
        </div>

        <button
          type="button"
          className="member-meetings-refresh"
          onClick={() =>
            loadMeetings(true)
          }
          disabled={
            refreshing || loading
          }
        >
          <RefreshCw
            size={16}
            className={
              refreshing ? "spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* ====================================================
         ALERTS
      ==================================================== */}

      {error && (
        <div className="member-meetings-alert alert-error">
          <AlertCircle size={17} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="member-meetings-alert alert-success">
          <CheckCircle2 size={17} />

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ====================================================
         SUMMARY
      ==================================================== */}

      <div className="member-meetings-summary">
        <div className="member-meeting-stat">
          <div className="stat-icon stat-blue">
            <CalendarDays size={20} />
          </div>

          <div>
            <span>Total Meetings</span>
            <strong>{meetings.length}</strong>
          </div>
        </div>

        <div className="member-meeting-stat">
          <div className="stat-icon stat-yellow">
            <CalendarClock size={20} />
          </div>

          <div>
            <span>Upcoming</span>
            <strong>
              {upcomingMeetings.length}
            </strong>
          </div>
        </div>

        <div className="member-meeting-stat">
          <div className="stat-icon stat-green">
            <Radio size={20} />
          </div>

          <div>
            <span>Live Meetings</span>
            <strong>
              {liveMeetings.length}
            </strong>
          </div>
        </div>

        <div className="member-meeting-stat">
          <div className="stat-icon stat-purple">
            <CalendarCheck size={20} />
          </div>

          <div>
            <span>Completed</span>
            <strong>
              {completedMeetings.length}
            </strong>
          </div>
        </div>

        <div className="member-meeting-stat">
          <div className="stat-icon stat-yellow">
            <Users size={20} />
          </div>

          <div>
            <span>Pending Invitations</span>
            <strong>
              {pendingInvitations.length}
            </strong>
          </div>
        </div>
      </div>

      {/* ====================================================
         LIVE MEETINGS
      ==================================================== */}

      {!loading && liveMeetings.length > 0 && (
        <section className="member-live-section">
          <div className="member-live-section-header">
            <div className="member-live-heading">
              <div className="member-live-heading-icon">
                <Radio size={21} />
              </div>

              <div>
                <span>HAPPENING NOW</span>

                <h2>Live Meetings</h2>

                <p>
                  Meetings you have been invited to that
                  are currently in progress.
                </p>
              </div>
            </div>

            <span className="member-live-count">
              <span className="live-dot" />
              {liveMeetings.length} Live
            </span>
          </div>

          <div className="member-live-meetings-list">
            {liveMeetings.map((meeting) =>
              renderMeetingCard(meeting, {
                live: true,
              })
            )}
          </div>
        </section>
      )}

      {/* ====================================================
         PENDING INVITATIONS
      ==================================================== */}

      {!loading &&
        pendingInvitations.length > 0 && (
          <section className="member-pending-section">
            <div className="member-meetings-section-header">
              <div>
                <h2>
                  <CalendarClock size={19} />
                  Pending Invitations
                </h2>

                <p>
                  Respond to invitations from JVP leadership.
                </p>
              </div>

              <span>
                {pendingInvitations.length} awaiting response
              </span>
            </div>

            <div className="member-pending-list">
              {pendingInvitations
                .filter(
                  (meeting) =>
                    getStatus(meeting) !== "live"
                )
                .map((meeting) =>
                  renderMeetingCard(meeting)
                )}
            </div>
          </section>
        )}

      {/* ====================================================
         ALL MEETINGS
      ==================================================== */}

      <section className="member-meetings-section">
        <div className="member-meetings-section-header">
          <div>
            <h2>Meeting Schedule</h2>

            <p>
              Your invitations and meeting participation.
            </p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="member-meetings-toolbar">
          <div className="member-meetings-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search meetings..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="member-meetings-filters">
            {[
              ["all", "All Meetings"],
              ["upcoming", "Upcoming"],
              ["live", "Live"],
              ["invitations", "Invitations"],
              ["completed", "Completed"],
              ["cancelled", "Cancelled"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={
                  activeFilter === value
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setActiveFilter(value)
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* RESULTS */}

        {loading ? (
          <div className="member-meetings-loading">
            <LoaderCircle
              size={28}
              className="spin"
            />

            <p>Loading your meetings...</p>
          </div>
        ) : filteredMeetings.length > 0 ? (
          <div className="member-meetings-list">
            {filteredMeetings.map(
              renderMeetingCard
            )}
          </div>
        ) : (
          renderEmptyState(
            "No meetings found",
            search || activeFilter !== "all"
              ? "Try changing your search or filter."
              : "You do not currently have any meetings available in your member workspace."
          )
        )}
      </section>

      {/* ====================================================
         MEETING DETAILS MODAL
      ==================================================== */}

      {selectedMeeting && (
        <div
          className="member-meeting-modal-overlay"
          onClick={() =>
            setSelectedMeeting(null)
          }
        >
          <div
            className="member-meeting-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="member-meeting-modal-header">
              <div>
                <span>MEETING DETAILS</span>

                <h2>
                  {selectedMeeting.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedMeeting(null)
                }
                aria-label="Close meeting details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="member-meeting-modal-body">

              <div className="meeting-detail-row">
                <CalendarDays size={17} />

                <div>
                  <span>Date</span>

                  <strong>
                    {formatDate(
                      selectedMeeting.scheduledStart
                    )}
                  </strong>
                </div>
              </div>

              <div className="meeting-detail-row">
                <Clock3 size={17} />

                <div>
                  <span>Time</span>

                  <strong>
                    {formatTime(
                      selectedMeeting.scheduledStart
                    )}
                    {" – "}
                    {formatTime(
                      selectedMeeting.scheduledEnd
                    )}
                  </strong>
                </div>
              </div>

              <div className="meeting-detail-row">
                <Video size={17} />

                <div>
                  <span>Meeting Format</span>

                  <strong>
                    {getFormatLabel(
                      selectedMeeting.format
                    )}
                  </strong>
                </div>
              </div>

              <div className="meeting-detail-row">
                <UserRound size={17} />

                <div>
                  <span>Meeting Host</span>

                  <strong>
                    {getHostName(selectedMeeting)}
                  </strong>
                </div>
              </div>

              {selectedMeeting.venue?.name && (
                <div className="meeting-detail-row">
                  <MapPin size={17} />

                  <div>
                    <span>Venue</span>

                    <strong>
                      {selectedMeeting.venue.name}
                    </strong>

                    {selectedMeeting.venue.address && (
                      <p>
                        {selectedMeeting.venue.address}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="meeting-detail-row">
                <UserCheck size={17} />

                <div>
                  <span>Invitation Status</span>

                  <strong>
                    {getInvitationLabel(
                      getInvitationStatus(selectedMeeting)
                    )}
                  </strong>
                </div>
              </div>

              <div className="meeting-detail-description">
                <h4>Meeting Description</h4>

                <p>
                  {selectedMeeting.description ||
                    "No description provided."}
                </p>
              </div>

              {selectedMeeting.agenda?.length > 0 && (
                <div className="meeting-detail-description">
                  <h4>
                    <ListChecks size={17} />
                    Meeting Agenda
                  </h4>

                  <ol>
                    {selectedMeeting.agenda.map(
                      (item, index) => (
                        <li
                          key={item._id || index}
                        >
                          {item.title ||
                            item.description ||
                            item}
                        </li>
                      )
                    )}
                  </ol>
                </div>
              )}

            </div>

            <div className="member-meeting-modal-footer">
              <button
                type="button"
                className="member-meeting-btn btn-outline"
                onClick={() =>
                  setSelectedMeeting(null)
                }
              >
                Close
              </button>

              {getInvitationStatus(selectedMeeting) === "pending" &&
                renderInvitationActions(
                  selectedMeeting,
                  processingId === getMeetingId(selectedMeeting)
                )}

              {getStatus(selectedMeeting) === "live" &&
                getInvitationStatus(selectedMeeting) === "accepted" &&
                !isRemovedParticipant(selectedMeeting) && (
                  <button
                    type="button"
                    className="member-meeting-btn btn-join"
                    onClick={() =>
                      handleJoinMeeting(selectedMeeting)
                    }
                    disabled={
                      processingId ===
                      getMeetingId(selectedMeeting)
                    }
                  >
                    <DoorOpen size={16} />
                    Join Meeting
                  </button>
                )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
         ROOM ACCESS RESPONSE
      ==================================================== */}

      {roomAccess && (
        <div className="member-meeting-modal-overlay">
          <div className="member-meeting-modal room-access-modal">

            <div className="member-meeting-modal-header">
              <div>
                <span>MEETING ACCESS</span>

                <h2>
                  {roomAccess.waitingRoomRequired
                    ? "Waiting Room"
                    : "Access Request Successful"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setRoomAccess(null)
                }
                aria-label="Close room access"
              >
                <X size={20} />
              </button>
            </div>

            <div className="member-meeting-modal-body">

              <div className="room-access-success">
                {roomAccess.waitingRoomRequired ? (
                  <Clock size={35} />
                ) : (
                  <CheckCircle2 size={35} />
                )}

                <p>
                  {roomAccess.waitingRoomRequired
                    ? "You have entered the waiting room. Please wait for the host or moderator to admit you."
                    : `Your access request for ${roomAccess.meeting?.title} was processed successfully.`}
                </p>
              </div>

              {(roomAccess.data?.roomCode ||
                roomAccess.data?.meeting?.liveRoom?.roomCode) && (
                <div className="room-access-code">
                  <span>Meeting Room Code</span>

                  <strong>
                    {roomAccess.data?.roomCode ||
                      roomAccess.data?.meeting?.liveRoom?.roomCode}
                  </strong>
                </div>
              )}

              {roomAccess.data?.message && (
                <p className="room-access-note">
                  {roomAccess.data.message}
                </p>
              )}

              {!roomAccess.waitingRoomRequired && (
                <p className="room-access-note">
                  Your meeting access has been processed.
                  The live meeting interface will open through
                  the application's meeting room integration.
                </p>
              )}

            </div>

            <div className="member-meeting-modal-footer">
              <button
                type="button"
                className="member-meeting-btn btn-outline"
                onClick={() =>
                  setRoomAccess(null)
                }
              >
                Close
              </button>

              <button
                type="button"
                className="member-meeting-btn btn-decline"
                onClick={() =>
                  handleLeaveMeeting(
                    roomAccess.meeting
                  )
                }
                disabled={
                  processingId ===
                  getMeetingId(roomAccess.meeting)
                }
              >
                <DoorOpen size={16} />
                Leave Meeting
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Meeting;
