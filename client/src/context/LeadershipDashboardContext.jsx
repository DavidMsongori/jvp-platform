
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import leaderService from "../services/leader.service";

const LeadershipDashboardContext = createContext(null);

const DEFAULT_FILTERS = {
  page: 1,
  limit: 20,
  search: "",
  membershipStatus: "",
  membershipType: "",
  sort: "-createdAt",
};

export function LeadershipDashboardProvider({ children }) {
  const [summary, setSummary] = useState(null);
  const [distribution, setDistribution] = useState(null);
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [leadership, setLeadership] = useState(null);
  const [jurisdiction, setJurisdiction] = useState(null);
  const [view, setView] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const loadDashboard = useCallback(async (currentFilters) => {
    try {
      setLoading(true);
      setError(null);

      const response =
        await leaderService.getLeadershipDashboard(currentFilters);

      const data = response?.data || {};

      setSummary(data.summary || null);
      setDistribution(data.distribution || null);
      setMembers(Array.isArray(data.members) ? data.members : []);
      setPagination(data.pagination || null);

      setLeadership(data.leadership || null);
      setJurisdiction(data.jurisdiction || null);
      setView(data.view || null);
    } catch (err) {
      console.error("Leadership dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load leadership dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDashboard(filters);
    }, 300);

    return () => clearTimeout(timer);
  }, [filters, loadDashboard]);

  const updateFilters = useCallback((updates) => {
    setFilters((previous) => ({
      ...previous,
      ...updates,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ ...DEFAULT_FILTERS });
  }, []);

  const reloadDashboard = useCallback(() => {
    loadDashboard(filters);
  }, [filters, loadDashboard]);

  const value = useMemo(
    () => ({
      summary,
      distribution,
      members,
      pagination,

      leadership,
      jurisdiction,
      view,

      loading,
      error,
      filters,

      updateFilters,
      resetFilters,
      reloadDashboard,
    }),
    [
      summary,
      distribution,
      members,
      pagination,
      leadership,
      jurisdiction,
      view,
      loading,
      error,
      filters,
      updateFilters,
      resetFilters,
      reloadDashboard,
    ]
  );

  return (
    <LeadershipDashboardContext.Provider value={value}>
      {children}
    </LeadershipDashboardContext.Provider>
  );
}

export function useLeadershipDashboard() {
  const context = useContext(LeadershipDashboardContext);

  if (!context) {
    throw new Error(
      "useLeadershipDashboard must be used inside LeadershipDashboardProvider."
    );
  }

  return context;
}

export default LeadershipDashboardContext;
