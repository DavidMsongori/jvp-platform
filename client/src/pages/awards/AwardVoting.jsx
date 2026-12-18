
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import {
  redirectUserByRole,
} from "../../utils/redirectUserByRole";

import {
  getPublicAwardById,
  verifyAwardVoter,
  castAwardVote,
  getMyAwardVotingHistory,
} from "../../services/awardService";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import "./AwardVoting.css";

/* ==========================================================
   HELPERS
========================================================== */

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.message ||
  fallback;

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? response;

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getMemberName = (member) =>
  [
    member?.firstName,
    member?.middleName,
    member?.lastName,
  ]
    .filter(Boolean)
    .join(" ") || "Verified JVP Member";

const getContestantName = (contestant) =>
  contestant?.fullName ||
  contestant?.name ||
  [
    contestant?.firstName,
    contestant?.middleName,
    contestant?.lastName,
  ]
    .filter(Boolean)
    .join(" ") ||
  "Contestant";

const getContestantId = (contestant) =>
  contestant?._id || contestant?.id;

const getCategoryId = (category) =>
  category?._id || category?.id;

const getVotedCategoryIds = (history) =>
  new Set(
    (Array.isArray(history) ? history : [])
      .map((vote) => {
        const category = vote?.category;

        return typeof category === "object"
          ? category?._id || category?.id
          : category;
      })
      .filter(Boolean)
      .map(String)
  );

/* ==========================================================
   AWARD VOTING
========================================================== */

export default function AwardVoting() {
  const { awardId } = useParams();

  const navigate = useNavigate();

  // Main JVP application authentication.
  // This is separate from the award voting token.
  const {
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const returnTo = `/awards/${awardId}`;

  // -------------------------------------------------------
  // AWARD STATE
  // -------------------------------------------------------

  const [award, setAward] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  // -------------------------------------------------------
  // MEMBERSHIP VERIFICATION STATE
  // -------------------------------------------------------

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] =
    useState("");
  const [verificationStatus, setVerificationStatus] =
    useState("");

  const [votingToken, setVotingToken] = useState("");
  const [member, setMember] = useState(null);

  // -------------------------------------------------------
  // VOTING STATE
  // -------------------------------------------------------

  const [votingHistory, setVotingHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [selectedContestants, setSelectedContestants] =
    useState({});

  const [submittingCategory, setSubmittingCategory] =
    useState("");

  const [voteError, setVoteError] = useState("");
  const [voteSuccess, setVoteSuccess] = useState("");

  // -------------------------------------------------------
  // LOAD PUBLIC AWARD
  // -------------------------------------------------------

  const loadAward = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await getPublicAwardById(awardId);
      const data = getResponseData(response);

      const loadedAward = data?.award || data;

      if (!loadedAward) {
        throw new Error(
          "Award information could not be retrieved."
        );
      }

      setAward(loadedAward);
    } catch (error) {
      setPageError(
        getErrorMessage(
          error,
          "Unable to load this award. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [awardId]);

  useEffect(() => {
    loadAward();
  }, [loadAward]);

  // -------------------------------------------------------
  // AWARD CATEGORIES
  // -------------------------------------------------------

  const categories = useMemo(() => {
    if (!Array.isArray(award?.categories)) {
      return [];
    }

    return award.categories.filter(
      (category) =>
        category?.isActive !== false &&
        category?.status !== "inactive"
    );
  }, [award]);

  // -------------------------------------------------------
  // VOTING AVAILABILITY
  // -------------------------------------------------------

  const votingSettings = award?.voting || {};

  const votingEnabled =
    votingSettings.enabled === true;

  const awardPublished =
    award?.status === "published";

  const now = new Date();

  const votingOpensAt = votingSettings.opensAt
    ? new Date(votingSettings.opensAt)
    : null;

  const votingClosesAt = votingSettings.closesAt
    ? new Date(votingSettings.closesAt)
    : null;

  const votingNotStarted =
    votingOpensAt &&
    !Number.isNaN(votingOpensAt.getTime()) &&
    now < votingOpensAt;

  const votingClosed =
    votingClosesAt &&
    !Number.isNaN(votingClosesAt.getTime()) &&
    now > votingClosesAt;

  const votingAvailable =
    awardPublished &&
    votingEnabled &&
    !votingNotStarted &&
    !votingClosed;

  let votingAvailabilityMessage = "";

  if (!awardPublished) {
    votingAvailabilityMessage =
      "This award is not currently published.";
  } else if (!votingEnabled) {
    votingAvailabilityMessage =
      "Voting has not been opened for this award.";
  } else if (votingNotStarted) {
    votingAvailabilityMessage =
      `Voting opens on ${formatDate(
        votingSettings.opensAt
      )}.`;
  } else if (votingClosed) {
    votingAvailabilityMessage =
      "Voting for this award has closed.";
  }

  // -------------------------------------------------------
  // LOAD MEMBER VOTING HISTORY
  // -------------------------------------------------------

  const loadVotingHistory = useCallback(
    async (token) => {
      if (!token) return;

      try {
        setHistoryLoading(true);

        const response = await getMyAwardVotingHistory(
          awardId,
          token
        );

        const data = getResponseData(response);

        const history = Array.isArray(data)
          ? data
          : data?.votes ||
            data?.history ||
            [];

        setVotingHistory(history);
      } catch (error) {
        setVoteError(
          getErrorMessage(
            error,
            "Unable to retrieve your voting history."
          )
        );
      } finally {
        setHistoryLoading(false);
      }
    },
    [awardId]
  );

  // -------------------------------------------------------
  // VERIFY MEMBER
  // -------------------------------------------------------

  const handleVerifyMember = async (event) => {
    event.preventDefault();

    if (!identifier.trim() || !password) {
      setVerificationError(
        "Please enter your registered email or phone number and account password."
      );
      return;
    }

    try {
      setVerifying(true);
      setVerificationError("");
      setVerificationStatus("");
      setVoteError("");

      const response = await verifyAwardVoter({
        identifier: identifier.trim(),
        password,
      });

      const data = getResponseData(response);

      if (!data?.token || !data?.member) {
        throw new Error(
          "Membership verification was unsuccessful. Please try again."
        );
      }

      setVotingToken(data.token);
      setMember(data.member);
      setPassword("");

      setVerificationStatus(
        "Your JVP membership has been successfully verified."
      );

      await loadVotingHistory(data.token);
    } catch (error) {
      const status = error?.response?.status;

      const message = getErrorMessage(
        error,
        "Unable to verify your membership. Please try again."
      );

      if (status === 404) {
        setVerificationError(
          `${message} Please register as a JVP member before voting.`
        );
      } else if (status === 403) {
        setVerificationError(message);
      } else if (status === 401) {
        setVerificationError(
          "The email/phone number or password you entered is incorrect."
        );
      } else {
        setVerificationError(message);
      }
    } finally {
      setVerifying(false);
    }
  };

  // -------------------------------------------------------
  // SELECT CONTESTANT
  // -------------------------------------------------------

  const handleSelectContestant = (
    categoryId,
    contestantId
  ) => {
    if (!votingAvailable) return;

    const alreadyVoted = getVotedCategoryIds(
      votingHistory
    ).has(String(categoryId));

    if (alreadyVoted) return;

    setSelectedContestants((previous) => ({
      ...previous,
      [categoryId]: contestantId,
    }));

    setVoteError("");
    setVoteSuccess("");
  };

  // -------------------------------------------------------
  // CAST VOTE
  // -------------------------------------------------------

  const handleCastVote = async (categoryId) => {
    if (!votingToken || !member) {
      setVoteError(
        "Please verify your JVP membership before voting."
      );
      return;
    }

    if (!votingAvailable) {
      setVoteError(
        votingAvailabilityMessage ||
          "Voting is currently unavailable."
      );
      return;
    }

    const votedCategories = getVotedCategoryIds(
      votingHistory
    );

    if (votedCategories.has(String(categoryId))) {
      setVoteError(
        "You have already voted in this category."
      );
      return;
    }

    const contestantId =
      selectedContestants[categoryId];

    if (!contestantId) {
      setVoteError(
        "Please select a contestant before submitting your vote."
      );
      return;
    }

    try {
      setSubmittingCategory(categoryId);
      setVoteError("");
      setVoteSuccess("");

      await castAwardVote(
        awardId,
        categoryId,
        contestantId,
        votingToken
      );

      setVoteSuccess(
        "Your vote has been successfully submitted. Thank you for participating!"
      );

      setSelectedContestants((previous) => {
        const updated = { ...previous };
        delete updated[categoryId];
        return updated;
      });

      await loadVotingHistory(votingToken);
    } catch (error) {
      const status = error?.response?.status;

      const message = getErrorMessage(
        error,
        "Unable to submit your vote. Please try again."
      );

      if (status === 401) {
        setVotingToken("");
        setMember(null);
        setVotingHistory([]);
        setSelectedContestants({});

        setVerificationError(
          "Your voting session has expired. Please verify your membership again."
        );
      } else if (status === 409) {
        setVoteError(
          "A vote has already been recorded for this category. Your voting history is being refreshed."
        );

        await loadVotingHistory(votingToken);
      } else {
        setVoteError(message);
      }
    } finally {
      setSubmittingCategory("");
    }
  };

  // -------------------------------------------------------
  // END VOTING SESSION
  // -------------------------------------------------------

  const handleEndVotingSession = () => {
    setVotingToken("");
    setMember(null);

    setVotingHistory([]);
    setSelectedContestants({});

    setIdentifier("");
    setPassword("");

    setVerificationError("");
    setVerificationStatus("");

    setVoteError("");
    setVoteSuccess("");
  };

  // -------------------------------------------------------
  // ACCESS DASHBOARD
  // -------------------------------------------------------

  const handleAccessDashboard = async () => {
    // Wait until the main JVP authentication state
    // has finished loading from local storage.
    if (authLoading) {
      return;
    }

    // Award verification does not automatically
    // authenticate the main JVP application.
    if (!isAuthenticated || !user) {
      navigate("/login", {
        state: {
          from: returnTo,
        },
      });

      return;
    }

    // Reuse the same routing rules as LoginForm.
    await redirectUserByRole({
      user,
      navigate,
    });
  };

  // -------------------------------------------------------
  // VOTING PROGRESS
  // -------------------------------------------------------

  const votedCategoryIds = useMemo(
    () => getVotedCategoryIds(votingHistory),
    [votingHistory]
  );

  const totalCategories = categories.length;

  const votedCategories = categories.filter(
    (category) =>
      votedCategoryIds.has(
        String(getCategoryId(category))
      )
  ).length;

  const votingProgress =
    totalCategories > 0
      ? Math.round(
          (votedCategories / totalCategories) * 100
        )
      : 0;

  // -------------------------------------------------------
  // LOADING SCREEN
  // -------------------------------------------------------

  if (loading) {
    return (
      <>
        <Navbar />

        <main className="award-voting-page">
          <div className="award-voting-container">
            <div className="award-voting-loading">
              <div className="award-voting-spinner" />

              <h2>Loading Award</h2>

              <p>
                Please wait while we retrieve the award
                information.
              </p>
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  // -------------------------------------------------------
  // ERROR SCREEN
  // -------------------------------------------------------

  if (pageError || !award) {
    return (
      <>
        <Navbar />

        <main className="award-voting-page">
          <div className="award-voting-container">
            <div className="award-voting-error-page">
              <h2>Unable to Load Award</h2>

              <p>
                {pageError ||
                  "The requested award could not be found."}
              </p>

              <div className="award-voting-error-actions">
                <button
                  type="button"
                  className="award-voting-primary-btn"
                  onClick={loadAward}
                >
                  Try Again
                </button>

                <Link
                  to="/awards"
                  className="award-voting-secondary-btn"
                >
                  Back to Awards
                </Link>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  // =======================================================
  // MAIN PAGE
  // =======================================================

  return (
    <>
      <Navbar />

      <main className="award-voting-page">
        <div className="award-voting-container">

          {/* =============================================
              AWARD HEADER
          ============================================= */}

          <header className="award-voting-header">
            <div className="award-voting-breadcrumb">
              <Link to="/awards">Awards</Link>

              <span>/</span>

              <Link to={returnTo}>
                {award.title || award.name || "Award"}
              </Link>

              <span>/</span>

              <span>Voting</span>
            </div>

            <div className="award-voting-header-content">
              <div>
                <span className="award-voting-eyebrow">
                  JVP AWARDS
                </span>

                <h1>
                  {award.title || award.name}
                </h1>

                <p>
                  {award.description ||
                    "Recognising excellence, leadership and outstanding contributions across our community."}
                </p>
              </div>

              {award.bannerImage && (
                <div className="award-voting-banner">
                  <img
                    src={award.bannerImage}
                    alt={award.title || award.name}
                  />
                </div>
              )}
            </div>
          </header>

          {/* =================================================
              SCREEN ONE: MEMBERSHIP VERIFICATION
          ================================================= */}

          {!votingToken || !member ? (
            <section className="award-verification-screen">

              <div className="award-verification-card">
                <div className="award-verification-icon">
                  <span>🔐</span>
                </div>

                <div className="award-verification-heading">
                  <span className="award-voting-eyebrow">
                    MEMBER ACCESS
                  </span>

                  <h2>Verify Your Membership</h2>

                  <p>
                    Voting is exclusively available to
                    registered and activated JVP members.
                    Enter your registered email address or
                    phone number and account password to
                    continue.
                  </p>
                </div>

                {verificationError && (
                  <div
                    className="award-voting-alert award-voting-alert-error"
                    role="alert"
                  >
                    {verificationError}
                  </div>
                )}

                {verificationStatus && (
                  <div
                    className="award-voting-alert award-voting-alert-success"
                    role="status"
                  >
                    {verificationStatus}
                  </div>
                )}

                <form
                  className="award-verification-form"
                  onSubmit={handleVerifyMember}
                >
                  <div className="award-voting-form-group">
                    <label htmlFor="voter-identifier">
                      Registered Email Address or Phone Number
                    </label>

                    <input
                      id="voter-identifier"
                      type="text"
                      value={identifier}
                      onChange={(event) =>
                        setIdentifier(event.target.value)
                      }
                      placeholder="Enter your email or phone number"
                      autoComplete="username"
                      required
                      disabled={verifying}
                    />

                    <small>
                      Use the email address or phone number
                      registered with your JVP membership.
                    </small>
                  </div>

                  <div className="award-voting-form-group">
                    <label htmlFor="voter-password">
                      Account Password
                    </label>

                    <input
                      id="voter-password"
                      type="password"
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      placeholder="Enter your account password"
                      autoComplete="current-password"
                      required
                      disabled={verifying}
                    />
                  </div>

                  <button
                    type="submit"
                    className="award-voting-primary-btn award-verification-submit"
                    disabled={verifying}
                  >
                    {verifying ? (
                      <>
                        <span className="award-voting-button-spinner" />
                        Verifying Membership...
                      </>
                    ) : (
                      "Verify Membership & Continue"
                    )}
                  </button>
                </form>

                <div className="award-verification-help">
                  <p>
                    Not yet registered as a JVP member?
                  </p>

                  <Link to="/register">
                    Register as a Member
                  </Link>
                </div>

                <div className="award-verification-security">
                  <span>🔒</span>

                  <p>
                    Your account password is used only to
                    verify your membership. Voting is
                    authorised through a secure,
                    award-specific session.
                  </p>
                </div>
              </div>

              <div className="award-verification-back">
                <Link to={returnTo}>
                  ← Back to Award Details
                </Link>
              </div>
            </section>
          ) : (

            /* =================================================
               SCREEN TWO: VERIFIED MEMBER VOTING
            ================================================= */

            <section className="award-voting-screen">

              {/* VERIFIED MEMBER */}

              <div className="award-voting-member-card">
                <div className="award-voting-member-avatar">
                  {member.profilePhoto ? (
                    <img
                      src={member.profilePhoto}
                      alt={getMemberName(member)}
                    />
                  ) : (
                    <span>
                      {getMemberName(member)
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="award-voting-member-details">
                  <span className="award-voting-verified-label">
                    ✓ VERIFIED JVP MEMBER
                  </span>

                  <h3>{getMemberName(member)}</h3>

                  <p>
                    Member No:{" "}
                    {member.memberNumber || "Not available"}
                  </p>

                  {member.county && (
                    <p>{member.county} County</p>
                  )}
                </div>

                <button
                  type="button"
                  className="award-voting-end-session"
                  onClick={handleEndVotingSession}
                >
                  End Session
                </button>
              </div>

              {/* VOTING PROGRESS */}

              <div className="award-voting-progress-card">
                <div className="award-voting-progress-heading">
                  <div>
                    <span className="award-voting-eyebrow">
                      YOUR PARTICIPATION
                    </span>

                    <h3>Voting Progress</h3>
                  </div>

                  <strong>
                    {votedCategories}/{totalCategories}
                  </strong>
                </div>

                <div className="award-voting-progress-track">
                  <div
                    className="award-voting-progress-fill"
                    style={{
                      width: `${votingProgress}%`,
                    }}
                  />
                </div>

                <p>
                  {votedCategories === totalCategories &&
                  totalCategories > 0
                    ? "You have voted in all available categories."
                    : `${votedCategories} of ${totalCategories} categories completed.`}
                </p>

                {historyLoading && (
                  <small>
                    Updating your voting history...
                  </small>
                )}
              </div>

              {/* VOTING FEEDBACK */}

              {voteError && (
                <div
                  className="award-voting-alert award-voting-alert-error"
                  role="alert"
                >
                  {voteError}
                </div>
              )}

              {voteSuccess && (
                <div
                  className="award-voting-alert award-voting-alert-success"
                  role="status"
                >
                  {voteSuccess}
                </div>
              )}

              {/* VOTING AVAILABILITY */}

              {!votingAvailable && (
                <div className="award-voting-alert award-voting-alert-info">
                  {votingAvailabilityMessage}
                </div>
              )}

              {/* CATEGORIES */}

              <div className="award-voting-categories-heading">
                <div>
                  <span className="award-voting-eyebrow">
                    CAST YOUR VOTE
                  </span>

                  <h2>Award Categories</h2>

                  <p>
                    Select your preferred contestant in each
                    category and submit your vote.
                  </p>
                </div>
              </div>

              {categories.length === 0 ? (
                <div className="award-voting-empty">
                  <h3>No Categories Available</h3>

                  <p>
                    There are currently no active categories
                    available for this award.
                  </p>
                </div>
              ) : (
                <div className="award-voting-categories">
                  {categories.map((category) => {
                    const categoryId =
                      getCategoryId(category);

                    const contestants =
                      Array.isArray(category.contestants)
                        ? category.contestants
                        : [];

                    const alreadyVoted =
                      votedCategoryIds.has(
                        String(categoryId)
                      );

                    const selectedContestant =
                      selectedContestants[categoryId];

                    return (
                      <article
                        className={`award-voting-category-card ${
                          alreadyVoted
                            ? "is-voted"
                            : ""
                        }`}
                        key={categoryId}
                      >
                        <div className="award-voting-category-header">
                          <div>
                            <span className="award-voting-category-label">
                              AWARD CATEGORY
                            </span>

                            <h3>{category.name}</h3>

                            {category.description && (
                              <p>
                                {category.description}
                              </p>
                            )}
                          </div>

                          {alreadyVoted && (
                            <span className="award-voting-status voted">
                              ✓ Voted
                            </span>
                          )}

                          {!alreadyVoted &&
                            votingAvailable && (
                              <span className="award-voting-status pending">
                                Awaiting Vote
                              </span>
                            )}
                        </div>

                        {contestants.length === 0 ? (
                          <div className="award-voting-empty-contestants">
                            No contestants are currently
                            available in this category.
                          </div>
                        ) : (
                          <div className="award-voting-contestants">
                            {contestants.map((contestant) => {
                              const contestantId =
                                getContestantId(contestant);

                              const isSelected =
                                String(selectedContestant) ===
                                String(contestantId);

                              return (
                                <button
                                  type="button"
                                  key={contestantId}
                                  className={`award-voting-contestant ${
                                    isSelected
                                      ? "selected"
                                      : ""
                                  } ${
                                    alreadyVoted
                                      ? "disabled"
                                      : ""
                                  }`}
                                  onClick={() =>
                                    handleSelectContestant(
                                      categoryId,
                                      contestantId
                                    )
                                  }
                                  disabled={
                                    alreadyVoted ||
                                    !votingAvailable ||
                                    submittingCategory !== ""
                                  }
                                  aria-pressed={isSelected}
                                >
                                  <div className="award-voting-contestant-image">
                                    {contestant.profilePhoto ||
                                    contestant.photo ||
                                    contestant.image ? (
                                      <img
                                        src={
                                          contestant.profilePhoto ||
                                          contestant.photo ||
                                          contestant.image
                                        }
                                        alt={getContestantName(
                                          contestant
                                        )}
                                      />
                                    ) : (
                                      <span>
                                        {getContestantName(
                                          contestant
                                        )
                                          .charAt(0)
                                          .toUpperCase()}
                                      </span>
                                    )}
                                  </div>

                                  <div className="award-voting-contestant-info">
                                    <h4>
                                      {getContestantName(
                                        contestant
                                      )}
                                    </h4>

                                    {contestant.title && (
                                      <p>
                                        {contestant.title}
                                      </p>
                                    )}

                                    {contestant.description && (
                                      <small>
                                        {contestant.description}
                                      </small>
                                    )}
                                  </div>

                                  <span className="award-voting-select-indicator">
                                    {alreadyVoted
                                      ? "✓"
                                      : isSelected
                                        ? "✓"
                                        : ""}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {!alreadyVoted &&
                          contestants.length > 0 && (
                            <div className="award-voting-category-actions">
                              <button
                                type="button"
                                className="award-voting-submit-btn"
                                onClick={() =>
                                  handleCastVote(categoryId)
                                }
                                disabled={
                                  !selectedContestant ||
                                  !votingAvailable ||
                                  submittingCategory !== ""
                                }
                              >
                                {submittingCategory ===
                                categoryId ? (
                                  <>
                                    <span className="award-voting-button-spinner" />
                                    Submitting Vote...
                                  </>
                                ) : (
                                  "Submit Vote"
                                )}
                              </button>
                            </div>
                          )}

                        {alreadyVoted && (
                          <div className="award-voting-recorded">
                            <span>✓</span>

                            Your vote in this category has
                            already been recorded.
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {/* VOTING HISTORY STATUS */}

              <div className="award-voting-history-note">
                <p>
                  <strong>One vote per category.</strong>{" "}
                  Once submitted, your vote is recorded and
                  cannot be changed.
                </p>
              </div>

              {/* POST-VOTING NAVIGATION */}

              <div className="award-voting-dashboard-option">
                <div>
                  <h3>Thank you for participating!</h3>

                  <p>
                    Your participation helps recognise
                    outstanding leadership and contributions
                    across our community.
                  </p>
                </div>

                <div className="award-voting-navigation-links">
                  <button
                    type="button"
                    className="award-voting-dashboard-btn"
                    onClick={handleAccessDashboard}
                    disabled={authLoading}
                  >
                    {authLoading
                      ? "Checking Account..."
                      : "Access Dashboard"}
                  </button>

                  <Link
                    to={`/awards/${awardId}/results`}
                    className="award-voting-results-btn"
                  >
                    See Live Results
                  </Link>
                </div>
              </div>

              {/* FOOTER */}

              <div className="award-voting-footer">
                <p>
                  Thank you for taking part in the JVP Awards.
                </p>

                <Link to={returnTo}>
                  Back to Award Details
                </Link>
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
