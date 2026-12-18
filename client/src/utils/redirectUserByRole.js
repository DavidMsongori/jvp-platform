
import leadershipCardService from "../services/leadershipCard.service";

const checkLeadershipStatus = async () => {
  try {
    const response =
      await leadershipCardService.getMyLeadershipCard();

    const leadershipData = response?.data;
    const leader = leadershipData?.leader;
    const card = leadershipData?.card;

    return Boolean(
      leader?.id &&
      card?.status === "active"
    );
  } catch (error) {
    const status = error?.response?.status;

    if (status === 404 || status === 403) {
      return false;
    }

    console.error(
      "Unable to verify leadership status:",
      error
    );

    return false;
  }
};

export const redirectUserByRole = async ({
  user,
  navigate,
}) => {
  const role = String(
    user?.role || "member"
  ).toLowerCase();

  if (role === "super_admin" || role === "admin") {
    navigate("/admin", { replace: true });
    return;
  }

  if (role === "finance") {
    navigate("/finance", { replace: true });
    return;
  }

  if (role === "events") {
    navigate("/events", { replace: true });
    return;
  }

  const isActiveLeader =
    await checkLeadershipStatus();

  if (isActiveLeader) {
    navigate("/workspace/leadership", {
      replace: true,
    });
    return;
  }

  navigate("/dashboard", {
    replace: true,
  });
};
