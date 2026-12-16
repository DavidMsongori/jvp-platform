
import { useEffect, useState } from "react";

import {
  ShieldCheck,
  Briefcase,
  MapPinned,
  Building2,
  Map,
  CalendarDays,
  BadgeCheck,
  CalendarRange,
} from "lucide-react";

import { useDashboard } from "../../context/DashboardContext";

import leadershipCardService from "../../services/leadershipCard.service";

import "./LeadershipPositionCard.css";

function LeadershipPositionCard() {
  const {
    leadership,
    member,
  } = useDashboard();

  const [cardLeader, setCardLeader] = useState(null);
  const [cardLoading, setCardLoading] = useState(true);

  /* =====================================
     LOAD LEADERSHIP CARD DATA
  ===================================== */

  useEffect(() => {
    let mounted = true;

    const loadLeadershipCard = async () => {
      try {
        const response =
          await leadershipCardService.getMyLeadershipCard();

        if (mounted) {
          setCardLeader(response?.data?.leader || null);
        }
      } catch (error) {
        console.error(
          "Unable to retrieve leadership term details:",
          error
        );
      } finally {
        if (mounted) {
          setCardLoading(false);
        }
      }
    };

    if (leadership?.isLeader) {
      loadLeadershipCard();
    } else {
      setCardLoading(false);
    }

    return () => {
      mounted = false;
    };
  }, [leadership?.isLeader]);

  if (!leadership?.isLeader) {
    return null;
  }

  /* =====================================
     HELPERS
  ===================================== */

  const getLocation = (...values) => {
    return (
      values.find(
        (value) =>
          typeof value === "string" &&
          value.trim().length > 0
      )?.trim() || "Not Available"
    );
  };

  const formatDate = (date) => {
    if (!date) return "Not Available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not Available";
    }

    return parsedDate.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  /* =====================================
     LOCATION DETAILS

     Priority:
     1. Leadership card record
     2. Leadership dashboard record
     3. Member MongoDB record
  ===================================== */

  const county = getLocation(
    cardLeader?.county,
    leadership.county,
    member?.county
  );

  const constituency = getLocation(
    cardLeader?.constituency,
    leadership.constituency,
    member?.constituency
  );

  const ward = getLocation(
    cardLeader?.ward,
    leadership.ward,
    member?.ward
  );

  /* =====================================
     ELECTION / APPOINTMENT DATE

     The Leadership Card's termStart is
     the authoritative starting date.
  ===================================== */

  const termStart =
    cardLeader?.termStart ||
    leadership.termStart ||
    leadership.appointedAt ||
    leadership.appointmentDate;

  const termEnd =
    cardLeader?.termEnd ||
    leadership.termEnd;

  const appointmentDate = formatDate(termStart);

  const leadershipTerm =
    termStart && termEnd
      ? `${formatDate(termStart)} - ${formatDate(termEnd)}`
      : "Not Available";

  /* =====================================
     DETAILS
  ===================================== */

  const details = [
    {
      label: "Position",
      value:
        cardLeader?.position ||
        leadership.position ||
        "Not Specified",
      icon: Briefcase,
    },
    {
      label: "Leadership Category",
      value:
        cardLeader?.category ||
        leadership.category ||
        "Not Specified",
      icon: BadgeCheck,
    },
    {
      label: "County",
      value: county,
      icon: Building2,
    },
    {
      label: "Constituency",
      value: constituency,
      icon: MapPinned,
    },
    {
      label: "Ward",
      value: ward,
      icon: Map,
    },
    {
      label: "Election / Appointment Date",
      value: cardLoading
        ? "Loading..."
        : appointmentDate,
      icon: CalendarDays,
    },
    {
      label: "Leadership Term",
      value: cardLoading
        ? "Loading..."
        : leadershipTerm,
      icon: CalendarRange,
    },
  ];

  return (
    <section className="leadership-position-card">

      {/* HEADER */}

      <div className="leadership-position-header">
        <div className="leadership-position-icon">
          <ShieldCheck size={28} />
        </div>

        <div>
          <h3>Leadership Profile</h3>

          <p>
            Your current leadership appointment
            and geographical jurisdiction within JVP Connect.
          </p>
        </div>
      </div>

      {/* DETAILS */}

      <div className="leadership-position-body">
        {details.map((item) => {
          const Icon = item.icon;

          return (
            <div
              className="leadership-item"
              key={item.label}
            >
              <Icon size={18} />

              <div>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* FOOTER */}

      <div className="leadership-position-footer">
        <div className="leadership-status">
          <span className="status-dot" />
          Leadership Status
        </div>

        <strong>Active</strong>
      </div>

    </section>
  );
}

export default LeadershipPositionCard;
