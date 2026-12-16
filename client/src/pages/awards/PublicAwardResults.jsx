
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Link, useParams } from "react-router-dom";

import {
  getPublicLiveAwardResults,
} from "../../services/awardService";

import "./PublicAwardResults.css";

/* =========================================================
   CONFIGURATION
========================================================= */

const REFRESH_INTERVAL = 10000;

/* =========================================================
   HELPERS
========================================================= */

const formatNumber = (value = 0) =>
  new Intl.NumberFormat("en-KE").format(value);

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getVotingStatus = (voting, awardStatus) => {
  if (awardStatus === "closed") {
    return {
      label: "Voting Closed",
      className: "par-status-closed",
    };
  }

  if (voting?.enabled) {
    return {
      label: "Live Voting",
      className: "par-status-live",
    };
  }

  return {
    label: "Voting Paused",
    className: "par-status-paused",
  };
};

/* =========================================================
   PUBLIC AWARD RESULTS
========================================================= */

const PublicAwardResults = () => {
  const { awardId } = useParams();

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const resultsRef = useRef(null);
  const fetchingRef = useRef(false);
  const mountedRef = useRef(false);

  /* -------------------------------------------------------
     FETCH LIVE RESULTS
  ------------------------------------------------------- */

  const fetchResults = useCallback(
    async (background = false) => {
      if (fetchingRef.current) return;

      fetchingRef.current = true;

      try {
        if (!background) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const response =
          await getPublicLiveAwardResults(awardId);

        if (!response?.success || !response?.data) {
          throw new Error(
            response?.message ||
              "Unable to retrieve live award results."
          );
        }

        if (!mountedRef.current) return;

        resultsRef.current = response.data;

        setResults(response.data);
        setError("");
      } catch (err) {
        console.error(
          "Public live results error:",
          err
        );

        if (!mountedRef.current) return;

        if (!resultsRef.current) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load award results."
          );
        } else if (!background) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load award results."
          );
        }
      } finally {
        fetchingRef.current = false;

        if (mountedRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [awardId]
  );

  /* -------------------------------------------------------
     INITIAL LOAD + STABLE AUTOMATIC REFRESH
  ------------------------------------------------------- */

  useEffect(() => {
    mountedRef.current = true;

    resultsRef.current = null;
    fetchingRef.current = false;

    setResults(null);
    setLoading(true);
    setRefreshing(false);
    setError("");

    fetchResults();

    const interval = setInterval(() => {
      fetchResults(true);
    }, REFRESH_INTERVAL);

    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };
  }, [fetchResults]);

  /* -------------------------------------------------------
     LOADING STATE
  ------------------------------------------------------- */

  if (loading) {
    return (
      <main className="par-page">
        <div className="par-loading">
          <div className="par-spinner" />

          <h2>Loading Live Results</h2>

          <p>
            Retrieving the latest voting statistics...
          </p>
        </div>
      </main>
    );
  }

  /* -------------------------------------------------------
     ERROR STATE
  ------------------------------------------------------- */

  if (error && !results) {
    return (
      <main className="par-page">
        <section className="par-error">
          <div className="par-error-icon">!</div>

          <h2>Results Unavailable</h2>

          <p>{error}</p>

          <button
            type="button"
            className="par-retry-btn"
            onClick={() => fetchResults()}
          >
            Try Again
          </button>

          <Link to="/awards" className="par-back-link">
            Back to Awards
          </Link>
        </section>
      </main>
    );
  }

  if (!results) return null;

  const {
    award,
    voting,
    summary,
    categories = [],
    lastUpdatedAt,
  } = results;

  const votingStatus = getVotingStatus(
    voting,
    award?.status
  );

  return (
    <main className="par-page">
      {/* =================================================
          HERO
      ================================================= */}

      <section className="par-hero">
        <div className="par-hero-overlay" />

        <div className="par-hero-content">
          <Link to="/awards" className="par-back-link">
            <span>←</span> Back to Awards
          </Link>

          <div className="par-hero-label">
            JVP AWARDS {award?.year || ""}
          </div>

          <h1>
            {award?.title || "Award Results"}
          </h1>

          <p>
            Follow the latest voting standings and
            category rankings.
          </p>

          <div className="par-hero-status">
            <span
              className={`par-status-badge ${votingStatus.className}`}
            >
              {votingStatus.className ===
                "par-status-live" && (
                <span className="par-live-dot" />
              )}

              {votingStatus.label}
            </span>

            <span className="par-refresh-indicator">
              {refreshing ? (
                <>
                  <span className="par-refresh-spinner" />
                  Updating results...
                </>
              ) : (
                <>
                  <span className="par-refresh-dot" />
                  Auto-updating every 10 seconds
                </>
              )}
            </span>
          </div>
        </div>
      </section>

      {/* =================================================
          RESULTS CONTENT
      ================================================= */}

      <section className="par-content">
        {/* SUMMARY */}

        <div className="par-summary-grid">
          <article className="par-summary-card">
            <div className="par-summary-icon">
              <span>↗</span>
            </div>

            <div>
              <span className="par-summary-label">
                Total Votes
              </span>

              <strong>
                {formatNumber(summary?.totalVotes)}
              </strong>
            </div>
          </article>

          <article className="par-summary-card">
            <div className="par-summary-icon">
              <span>▦</span>
            </div>

            <div>
              <span className="par-summary-label">
                Categories
              </span>

              <strong>
                {formatNumber(summary?.totalCategories)}
              </strong>
            </div>
          </article>

          <article className="par-summary-card">
            <div className="par-summary-icon">
              <span>♙</span>
            </div>

            <div>
              <span className="par-summary-label">
                Contestants
              </span>

              <strong>
                {formatNumber(summary?.totalContestants)}
              </strong>
            </div>
          </article>
        </div>

        {/* RESULTS HEADER */}

        <div className="par-section-heading">
          <div>
            <span className="par-section-eyebrow">
              LIVE STANDINGS
            </span>

            <h2>Category Results</h2>

            <p>
              Contestants are ranked according to
              votes received in each category.
            </p>
          </div>

          <div className="par-last-updated">
            <span>Last updated</span>

            <strong>
              {formatDate(lastUpdatedAt)}
            </strong>
          </div>
        </div>

        {/* TEMPORARY REFRESH ERROR */}

        {error && (
          <div className="par-refresh-warning">
            Unable to refresh results. Showing the
            latest successfully retrieved standings.
          </div>
        )}

        {/* CATEGORY RESULTS */}

        {categories.length > 0 ? (
          <div className="par-category-list">
            {categories.map((category) => {
              const contestants =
                category.contestants || [];

              return (
                <article
                  className="par-category-card"
                  key={category.id}
                >
                  {/* CATEGORY HEADER */}

                  <div className="par-category-header">
                    <div className="par-category-title">
                      <div className="par-category-icon">
                        {category.icon || "🏆"}
                      </div>

                      <div>
                        <span className="par-category-label">
                          AWARD CATEGORY
                        </span>

                        <h3>{category.name}</h3>

                        <p>
                          {formatNumber(
                            category.totalVotes
                          )}{" "}
                          votes recorded
                        </p>
                      </div>
                    </div>

                    <div className="par-category-total">
                      <strong>
                        {formatNumber(
                          category.totalVotes
                        )}
                      </strong>

                      <span>Total Votes</span>
                    </div>
                  </div>

                  {/* CONTESTANTS */}

                  <div className="par-contestant-list">
                    {contestants.length > 0 ? (
                      contestants.map(
                        (contestant, index) => {
                          const isLeading =
                            contestant.isLeading;

                          const rank =
                            contestant.rank || index + 1;

                          return (
                            <div
                              className={`par-contestant ${
                                isLeading
                                  ? "par-contestant-leading"
                                  : ""
                              }`}
                              key={contestant.id}
                            >
                              {/* RANK */}

                              <div className="par-rank">
                                {rank === 1
                                  ? "1st"
                                  : rank === 2
                                  ? "2nd"
                                  : rank === 3
                                  ? "3rd"
                                  : `${rank}th`}
                              </div>

                              {/* PROFILE */}

                              <div className="par-contestant-photo">
                                {contestant.profilePhoto ? (
                                  <img
                                    src={
                                      contestant.profilePhoto
                                    }
                                    alt={
                                      contestant.fullName
                                    }
                                  />
                                ) : (
                                  <span>
                                    {contestant.fullName
                                      ?.charAt(0)
                                      ?.toUpperCase() || "?"}
                                  </span>
                                )}
                              </div>

                              {/* NAME */}

                              <div className="par-contestant-info">
                                <div className="par-contestant-name">
                                  <h4>
                                    {contestant.fullName}
                                  </h4>

                                  {isLeading && (
                                    <span className="par-leading-badge">
                                      Leading
                                    </span>
                                  )}
                                </div>

                                <span className="par-contestant-meta">
                                  {contestant.position ||
                                    contestant.county ||
                                    "Contestant"}
                                </span>

                                {/* VOTE BAR */}

                                <div className="par-progress-track">
                                  <div
                                    className="par-progress-fill"
                                    style={{
                                      width: `${Math.min(
                                        contestant.voteShare || 0,
                                        100
                                      )}%`,
                                    }}
                                  />
                                </div>
                              </div>

                              {/* VOTES */}

                              <div className="par-vote-result">
                                <strong>
                                  {formatNumber(
                                    contestant.votes
                                  )}
                                </strong>

                                <span>Votes</span>

                                <small>
                                  {contestant.voteShare || 0}%
                                </small>
                              </div>
                            </div>
                          );
                        }
                      )
                    ) : (
                      <div className="par-empty-category">
                        No active contestants in this
                        category.
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="par-empty-results">
            <div>🏆</div>

            <h3>No Results Available</h3>

            <p>
              There are currently no active categories
              or voting results to display.
            </p>
          </div>
        )}

        {/* FOOTER NOTE */}

        <div className="par-results-note">
          <span>ⓘ</span>

          <p>
            These standings are automatically updated
            using recorded votes. Rankings may change
            while voting remains open. A leading
            contestant is not necessarily the final
            winner until voting officially closes.
          </p>
        </div>
      </section>
    </main>
  );
};

export default PublicAwardResults;
