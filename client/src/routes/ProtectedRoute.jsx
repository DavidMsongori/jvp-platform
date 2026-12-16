
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import leadershipCardService from "../services/leadershipCard.service";

/* ==========================================================
   PROTECTED ROUTE
========================================================== */

function ProtectedRoute({
  children,
  requireLeadership = false,
}) {
  const {
    loading,
    isAuthenticated,
    isAdmin,
    needsPayment,
    membershipExpired,
    membershipInactive,
    canAccessDashboard,
  } = useAuth();

  const location = useLocation();

  const [leadershipLoading, setLeadershipLoading] =
    useState(false);

  const [hasActiveLeadership, setHasActiveLeadership] =
    useState(false);

  /* ==========================================
     VERIFY LEADERSHIP ACCESS
  ========================================== */

  useEffect(() => {
    if (
      !requireLeadership ||
      !isAuthenticated ||
      isAdmin
    ) {
      setLeadershipLoading(false);
      return;
    }

    let isMounted = true;

    const verifyLeadership = async () => {
      try {
        setLeadershipLoading(true);

        const response =
          await leadershipCardService.getMyLeadershipCard();

        const leadershipData = response?.data;

        const leader = leadershipData?.leader;
        const card = leadershipData?.card;

        const isEligible = Boolean(
          leader?.id &&
          card?.status === "active"
        );

        if (isMounted) {
          setHasActiveLeadership(isEligible);
        }
      } catch (error) {
        console.error(
          "Leadership access verification failed:",
          error
        );

        if (isMounted) {
          setHasActiveLeadership(false);
        }
      } finally {
        if (isMounted) {
          setLeadershipLoading(false);
        }
      }
    };

    verifyLeadership();

    return () => {
      isMounted = false;
    };
  }, [
    requireLeadership,
    isAuthenticated,
    isAdmin,
  ]);

  /* ==========================================
     AUTHENTICATION LOADING
  ========================================== */

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          fontSize: "1.1rem",
          fontWeight: 600,
          color: "#1d3557",
        }}
      >
        Loading...
      </div>
    );
  }

  /* ==========================================
     NOT AUTHENTICATED
  ========================================== */

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  /* ==========================================
     ADMINS BYPASS ACCESS CHECKS
  ========================================== */

  if (isAdmin) {
    return children;
  }

  /* ==========================================
     LEADERSHIP VERIFICATION LOADING
  ========================================== */

  if (
    requireLeadership &&
    leadershipLoading
  ) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          fontSize: "1.1rem",
          fontWeight: 600,
          color: "#1d3557",
        }}
      >
        Verifying leadership access...
      </div>
    );
  }

  /* ==========================================
     LEADERSHIP ACCESS DENIED
  ========================================== */

  if (
    requireLeadership &&
    !hasActiveLeadership
  ) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  /* ==========================================
     PAYMENT REQUIRED
  ========================================== */

  if (
    needsPayment &&
    !canAccessDashboard &&
    location.pathname !== "/payment"
  ) {
    return (
      <Navigate
        to="/payment"
        replace
      />
    );
  }

  /* ==========================================
     MEMBERSHIP EXPIRED
  ========================================== */

  if (
    membershipExpired &&
    location.pathname !== "/membership/renew"
  ) {
    return (
      <Navigate
        to="/membership/renew"
        replace
      />
    );
  }

  /* ==========================================
     MEMBERSHIP INACTIVE
  ========================================== */

  if (
    membershipInactive &&
    location.pathname !== "/membership/inactive"
  ) {
    return (
      <Navigate
        to="/membership/inactive"
        replace
      />
    );
  }

  /* ==========================================
     ACCESS GRANTED
  ========================================== */

  return children;
}

export default ProtectedRoute;
