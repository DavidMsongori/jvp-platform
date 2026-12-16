
import { useDashboard } from "../../context/DashboardContext";
import { useLeadershipDashboard } from "../../context/LeadershipDashboardContext";

import {
  ShieldCheck,
  UserRound,
  CheckCircle2,
} from "lucide-react";

import LeadershipPositionCard from "../../components/leadership/LeadershipPositionCard";
import LeadershipStatistics from "../../components/leadership/LeadershipStatistics";
import LeadershipQuickActions from "../../components/leadership/LeadershipQuickActions";
import LeadershipUpcomingMeetings from "../../components/leadership/LeadershipUpcomingMeetings";
import LeadershipAnnouncements from "../../components/leadership/LeadershipAnnouncements";

import "./LeadershipOverview.css";

function LeadershipOverview() {
  const {
    member,
    position,
    category,
    completion,
  } = useDashboard();

  const {
    summary,
    loading,
  } = useLeadershipDashboard();

  const formattedCategory = category
    ? category
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) =>
          letter.toUpperCase()
        )
    : "Leadership";

  const profilePercentage = Math.min(
    100,
    Math.max(
      0,
      Number(
        completion?.percentage ??
        member?.profileCompletion ??
        100
      )
    )
  );

  return (
    <div className="leadership-overview">

      {/* =====================================
          WELCOME HERO
      ====================================== */}

     
<section className="leadership-welcome-hero">

  <div className="leadership-welcome-content">

    <div className="leadership-welcome-label">
      <ShieldCheck size={16} />
      <span>LEADERSHIP WORKSPACE</span>
    </div>

    <h1>
      Welcome back,
      <span>{member?.firstName || "Leader"}</span>
    </h1>

    <p className="leadership-welcome-description">
      You are serving as{" "}
      <strong>{position || "Leader"}</strong>
      {" "}under{" "}
      <strong>{formattedCategory}</strong>.
    </p>

    <div className="leadership-welcome-role">
      <UserRound size={17} />
      <span>Your leadership journey continues here.</span>
    </div>

  </div>

  <div className="leadership-profile-panel">

    <div className="leadership-profile-header">
      <div>
        <span className="leadership-profile-eyebrow">
          YOUR PROFILE
        </span>

        <h3>Profile Completion</h3>
      </div>

      <div className="leadership-profile-check">
        <CheckCircle2 size={22} />
      </div>
    </div>

    <div className="leadership-profile-score">
      <strong>{profilePercentage}%</strong>

      <span>
        {profilePercentage === 100 ? "Complete" : "Completed"}
      </span>
    </div>

    <div
      className="leadership-profile-progress"
      role="progressbar"
      aria-valuenow={profilePercentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Profile completion"
    >
      <div
        className="leadership-profile-progress-fill"
        style={{ width: `${profilePercentage}%` }}
      />
    </div>

    <p className="leadership-profile-message">
      {profilePercentage === 100
        ? "Your profile is fully completed."
        : "Complete your profile to keep your information up to date."}
    </p>

  </div>

</section>


      {/* =====================================
          SUMMARY STATISTICS
      ====================================== */}

      <LeadershipStatistics
        summary={summary}
        loading={loading}
      />

      {/* =====================================
          POSITION & QUICK ACTIONS
      ====================================== */}

      <section className="leadership-overview-grid">

        <LeadershipPositionCard />

        <LeadershipQuickActions />

      </section>

      {/* =====================================
          MEETINGS & ANNOUNCEMENTS
      ====================================== */}

      <section className="leadership-overview-grid">

        <LeadershipUpcomingMeetings />

        <LeadershipAnnouncements />

      </section>

    </div>
  );
}

export default LeadershipOverview;
