
import { useLeadershipDashboard } from "../../context/LeadershipDashboardContext";

import LeadershipDistributionChart from "../../components/leadership/LeadershipDistributionChart";
import LeadershipMembersTable from "../../components/leadership/LeadershipMembersTable";

import "./LeadershipMembers.css";

function LeadershipMembers() {
  const {
    summary,
    distribution,
    members,
    pagination,
    filters,
    view,
    loading,
    error,
    updateFilters,
  } = useLeadershipDashboard();

  return (
    <div className="leadership-members-page">
      <div className="page-header">
        <div>
          <h1>{view?.pageTitle || "Leadership Members"}</h1>
          <p>
            {view?.pageDescription ||
              "View records within your leadership jurisdiction."}
          </p>
        </div>

        <div className="member-count">
          <span>{view?.countLabel || "Total Records"}</span>
          <h2>
            {(summary?.totalMembers ?? 0).toLocaleString()}
          </h2>
        </div>
      </div>

      {error && (
        <div className="members-error">
          {error}
        </div>
      )}

      <div className="members-toolbar">
        <input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={(event) =>
            updateFilters({
              page: 1,
              search: event.target.value,
            })
          }
        />

        {!view?.hideMembershipFilters && (
          <>
            <select
              value={filters.membershipStatus}
              onChange={(event) =>
                updateFilters({
                  page: 1,
                  membershipStatus: event.target.value,
                })
              }
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending_payment">Pending Payment</option>
              <option value="expired">Expired</option>
            </select>

            <select
              value={filters.membershipType}
              onChange={(event) =>
                updateFilters({
                  page: 1,
                  membershipType: event.target.value,
                })
              }
            >
              <option value="">All Types</option>
              <option value="member">Member</option>
              <option value="leadership">Leadership</option>
            </select>
          </>
        )}
      </div>

      {distribution && (
        <LeadershipDistributionChart
          distribution={distribution}
          view={view}
        />
      )}

      <LeadershipMembersTable
        members={members}
        loading={loading}
        view={view}
      />

      {pagination && pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={!pagination.hasPreviousPage}
            onClick={() =>
              updateFilters({
                page: pagination.page - 1,
              })
            }
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            disabled={!pagination.hasNextPage}
            onClick={() =>
              updateFilters({
                page: pagination.page + 1,
              })
            }
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default LeadershipMembers;
