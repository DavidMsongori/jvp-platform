import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";

import { getActivityLogs } from "../../services/admin.service";
import "./ActivityLogs.css";

const PAGE_SIZE = 20;

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatLabel = (value) => {
  if (!value) return "—";

  return String(value)
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getStatusIcon = (status) => {
  switch (status) {
    case "success":
      return <CheckCircle2 size={15} />;

    case "warning":
      return <AlertTriangle size={15} />;

    case "failed":
      return <XCircle size={15} />;

    default:
      return <Activity size={15} />;
  }
};

function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({
    totalLogs: 0,
    todayLogs: 0,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    action: "",
    startDate: "",
    endDate: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchActivityLogs = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: PAGE_SIZE,
        sortBy: "createdAt",
        order: "desc",
      };

      if (filters.search.trim()) {
        params.search = filters.search.trim();
      }

      if (filters.action.trim()) {
        params.action = filters.action.trim();
      }

      if (filters.startDate) {
        params.startDate = filters.startDate;
      }

      if (filters.endDate) {
        params.endDate = filters.endDate;
      }

      const response = await getActivityLogs(params);

      // The controller returns { success, message, data }.
      const result = response?.data ?? response;

      setLogs(Array.isArray(result?.logs) ? result.logs : []);

      setSummary({
        totalLogs: result?.summary?.totalLogs ?? 0,
        todayLogs: result?.summary?.todayLogs ?? 0,
      });

      setPagination({
        page: result?.pagination?.page ?? page,
        limit: result?.pagination?.limit ?? PAGE_SIZE,
        total: result?.pagination?.total ?? 0,
        totalPages: result?.pagination?.totalPages ?? 0,
        hasNextPage: result?.pagination?.hasNextPage ?? false,
        hasPreviousPage:
          result?.pagination?.hasPreviousPage ?? false,
      });
    } catch (err) {
      console.error("Failed to load activity logs:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load activity logs. Please try again."
      );

      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchActivityLogs(1);
  }, [fetchActivityLogs]);

  const handleSearch = (event) => {
    event.preventDefault();

    setFilters((current) => ({
      ...current,
      search: searchInput,
    }));
  };

  const handleFilterChange = (field, value) => {
    setFilters((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const clearFilters = () => {
    setSearchInput("");

    setFilters({
      search: "",
      action: "",
      startDate: "",
      endDate: "",
    });
  };

  const handleRefresh = () => {
    fetchActivityLogs(pagination.page);
  };

  const handlePrevious = () => {
    if (pagination.hasPreviousPage) {
      fetchActivityLogs(pagination.page - 1);
    }
  };

  const handleNext = () => {
    if (pagination.hasNextPage) {
      fetchActivityLogs(pagination.page + 1);
    }
  };

  return (
    <div className="activity-logs-page">
      <div className="activity-logs-header">
        <div>
          <div className="activity-logs-eyebrow">
            ADMINISTRATION / SYSTEM MONITORING
          </div>

          <h1>Activity Logs</h1>

          <p>
            Monitor administrative actions and track activity
            across the JVP Connect platform.
          </p>
        </div>

        <button
          type="button"
          className="activity-refresh-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "activity-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <section className="activity-summary">
        <div className="activity-summary-card">
          <div className="activity-summary-icon total">
            <Activity size={21} />
          </div>

          <div>
            <span>Total Activity Logs</span>
            <strong>
              {Number(summary.totalLogs).toLocaleString()}
            </strong>
            <small>Recorded platform activity</small>
          </div>
        </div>

        <div className="activity-summary-card">
          <div className="activity-summary-icon today">
            <Clock3 size={21} />
          </div>

          <div>
            <span>Today's Activity</span>
            <strong>
              {Number(summary.todayLogs).toLocaleString()}
            </strong>
            <small>Activities recorded today</small>
          </div>
        </div>
      </section>

      {/* FILTERS */}
      <section className="activity-filter-card">
        <div className="activity-filter-heading">
          <div>
            <h2>Activity Records</h2>
            <p>Search and filter recorded platform activity.</p>
          </div>

          <span className="activity-record-count">
            {pagination.total.toLocaleString()} records
          </span>
        </div>

        <form
          className="activity-filter-form"
          onSubmit={handleSearch}
        >
          <div className="activity-search-field">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search actions or descriptions..."
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
            />
          </div>

          <input
            type="text"
            placeholder="Filter by exact action"
            value={filters.action}
            onChange={(event) =>
              handleFilterChange("action", event.target.value)
            }
          />

          <label className="activity-date-field">
            <span>From</span>
            <input
              type="date"
              value={filters.startDate}
              onChange={(event) =>
                handleFilterChange("startDate", event.target.value)
              }
            />
          </label>

          <label className="activity-date-field">
            <span>To</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(event) =>
                handleFilterChange("endDate", event.target.value)
              }
            />
          </label>

          <button
            type="submit"
            className="activity-apply-btn"
          >
            <Search size={15} />
            Search
          </button>

          <button
            type="button"
            className="activity-clear-btn"
            onClick={clearFilters}
          >
            Clear
          </button>
        </form>
      </section>

      {/* TABLE */}
      <section className="activity-table-card">
        {error && (
          <div className="activity-error">
            <AlertTriangle size={18} />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => fetchActivityLogs(pagination.page)}
            >
              Try again
            </button>
          </div>
        )}

        <div className="activity-table-wrapper">
          <table className="activity-table">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Performed By</th>
                <th>Module</th>
                <th>Target</th>
                <th>Status</th>
                <th>Date & Time</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="activity-table-message">
                    <RefreshCw
                      size={20}
                      className="activity-spin"
                    />
                    <span>Loading activity logs...</span>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="activity-table-message">
                    <Activity size={25} />
                    <strong>No activity logs found</strong>
                    <span>
                      Try adjusting your search or filters.
                    </span>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <div className="activity-description">
                        <strong>
                          {log.title || formatLabel(log.action)}
                        </strong>

                        <span>
                          {log.description || "No description provided"}
                        </span>

                        <small>
                          Action: {formatLabel(log.action)}
                        </small>
                      </div>
                    </td>

                    <td>
                      <div className="activity-actor">
                        <strong>
                          {log.user?.email || "System"}
                        </strong>

                        {log.user?.role && (
                          <span>
                            {formatLabel(log.user.role)}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="activity-module">
                        {formatLabel(log.module)}
                      </span>
                    </td>

                    <td>
                      <div className="activity-target">
                        <strong>
                          {formatLabel(log.targetType)}
                        </strong>

                        {log.targetId && (
                          <small>
                            {String(log.targetId).slice(-8)}
                          </small>
                        )}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`activity-status ${
                          log.status || "success"
                        }`}
                      >
                        {getStatusIcon(log.status)}
                        {formatLabel(log.status || "success")}
                      </span>
                    </td>

                    <td className="activity-date">
                      {formatDate(log.createdAt || log.date)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="activity-pagination">
          <span>
            Showing{" "}
            {pagination.total === 0
              ? 0
              : (pagination.page - 1) * pagination.limit + 1}
            {" "}to{" "}
            {Math.min(
              pagination.page * pagination.limit,
              pagination.total
            )}
            {" "}of {pagination.total.toLocaleString()} records
          </span>

          <div className="activity-pagination-controls">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={!pagination.hasPreviousPage || loading}
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span>
              Page {pagination.page} of{" "}
              {Math.max(pagination.totalPages, 1)}
            </span>

            <button
              type="button"
              onClick={handleNext}
              disabled={!pagination.hasNextPage || loading}
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ActivityLogs;