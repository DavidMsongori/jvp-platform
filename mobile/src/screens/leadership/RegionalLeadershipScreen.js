
import React, {
  useCallback,
  useMemo,
  useState,
} from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Image,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { getLeadershipHierarchy } from "../../services/leaderService";

const PRIMARY = "#032F5E";
const YELLOW = "#F4C542";
const BACKGROUND = "#F4F6F9";

const POSITION_LABELS = {
  president: "Regional President",
  deputy_president: "Regional Deputy President",
  prime_cabinet_secretary: "Regional Prime Cabinet Secretary",
  cabinet_secretary: "Regional Cabinet Secretary",
};

// ---------------------------------------------------------
// SAFE DATA HELPERS
// ---------------------------------------------------------

const getDisplayText = (value, fallback = "") => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (value && typeof value === "object") {
    const candidates = [
      value.title,
      value.shortTitle,
      value.name,
      value.label,
      value.value,
    ];

    const textValue = candidates.find(
      (item) =>
        typeof item === "string" ||
        typeof item === "number"
    );

    if (textValue !== undefined && textValue !== null) {
      return String(textValue);
    }
  }

  return fallback;
};

const getPosition = (leader) =>
  getDisplayText(
    leader?.position ||
      leader?.office ||
      leader?.designation,
    ""
  )
    .toLowerCase()
    .trim();

const getLeaderName = (leader) => {
  if (!leader) return "JVP Leader";

  const member = leader.member;

  const memberName = [
    member?.firstName,
    member?.middleName,
    member?.lastName,
  ]
    .map((value) => getDisplayText(value))
    .filter(Boolean)
    .join(" ");

  return (
    getDisplayText(leader.fullName) ||
    getDisplayText(leader.displayName) ||
    getDisplayText(leader.name) ||
    getDisplayText(member?.fullName) ||
    memberName ||
    getDisplayText(leader.user?.name) ||
    "JVP Leader"
  );
};

const getLeaderImage = (leader) => {
  const member = leader?.member;
  const user = member?.user || leader?.user;

  const image =
    member?.profilePhoto ||
    member?.profilePicture ||
    leader?.profilePicture ||
    leader?.profileImage ||
    leader?.photo ||
    leader?.avatar ||
    user?.profilePhoto ||
    user?.profilePicture ||
    user?.avatar;

  if (!image) return null;

  if (typeof image === "string") return image;

  if (typeof image === "object") {
    return (
      image.url ||
      image.secure_url ||
      image.uri ||
      null
    );
  }

  return null;
};

const getLeaderId = (leader) =>
  leader?._id ||
  leader?.id ||
  leader?.leaderId ||
  null;

const getLeaderInitials = (leader) =>
  getLeaderName(leader)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "JV";

const getPortfolio = (leader) =>
  getDisplayText(
    leader?.portfolio ||
      leader?.department ||
      leader?.category ||
      leader?.responsibility,
    ""
  );

const sortByDisplayOrder = (leaders = []) =>
  [...leaders].sort((a, b) => {
    const orderA = Number(a?.displayOrder ?? 9999);
    const orderB = Number(b?.displayOrder ?? 9999);

    return orderA - orderB;
  });

// ---------------------------------------------------------
// REGIONAL LEADERSHIP SCREEN
// ---------------------------------------------------------

export default function RegionalLeadershipScreen({
  navigation,
}) {
  const [hierarchy, setHierarchy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // -------------------------------------------------------
  // LOAD REGIONAL LEADERSHIP
  // -------------------------------------------------------

  const loadLeadership = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getLeadershipHierarchy();

        if (!response || typeof response !== "object") {
          throw new Error(
            "The leadership information could not be read."
          );
        }

        // Support common Axios response structures.
        const payload =
          response?.data?.data ||
          response?.data ||
          response;

        if (!payload || typeof payload !== "object") {
          throw new Error(
            "Invalid regional leadership response."
          );
        }

        setHierarchy(payload);
      } catch (err) {
        console.error(
          "Regional leadership loading error:",
          err?.response?.data || err
        );

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load regional leadership. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      loadLeadership();

      return undefined;
    }, [loadLeadership])
  );

  // -------------------------------------------------------
  // REGIONAL LEADERSHIP DATA
  // -------------------------------------------------------

  const leadership = useMemo(() => {
    const regionalCabinet = Array.isArray(
      hierarchy?.regionalCabinet
    )
      ? hierarchy.regionalCabinet
      : [];

    const president = regionalCabinet.filter(
      (leader) => getPosition(leader) === "president"
    );

    const deputyPresident = regionalCabinet.filter(
      (leader) =>
        getPosition(leader) === "deputy_president"
    );

    const primeCabinetSecretary = regionalCabinet.filter(
      (leader) =>
        getPosition(leader) === "prime_cabinet_secretary"
    );

    const cabinetSecretaries = sortByDisplayOrder(
      regionalCabinet.filter(
        (leader) =>
          getPosition(leader) === "cabinet_secretary"
      )
    );

    return {
      president,
      deputyPresident,
      primeCabinetSecretary,
      cabinetSecretaries,
      allLeaders: [
        ...president,
        ...deputyPresident,
        ...primeCabinetSecretary,
        ...cabinetSecretaries,
      ],
    };
  }, [hierarchy]);

  // -------------------------------------------------------
  // PROFILE NAVIGATION
  // -------------------------------------------------------

  const openLeaderProfile = useCallback(
    (leader) => {
      const leaderId = getLeaderId(leader);

      if (!leaderId) {
        console.warn(
          "Cannot open leader profile: leader ID is missing."
        );
        return;
      }

      navigation.navigate("LeaderProfile", {
        leaderId: String(leaderId),
        leader,
      });
    },
    [navigation]
  );

  // -------------------------------------------------------
  // LOADING STATE
  // -------------------------------------------------------

  if (loading && !hierarchy) {
    return (
      <SafeAreaView
        style={styles.loadingScreen}
        edges={["bottom"]}
      >
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#FFFFFF"
        />

        <ActivityIndicator
          size="large"
          color={PRIMARY}
        />

        <Text style={styles.loadingTitle}>
          Loading Regional Leadership
        </Text>

        <Text style={styles.loadingSubtitle}>
          Fetching the latest regional leadership records...
        </Text>
      </SafeAreaView>
    );
  }

  // -------------------------------------------------------
  // ERROR STATE
  // -------------------------------------------------------

  if (error && !hierarchy) {
    return (
      <SafeAreaView
        style={styles.loadingScreen}
        edges={["bottom"]}
      >
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#FFFFFF"
        />

        <View style={styles.errorIcon}>
          <Ionicons
            name="cloud-offline-outline"
            size={32}
            color="#DC2626"
          />
        </View>

        <Text style={styles.errorTitle}>
          Unable to Load Leadership
        </Text>

        <Text style={styles.errorMessage}>
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => loadLeadership()}
        >
          <Ionicons
            name="refresh"
            size={16}
            color="#FFFFFF"
          />

          <Text style={styles.retryButtonText}>
            Try Again
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // -------------------------------------------------------
  // MAIN SCREEN
  // -------------------------------------------------------

  return (
    <SafeAreaView
      style={styles.container}
      edges={["bottom"]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={PRIMARY}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadLeadership(true)}
            tintColor={PRIMARY}
            colors={[PRIMARY]}
          />
        }
      >
        {/* REGIONAL HERO */}

        <View style={styles.hero}>
          <View style={styles.heroDecorationOne} />
          <View style={styles.heroDecorationTwo} />

          <View style={styles.heroTop}>
            <View style={styles.heroIcon}>
              <Ionicons
                name="globe-outline"
                size={24}
                color={PRIMARY}
              />
            </View>

            <View style={styles.heroBadge}>
              <View style={styles.activeDot} />

              <Text style={styles.heroBadgeText}>
                REGIONAL LEADERSHIP
              </Text>
            </View>
          </View>

          <Text style={styles.heroEyebrow}>
            JUMUIYA YA VIJANA WA PWANI
          </Text>

          <Text style={styles.heroTitle}>
            Coast Regional Leadership
          </Text>

          <Text style={styles.heroDescription}>
            Meet the regional leaders guiding youth leadership,
            representation and public service across the six
            coastal counties.
          </Text>

          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>
                {leadership.allLeaders.length}
              </Text>

              <Text style={styles.heroStatLabel}>
                Listed Leaders
              </Text>
            </View>

            <View style={styles.heroStatDivider} />

            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>
                {leadership.cabinetSecretaries.length}
              </Text>

              <Text style={styles.heroStatLabel}>
                Cabinet Secretaries
              </Text>
            </View>

            <View style={styles.heroStatDivider} />

            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>
                {leadership.primeCabinetSecretary.length}
              </Text>

              <Text style={styles.heroStatLabel}>
                Prime CS
              </Text>
            </View>
          </View>
        </View>

        {/* REGIONAL PRESIDENT */}

        <LeadershipSection
          icon="ribbon-outline"
          title="Regional President"
          subtitle="Head of the regional leadership"
          leaders={leadership.president}
          onLeaderPress={openLeaderProfile}
          emptyMessage="The Regional President has not been listed yet."
          featured
        />

        {/* DEPUTY PRESIDENT */}

        <LeadershipSection
          icon="people-outline"
          title="Regional Deputy President"
          subtitle="Deputy head of the regional leadership"
          leaders={leadership.deputyPresident}
          onLeaderPress={openLeaderProfile}
          emptyMessage="The Regional Deputy President has not been listed yet."
          featured
        />

        {/* PRIME CABINET SECRETARY */}

        <LeadershipSection
          icon="briefcase-outline"
          title="Regional Prime Cabinet Secretary"
          subtitle="Coordination of the regional cabinet"
          leaders={leadership.primeCabinetSecretary}
          onLeaderPress={openLeaderProfile}
          emptyMessage="The Regional Prime Cabinet Secretary has not been listed yet."
          featured
        />

        {/* CABINET SECRETARIES */}

        <LeadershipSection
          icon="business-outline"
          title="Regional Cabinet Secretaries"
          subtitle="Regional departments and portfolios"
          leaders={leadership.cabinetSecretaries}
          onLeaderPress={openLeaderProfile}
          emptyMessage="No Regional Cabinet Secretaries have been listed yet."
          showPortfolio
        />

        {/* DIRECTORY NOTE */}

        <View style={styles.directoryNote}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={PRIMARY}
          />

          <Text style={styles.directoryNoteText}>
            This directory displays active regional leadership
            records maintained in the JVP Connect leadership
            system. Pull down to refresh the latest information.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------
// LEADERSHIP SECTION
// ---------------------------------------------------------

function LeadershipSection({
  icon,
  title,
  subtitle,
  leaders = [],
  onLeaderPress,
  emptyMessage,
  featured = false,
  showPortfolio = false,
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <Ionicons
            name={icon}
            size={19}
            color={PRIMARY}
          />
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>
            {title}
          </Text>

          <Text style={styles.sectionSubtitle}>
            {subtitle}
          </Text>
        </View>

        <View style={styles.sectionCount}>
          <Text style={styles.sectionCountText}>
            {leaders.length}
          </Text>
        </View>
      </View>

      {leaders.length > 0 ? (
        <View style={styles.leaderList}>
          {leaders.map((leader, index) => (
            <LeaderCard
              key={
                getLeaderId(leader) ||
                `${getPosition(leader)}-${index}`
              }
              leader={leader}
              onPress={() => onLeaderPress(leader)}
              featured={featured}
              showPortfolio={showPortfolio}
            />
          ))}
        </View>
      ) : (
        <View style={styles.emptySection}>
          <Ionicons
            name="people-outline"
            size={23}
            color="#A0AAB5"
          />

          <Text style={styles.emptySectionText}>
            {emptyMessage}
          </Text>
        </View>
      )}
    </View>
  );
}

// ---------------------------------------------------------
// LEADER CARD
// ---------------------------------------------------------

function LeaderCard({
  leader,
  onPress,
  featured,
  showPortfolio,
}) {
  const name = getLeaderName(leader);
  const image = getLeaderImage(leader);
  const position = getPosition(leader);

  const positionLabel = getDisplayText(
    leader?.positionLabel ||
      leader?.officeLabel ||
      POSITION_LABELS[position] ||
      leader?.position,
    "JVP Leader"
  );

  const portfolio = getPortfolio(leader);

  const memberNumber = getDisplayText(
    leader?.member?.memberNumber
  );

  return (
    <Pressable
      style={({ pressed }) => [
        styles.leaderCard,
        featured && styles.featuredLeaderCard,
        pressed && styles.leaderCardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View profile of ${name}, ${positionLabel}`}
    >
      {image ? (
        <Image
          source={{ uri: image }}
          style={[
            styles.leaderAvatar,
            featured && styles.featuredLeaderAvatar,
          ]}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.leaderAvatarFallback,
            featured && styles.featuredLeaderAvatar,
          ]}
        >
          <Text style={styles.leaderAvatarInitials}>
            {getLeaderInitials(leader)}
          </Text>
        </View>
      )}

      <View style={styles.leaderInfo}>
        <Text
          style={styles.leaderName}
          numberOfLines={2}
        >
          {name}
        </Text>

        <Text
          style={styles.leaderPosition}
          numberOfLines={2}
        >
          {positionLabel}
        </Text>

        {showPortfolio && portfolio ? (
          <View style={styles.portfolioBadge}>
            <Ionicons
              name="briefcase-outline"
              size={11}
              color={PRIMARY}
            />

            <Text
              style={styles.portfolioText}
              numberOfLines={2}
            >
              {portfolio}
            </Text>
          </View>
        ) : null}

        {memberNumber ? (
          <View style={styles.leaderMeta}>
            <Ionicons
              name="card-outline"
              size={11}
              color="#8995A3"
            />

            <Text style={styles.leaderMetaText}>
              {memberNumber}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.leaderArrow}>
        <Ionicons
          name="chevron-forward"
          size={17}
          color={PRIMARY}
        />
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------
// STYLES
// ---------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  loadingScreen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },

  loadingTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: PRIMARY,
    marginTop: 17,
  },

  loadingSubtitle: {
    fontSize: 11,
    color: "#8995A3",
    marginTop: 7,
    textAlign: "center",
  },

  // ERROR

  errorIcon: {
    width: 67,
    height: 67,
    borderRadius: 22,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  errorTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: PRIMARY,
  },

  errorMessage: {
    fontSize: 12,
    lineHeight: 19,
    color: "#8995A3",
    textAlign: "center",
    marginTop: 8,
    maxWidth: 290,
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 11,
    marginTop: 20,
  },

  retryButtonText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  // HERO

  hero: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 23,
    overflow: "hidden",
  },

  heroDecorationOne: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(255,255,255,0.035)",
    right: -90,
    top: -100,
  },

  heroDecorationTwo: {
    position: "absolute",
    width: 135,
    height: 135,
    borderRadius: 70,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    right: 45,
    bottom: -90,
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 19,
  },

  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: YELLOW,
    alignItems: "center",
    justifyContent: "center",
  },

  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 20,
  },

  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: YELLOW,
  },

  heroBadgeText: {
    fontSize: 8,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 0.7,
  },

  heroEyebrow: {
    fontSize: 9,
    fontWeight: "900",
    color: YELLOW,
    letterSpacing: 1.5,
  },

  heroTitle: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "900",
    color: "#FFFFFF",
    marginTop: 5,
  },

  heroDescription: {
    fontSize: 11,
    lineHeight: 18,
    color: "#DCE8F3",
    marginTop: 8,
    maxWidth: 315,
  },

  heroStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 22,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
  },

  heroStat: {
    flex: 1,
    alignItems: "center",
  },

  heroStatValue: {
    fontSize: 19,
    fontWeight: "900",
    color: YELLOW,
  },

  heroStatLabel: {
    fontSize: 8,
    fontWeight: "700",
    color: "#DCE8F3",
    marginTop: 4,
    textAlign: "center",
  },

  heroStatDivider: {
    width: 1,
    height: 31,
    backgroundColor: "rgba(255,255,255,0.17)",
  },

  // SECTIONS

  section: {
    marginHorizontal: 16,
    marginTop: 20,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 10,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#E8F0FA",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionHeading: {
    flex: 1,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#172D48",
  },

  sectionSubtitle: {
    fontSize: 9,
    color: "#8995A3",
    marginTop: 4,
  },

  sectionCount: {
    minWidth: 27,
    height: 27,
    paddingHorizontal: 7,
    borderRadius: 9,
    backgroundColor: "#FFF2D9",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionCountText: {
    fontSize: 10,
    fontWeight: "900",
    color: PRIMARY,
  },

  // LEADER CARDS

  leaderList: {
    gap: 8,
  },

  leaderCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E8EDF2",
    gap: 11,
  },

  featuredLeaderCard: {
    borderColor: "#E7D9A6",
    backgroundColor: "#FFFEFA",
  },

  leaderCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.99 }],
  },

  leaderAvatar: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "#E8F0FA",
  },

  featuredLeaderAvatar: {
    width: 56,
    height: 56,
    borderRadius: 17,
  },

  leaderAvatarFallback: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "#E8F0FA",
    alignItems: "center",
    justifyContent: "center",
  },

  leaderAvatarInitials: {
    fontSize: 15,
    fontWeight: "900",
    color: PRIMARY,
  },

  leaderInfo: {
    flex: 1,
  },

  leaderName: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "900",
    color: "#172D48",
  },

  leaderPosition: {
    fontSize: 9,
    lineHeight: 14,
    fontWeight: "700",
    color: "#52708E",
    marginTop: 3,
  },

  portfolioBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    marginTop: 7,
    backgroundColor: "#FFF2D9",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },

  portfolioText: {
    fontSize: 8,
    fontWeight: "800",
    color: PRIMARY,
    flexShrink: 1,
  },

  leaderMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 7,
  },

  leaderMetaText: {
    fontSize: 8,
    color: "#8995A3",
  },

  leaderArrow: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  // EMPTY STATES

  emptySection: {
    minHeight: 85,
    padding: 16,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E8EDF2",
    borderStyle: "dashed",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  emptySectionText: {
    fontSize: 10,
    lineHeight: 16,
    color: "#8995A3",
    textAlign: "center",
    marginTop: 8,
  },

  // DIRECTORY NOTE

  directoryNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginHorizontal: 18,
    marginTop: 23,
    padding: 13,
    backgroundColor: "#E8F0FA",
    borderRadius: 12,
  },

  directoryNoteText: {
    flex: 1,
    fontSize: 9,
    lineHeight: 15,
    color: "#52677D",
  },
});
