
import "./LeadershipMembersTable.css";

const formatLabel = (value) => {
  if (!value) return "Not specified";

  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getMemberName = (member) => {
  return [
    member.firstName,
    member.middleName,
    member.lastName,
  ]
    .filter(Boolean)
    .join(" ") || "Unnamed Member";
};

function LeadershipMembersTable({
  members = [],
  loading = false,
  onView,
  view,
}) {
  const directoryTitle =
    view?.directoryTitle || "Membership Directory";

  const directoryDescription =
    view?.directoryDescription ||
    "View records within your leadership jurisdiction.";

  const showLeadershipPosition =
    Boolean(view?.showLeadershipPosition);

  if (loading) {
    return (
      <div className="members-table-card">
        <div className="members-table-header">
          <div>
            <h3>{directoryTitle}</h3>
            <p>Loading records...</p>
          </div>
        </div>

        <div className="members-table-loading">
          <span className="table-spinner" />
          <p>Fetching records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="members-table-card">
      <div className="members-table-header">
        <div>
          <h3>{directoryTitle}</h3>
          <p>{directoryDescription}</p>
        </div>

        <div className="members-table-count">
          <span>{members.length.toLocaleString()}</span>
          <small>Displayed records</small>
        </div>
      </div>

      {!members.length ? (
        <div className="members-table-empty">
          <div className="empty-icon">⌕</div>
          <h4>No records found</h4>
          <p>
            No records match your current filters or assigned
            leadership jurisdiction.
          </p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="members-table">
            <thead>
              <tr>
                <th>Member Information</th>
                {showLeadershipPosition && <th>Assembly Position</th>}
                <th>Contact</th>
                <th>Location</th>
                {!showLeadershipPosition && <th>Membership Type</th>}
                <th>Membership Status</th>
                <th>Profile Completion</th>
                {onView && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {members.map((member) => {
                const completion = Math.min(
                  100,
                  Math.max(
                    0,
                    Number(member.profileCompletion) || 0
                  )
                );

                const membershipType =
                  member.membershipType || "unspecified";

                const membershipStatus =
                  member.membershipStatus || "unspecified";

                return (
                  <tr key={member._id}>
                    <td>
                      <div className="member-identity">
                        <div className="member-avatar">
                          <img
                            src={
                              member.profilePhoto ||
                              "/images/jvp-logo.png"
                            }
                            alt={getMemberName(member)}
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src =
                                "/images/jvp-logo.png";
                            }}
                          />
                        </div>

                        <div className="member-identity-details">
                          <strong>{getMemberName(member)}</strong>

                          <span className="member-number">
                            {member.memberNumber || "Number pending"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {showLeadershipPosition && (
                      <td>
                        <div className="member-location">
                          <strong>
                            {formatLabel(member.leadershipPosition)}
                          </strong>
                          <span>
                            {formatLabel(member.appointmentType)}
                          </span>
                        </div>
                      </td>
                    )}

                    <td>
                      <div className="member-contact">
                        <span>
                          {member.phone || "No phone provided"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="member-location">
                        <strong>
                          {member.county || "County unavailable"}
                        </strong>

                        <span>
                          {[member.constituency, member.ward]
                            .filter(Boolean)
                            .join(" • ") || "Location unavailable"}
                        </span>
                      </div>
                    </td>

                    {!showLeadershipPosition && (
                      <td>
                        <span
                          className={`membership-badge type-${membershipType}`}
                        >
                          {formatLabel(membershipType)}
                        </span>
                      </td>
                    )}

                    <td>
                      <span
                        className={`membership-badge status-${membershipStatus}`}
                      >
                        <span className="status-indicator" />
                        {formatLabel(membershipStatus)}
                      </span>
                    </td>

                    <td>
                      <div className="member-completion">
                        <div className="completion-track">
                          <div
                            className="completion-value"
                            style={{ width: `${completion}%` }}
                          />
                        </div>

                        <span>{completion}%</span>
                      </div>
                    </td>

                    {onView && (
                      <td>
                        <button
                          type="button"
                          className="member-view-button"
                          onClick={() => onView(member)}
                        >
                          View Details
                          <span>→</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="members-table-footer">
        <span>
          Showing {members.length.toLocaleString()} record
          {members.length === 1 ? "" : "s"} on this page
        </span>

        <span className="directory-secure">
          <span className="secure-dot" />
          Leadership Directory
        </span>
      </div>
    </div>
  );
}

export default LeadershipMembersTable;
