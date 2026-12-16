
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  FaArrowLeft,
  FaSyncAlt,
  FaTrophy,
  FaUsers,
  FaVoteYea,
  FaLayerGroup,
  FaClock,
  FaCrown,
  FaMedal,
  FaChartBar,
  FaExclamationCircle,
} from "react-icons/fa";

import { getAdminLiveAwardResults } from "../../../services/awardService";

import "./AwardResults.css";

const REFRESH_INTERVAL = 10000;

const formatNumber = (value = 0) =>
  new Intl.NumberFormat("en-KE").format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "AC";

const getVotingStatus = (award, voting) => {
  if (award?.status === "draft") {
    return {
      label: "Draft",
      className: "ar-status-draft",
    };
  }

  if (award?.status === "closed") {
    return {
      label: "Voting Closed",
      className: "ar-status-closed",
    };
  }

  if (voting?.enabled) {
    return {
      label: "Live Voting",
      className: "ar-status-live",
    };
  }

  return {
    label: "Voting Paused",
    className: "ar-status-paused",
  };
};

const getOfficialWinner = (contestants, votingClosed) => {
  if (!votingClosed || !contestants?.length) {
    return null;
  }

  const highestVotes = Math.max(
    ...contestants.map((contestant) => contestant.votes || 0)
  );

  if (highestVotes === 0) {
    return null;
  }

  const leaders = contestants.filter(
    (contestant) => (contestant.votes || 0) === highestVotes
  );

  return leaders.length === 1 ? leaders[0] : null;
};

const AwardResults = () => {
  const { awardId } = useParams();

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchResults = useCallback(
    async (silent = false) => {
      if (!awardId) {
        setError("Award ID is missing.");
        setLoading(false);
        return;
      }

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const response = await getAdminLiveAwardResults(awardId);

        if (!response?.success || !response?.data) {
          throw new Error(
            response?.message || "Unable to retrieve live award results."
          );
        }

        setResults(response.data);
        setError("");
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to retrieve live award results."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [awardId]
  );

  useEffect(() => {
    fetchResults();

    const interval = setInterval(() => {
      fetchResults(true);
    }, REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, [fetchResults]);

  const award = results?.award || {};
  const voting = results?.voting || {};
  const summary = results?.summary || {};
  const categories = results?.categories || [];

  const votingStatus = getVotingStatus(award, voting);

  const handleManualRefresh = () => {
    fetchResults(true);
  };

  if (loading && !results) {
    return (
      <div className="award-results-page">
        <div className="ar-loading">
          <div className="ar-spinner" />
          <h2>Loading live results</h2>
          <p>Retrieving the latest voting statistics...</p>
        </div>
      </div>
    );
  }

  if (error && !results) {
    return (
      <div className="award-results-page">
        <div className="ar-error-state">
          <FaExclamationCircle />

          <h2>Unable to load award results</h2>

          <p>{error}</p>

          <button
            type="button"
            className="ar-primary-button"
            onClick={() => fetchResults()}
          >
            <FaSyncAlt />
            Try Again
          </button>

          <Link to="/admin/awards" className="ar-back-link">
            <FaArrowLeft />
            Back to Award Management
          </Link>
        </div>
      </div>
    );
  }

  const votingClosed = award.status === "closed";

  return (
    <div className="award-results-page">
      {/* PAGE HEADER */}
      <div className="ar-page-header">
        <div className="ar-header-left">
          <Link to="/admin/awards" className="ar-back-button">
            <FaArrowLeft />
            <span>Back to Awards</span>
          </Link>

          <div className="ar-heading">
            <span className="ar-eyebrow">AWARDS MANAGEMENT</span>

            <h1>Live Results</h1>

            <p>
              Monitor voting activity and contestant standings in real time.
            </p>
          </div>
        </div>

        <div className="ar-header-actions">
          <span className={`ar-status-badge ${votingStatus.className}`}>
            <span className="ar-status-dot" />
            {votingStatus.label}
          </span>

          <button
            type="button"
            className="ar-refresh-button"
            onClick={handleManualRefresh}
            disabled={refreshing}
          >
            <FaSyncAlt className={refreshing ? "ar-spinning" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="ar-inline-error">
          <FaExclamationCircle />
          <span>{error} Showing the last successfully retrieved results.</span>
        </div>
      )}

      {/* AWARD INFORMATION */}
      <section className="ar-award-banner">
        <div className="ar-award-banner-icon">
          <FaTrophy />
        </div>

        <div className="ar-award-banner-content">
          <span className="ar-section-label">CURRENT AWARD EVENT</span>

          <h2>{award.title || "Award Event"}</h2>

          <p>
            {award.year || "Year not specified"} Award Results
          </p>
        </div>

        <div className="ar-award-banner-meta">
          <span>Voting Opens</span>
          <strong>{formatDate(voting.opensAt)}</strong>

          <span>Voting Closes</span>
          <strong>{formatDate(voting.closesAt)}</strong>
        </div>
      </section>

      {/* SUMMARY STATISTICS */}
      <section className="ar-stat-grid">
        <div className="ar-stat-card">
          <div className="ar-stat-icon ar-stat-blue">
            <FaVoteYea />
          </div>

          <div>
            <span>Total Votes Cast</span>
            <strong>{formatNumber(summary.totalVotes)}</strong>
            <small>Across all active categories</small>
          </div>
        </div>

        <div className="ar-stat-card">
          <div className="ar-stat-icon ar-stat-gold">
            <FaLayerGroup />
          </div>

          <div>
            <span>Active Categories</span>
            <strong>{formatNumber(summary.totalCategories)}</strong>
            <small>Categories being monitored</small>
          </div>
        </div>

        <div className="ar-stat-card">
          <div className="ar-stat-icon ar-stat-purple">
            <FaUsers />
          </div>

          <div>
            <span>Total Contestants</span>
            <strong>{formatNumber(summary.totalContestants)}</strong>
            <small>Active contestants</small>
          </div>
        </div>

        <div className="ar-stat-card">
          <div className="ar-stat-icon ar-stat-green">
            <FaChartBar />
          </div>

          <div>
            <span>Results Status</span>
            <strong className="ar-stat-status">
              {votingClosed ? "Finalising" : "Live"}
            </strong>
            <small>
              {votingClosed
                ? "Voting has ended"
                : "Automatically updated"}
            </small>
          </div>
        </div>
      </section>

      {/* RESULTS INFORMATION */}
      <div className="ar-results-toolbar">
        <div>
          <h2>Category Standings</h2>
          <p>
            Contestants are ranked according to their recorded votes.
          </p>
        </div>

        <div className="ar-update-information">
          <FaClock />
          <span>
            Last vote: {formatDate(summary.lastVoteAt)}
          </span>
        </div>
      </div>

      {/* CATEGORY RESULTS */}
      <section className="ar-category-list">
        {categories.length === 0 ? (
          <div className="ar-empty-state">
            <FaLayerGroup />

            <h3>No active categories</h3>

            <p>
              There are currently no active categories with results to display.
            </p>
          </div>
        ) : (
          categories.map((category) => {
            const officialWinner = getOfficialWinner(
              category.contestants || [],
              votingClosed
            );

            return (
              <article
                className="ar-category-card"
                key={category.id}
              >
                <div className="ar-category-header">
                  <div className="ar-category-title">
                    <div className="ar-category-icon">
                      {category.icon || <FaTrophy />}
                    </div>

                    <div>
                      <span className="ar-category-label">
                        AWARD CATEGORY
                      </span>

                      <h3>{category.name}</h3>

                      <p>
                        {formatNumber(category.contestants?.length || 0)}{" "}
                        contestants
                      </p>
                    </div>
                  </div>

                  <div className="ar-category-votes">
                    <strong>{formatNumber(category.totalVotes)}</strong>
                    <span>Total Votes</span>
                  </div>
                </div>

                <div className="ar-contestants">
                  {!category.contestants?.length ? (
                    <div className="ar-category-empty">
                      No active contestants in this category.
                    </div>
                  ) : (
                    category.contestants.map((contestant) => {
                      const isOfficialWinner =
                        officialWinner?.id === contestant.id;

                      const isLeading =
                        !votingClosed &&
                        contestant.votes > 0 &&
                        contestant.rank === 1;

                      const isTied =
                        contestant.votes > 0 &&
                        category.contestants.filter(
                          (item) => item.votes === contestant.votes
                        ).length > 1;

                      return (
                        <div
                          className={`ar-contestant-row ${
                            isOfficialWinner ? "ar-winner-row" : ""
                          }`}
                          key={contestant.id}
                        >
                          <div className="ar-contestant-rank">
                            {contestant.rank === 1 && contestant.votes > 0 ? (
                              <FaCrown />
                            ) : contestant.rank <= 3 &&
                              contestant.votes > 0 ? (
                              <FaMedal />
                            ) : (
                              <span>#{contestant.rank}</span>
                            )}
                          </div>

                          <div className="ar-contestant-profile">
                            {contestant.profilePhoto ? (
                              <img
                                src={contestant.profilePhoto}
                                alt={contestant.fullName}
                                className="ar-contestant-photo"
                              />
                            ) : (
                              <div className="ar-contestant-initials">
                                {getInitials(contestant.fullName)}
                              </div>
                            )}

                            <div className="ar-contestant-details">
                              <strong>{contestant.fullName}</strong>

                              <span>
                                {[contestant.position, contestant.county]
                                  .filter(Boolean)
                                  .join(" • ") || "Contestant"}
                              </span>
                            </div>
                          </div>

                          <div className="ar-contestant-progress">
                            <div className="ar-progress-track">
                              <div
                                className="ar-progress-fill"
                                style={{
                                  width: `${Math.min(
                                    Math.max(contestant.voteShare || 0, 0),
                                    100
                                  )}%`,
                                }}
                              />
                            </div>

                            <span>
                              {(contestant.voteShare || 0).toFixed(2)}%
                            </span>
                          </div>

                          <div className="ar-contestant-votes">
                            <strong>
                              {formatNumber(contestant.votes)}
                            </strong>

                            <span>Votes</span>
                          </div>

                          <div className="ar-contestant-indicator">
                            {isOfficialWinner ? (
                              <span className="ar-winner-badge">
                                <FaTrophy />
                                Winner
                              </span>
                            ) : isTied && contestant.votes > 0 ? (
                              <span className="ar-tied-badge">
                                Tied
                              </span>
                            ) : isLeading ? (
                              <span className="ar-leading-badge">
                                <FaCrown />
                                Leading
                              </span>
                            ) : null}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {votingClosed && !officialWinner && (
                  <div className="ar-category-footer ar-tie-notice">
                    No unique winner can be identified from the current
                    standings. Review this category before declaring a result.
                  </div>
                )}

                {officialWinner && (
                  <div className="ar-category-footer ar-winner-notice">
                    <FaTrophy />
                    Official leading contestant: {officialWinner.fullName}
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>

      {/* FOOTER INFORMATION */}
      <div className="ar-live-footer">
        <div className="ar-live-footer-indicator">
          <span className="ar-live-pulse" />
          <strong>
            {votingClosed ? "Voting has closed" : "Live results monitoring"}
          </strong>
        </div>

        <p>
          Last data refresh: {formatDate(results?.lastUpdatedAt)}
        </p>

        <span>Automatic refresh every 10 seconds</span>
      </div>
    </div>
  );
};

export default AwardResults;
