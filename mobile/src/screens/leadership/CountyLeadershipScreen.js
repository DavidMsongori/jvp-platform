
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
import { COLORS } from "../../constants/theme";

const PRIMARY = "#032F5E";
const YELLOW = "#F4C542";
const BACKGROUND = "#F4F6F9";

const POSITION_LABELS = {
  council_governor: "County Youth Governor",
  county_governor: "County Youth Governor",
  deputy_governor: "Deputy County Youth Governor",
  county_cabinet_secretary: "County Cabinet Secretary",

  elected_mp: "Elected Regional MP",
  nominated_mp: "Nominated Regional MP",

  county_speaker: "County Assembly Speaker",
  county_deputy_speaker: "Deputy County Assembly Speaker",
  county_clerk: "County Assembly Clerk",
  county_deputy_clerk: "Deputy County Assembly Clerk",

  elected_mca: "Elected MCA",
  nominated_mca: "Nominated MCA",
};

const getPosition = (leader) => {
  const rawPosition =
    leader?.position ||
    leader?.office ||
    leader?.designation ||
    "";

  const position =
    typeof rawPosition === "object"
      ? (
          rawPosition?.key ||
          rawPosition?.slug ||
          rawPosition?.value ||
          rawPosition?.name ||
          rawPosition?.title ||
          ""
        )
      : rawPosition;

  return String(position)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
};

const getLeaderName = (leader) => {
  if (!leader) return "JVP Leader";

  const member = leader.member;

  const memberName = [
    member?.firstName,
    member?.middleName,
    member?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    leader.fullName ||
    leader.displayName ||
    leader.name ||
    member?.fullName ||
    memberName ||
    leader.user?.name ||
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

  return (
    image?.url ||
    image?.secure_url ||
    image?.uri ||
    null
  );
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

const getGeographicCounty = (leader) =>
  String(
    leader?.county ||
    leader?.member?.county ||
    leader?.user?.county ||
    ""
  ).trim().toLowerCase();

const matchesCounty = (leader, county) =>
  getGeographicCounty(leader) === county.toLowerCase();

const sortByDisplayOrder = (leaders = []) =>
  [...leaders].sort((a, b) => {
    const orderA = Number(a?.displayOrder ?? 9999);
    const orderB = Number(b?.displayOrder ?? 9999);

    return orderA - orderB;
  });

export default function CountyLeadershipScreen({
  navigation,
  route,
}) {
  const county = route?.params?.county || "";

  const [hierarchy, setHierarchy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // -------------------------------------------------------
  // LOAD LEADERSHIP HIERARCHY
  // -------------------------------------------------------

  const loadLeadership = useCallback(
    async (isRefresh = false) => {
      if (!county) {
        setError("County information is missing.");
        setLoading(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        // Important: do not pass a county filter.
        // The hierarchy endpoint must also return regional MPs.
        const response = await getLeadershipHierarchy();

        if (!response || typeof response !== "object") {
          throw new Error(
            "The leadership information could not be read."
          );
        }

        setHierarchy(response);
      } catch (err) {
        console.error(
          "County leadership loading error:",
          err?.response?.data || err
        );

        setError(
          err?.response?.data?.message ||
          err?.message ||
          "Unable to load county leadership. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [county]
  );

  useFocusEffect(
    useCallback(() => {
      loadLeadership();

      return undefined;
    }, [loadLeadership])
  );

  // -------------------------------------------------------
  // COUNTY LEADERSHIP DATA
  // -------------------------------------------------------

  const leadership = useMemo(() => {
    if (!hierarchy || !county) {
      return {
  governor: [],
  deputyGovernor: [],
  councilOfGovernors: [],
  cabinetSecretaries: [],
  regionalMPs: [],
  assemblySpeaker: [],
  assemblyClerk: [],
  deputyAssemblyClerk: [],
  electedMCAs: [],
  nominatedMCAs: [],
  allLeaders: [],
};
    }

    const countyData =
      hierarchy?.counties?.[county] ||
      Object.entries(hierarchy?.counties || {}).find(
        ([key]) =>
          key.toLowerCase() === county.toLowerCase()
      )?.[1] ||
      {};

    const countyCabinet = Array.isArray(countyData?.cabinet)
  ? countyData.cabinet
  : [];

const councilOfGovernors = Array.isArray(
  countyData?.councilOfGovernors
)
  ? countyData.councilOfGovernors
  : [];

    const countyAssembly = Array.isArray(
      countyData?.youthAssembly
    )
      ? countyData.youthAssembly
      : [];

    const regionalYouthAssembly = Array.isArray(
      hierarchy?.regionalYouthAssembly
    )
      ? hierarchy.regionalYouthAssembly
      : [];

    // County Governor and Deputy
    // Governors are managed under the Council of Governors.
const governor = sortByDisplayOrder(
  councilOfGovernors.filter(
    (leader) =>
      getPosition(leader) === "council_governor" ||
      getPosition(leader) === "county_governor"
  )
);

// Deputy Governors remain under County Cabinet.
const deputyGovernor = sortByDisplayOrder(
  countyCabinet.filter(
    (leader) => getPosition(leader) === "deputy_governor"
  )
);

    // County Cabinet Secretaries
    const cabinetSecretaries = sortByDisplayOrder(
      countyCabinet.filter(
        (leader) =>
          getPosition(leader) === "county_cabinet_secretary"
      )
    );

    // Regional MPs representing this county
    const regionalMPs = sortByDisplayOrder(
      regionalYouthAssembly.filter(
        (leader) =>
          ["elected_mp", "nominated_mp"].includes(
            getPosition(leader)
          ) &&
          matchesCounty(leader, county)
      )
    );

    // County Assembly leadership
    const assemblySpeaker = countyAssembly.filter(
      (leader) => getPosition(leader) === "county_speaker"
    );

    const assemblyClerk = countyAssembly.filter(
      (leader) => getPosition(leader) === "county_clerk"
    );

    const deputyAssemblyClerk = countyAssembly.filter(
      (leader) =>
        getPosition(leader) === "county_deputy_clerk"
    );

    // MCAs
    const electedMCAs = sortByDisplayOrder(
      countyAssembly.filter(
        (leader) => getPosition(leader) === "elected_mca"
      )
    );

    const nominatedMCAs = sortByDisplayOrder(
      countyAssembly.filter(
        (leader) => getPosition(leader) === "nominated_mca"
      )
    );

    const allLeaders = [
  ...councilOfGovernors,
  ...deputyGovernor,
  ...cabinetSecretaries,
  ...regionalMPs,
  ...assemblySpeaker,
  ...assemblyClerk,
  ...deputyAssemblyClerk,
  ...electedMCAs,
  ...nominatedMCAs,
];

    return {
  governor,
  deputyGovernor,
  councilOfGovernors,
  cabinetSecretaries,
  regionalMPs,
  assemblySpeaker,
  assemblyClerk,
  deputyAssemblyClerk,
  electedMCAs,
  nominatedMCAs,
  allLeaders,
};
  }, [hierarchy, county]);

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
  // SCREEN STATES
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
          Loading {county} Leadership
        </Text>

        <Text style={styles.loadingSubtitle}>
          Fetching the latest JVP leadership records...
        </Text>
      </SafeAreaView>
    );
  }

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
        {/* COUNTY HERO */}

        <View style={styles.hero}>
          <View style={styles.heroDecorationOne} />
          <View style={styles.heroDecorationTwo} />

          <View style={styles.heroTop}>
            <View style={styles.heroIcon}>
              <Ionicons
                name="location"
                size={24}
                color={PRIMARY}
              />
            </View>

            <View style={styles.heroBadge}>
              <View style={styles.activeDot} />

              <Text style={styles.heroBadgeText}>
                LEADERSHIP DIRECTORY
              </Text>
            </View>
          </View>

          <Text style={styles.heroEyebrow}>
            JUMUIYA YA VIJANA WA PWANI
          </Text>

          <Text style={styles.heroTitle}>
            {county} County
          </Text>

          <Text style={styles.heroDescription}>
            Meet the youth leaders, representatives and
            public officers serving {county} County.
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
                {leadership.electedMCAs.length}
              </Text>

              <Text style={styles.heroStatLabel}>
                Elected MCAs
              </Text>
            </View>

            <View style={styles.heroStatDivider} />

            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>
                {leadership.nominatedMCAs.length}
              </Text>

              <Text style={styles.heroStatLabel}>
                Nominated MCAs
              </Text>
            </View>
          </View>
        </View>

        {/* COUNTY EXECUTIVE LEADERSHIP */}

        <LeadershipSection
          icon="shield-checkmark-outline"
          title="County Executive Leadership"
          subtitle="County youth executive offices"
          leaders={[
            ...leadership.governor,
            ...leadership.deputyGovernor,
          ]}
          onLeaderPress={openLeaderProfile}
          emptyMessage="County Governor and Deputy Governor records have not been added yet."
        />

        {/* COUNTY CABINET */}

        <LeadershipSection
          icon="briefcase-outline"
          title="County Cabinet"
          subtitle="County Cabinet Secretaries"
          leaders={leadership.cabinetSecretaries}
          onLeaderPress={openLeaderProfile}
          emptyMessage="No County Cabinet Secretaries have been listed yet."
        />

        {/* REGIONAL MPs */}

        <LeadershipSection
          icon="people-outline"
          title="Regional Members of Parliament"
          subtitle={`${county} County representation`}
          leaders={leadership.regionalMPs}
          onLeaderPress={openLeaderProfile}
          emptyMessage="No elected or nominated Regional MPs have been listed for this county."
        />

        {/* COUNTY ASSEMBLY LEADERSHIP */}

        <LeadershipSection
          icon="business-outline"
          title="County Assembly Leadership"
          subtitle="Assembly presiding and administrative offices"
          leaders={[
            ...leadership.assemblySpeaker,
            ...leadership.assemblyClerk,
            ...leadership.deputyAssemblyClerk,
          ]}
          onLeaderPress={openLeaderProfile}
          emptyMessage="County Assembly leadership records have not been added yet."
        />

        {/* ELECTED MCAs */}

        <LeadershipSection
          icon="checkmark-circle-outline"
          title="Elected MCAs"
          subtitle="Elected ward representatives"
          leaders={leadership.electedMCAs}
          onLeaderPress={openLeaderProfile}
          emptyMessage="No elected MCAs have been listed yet."
          showConstituency
          showWard
        />

        {/* NOMINATED MCAs */}

        <LeadershipSection
          icon="person-add-outline"
          title="Nominated MCAs"
          subtitle="Nominated County Assembly representatives"
          leaders={leadership.nominatedMCAs}
          onLeaderPress={openLeaderProfile}
          emptyMessage="No nominated MCAs have been listed yet."
          showConstituency
          showWard
        />

        {/* DIRECTORY NOTE */}

        <View style={styles.directoryNote}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={PRIMARY}
          />

          <Text style={styles.directoryNoteText}>
            This directory displays active leadership records
            maintained in the JVP Connect leadership system.
            Pull down to refresh the latest information.
          </Text>
        </View>

        {/* FOOTER */}

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>
            JVP CONNECT
          </Text>

          <Text style={styles.footerSubtitle}>
            Connecting Youth Across the Coast
          </Text>

          <Text style={styles.footerCopyright}>
            Jumuiya ya Vijana wa Pwani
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
  showConstituency = false,
  showWard = false,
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
              showConstituency={showConstituency}
              showWard={showWard}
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
  showConstituency,
  showWard,
}) {
  const name = getLeaderName(leader);
  const image = getLeaderImage(leader);
  const position = getPosition(leader);

 const rawPositionLabel =
  leader?.positionLabel ||
  leader?.officeLabel ||
  POSITION_LABELS[position] ||
  leader?.position ||
  "JVP Leader";

const positionLabel =
  typeof rawPositionLabel === "object"
    ? rawPositionLabel?.title ||
      rawPositionLabel?.shortTitle ||
      rawPositionLabel?.name ||
      rawPositionLabel?.label ||
      "JVP Leader"
    : String(rawPositionLabel);

  const member = leader?.member || {};

  const constituency =
    leader?.constituency ||
    member?.constituency ||
    "";

  const ward =
    leader?.ward ||
    member?.ward ||
    "";

  const memberNumber = member?.memberNumber;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.leaderCard,
        pressed && styles.leaderCardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View profile of ${name}, ${positionLabel}`}
    >
      {image ? (
        <Image
          source={{ uri: image }}
          style={styles.leaderAvatar}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.leaderAvatarFallback}>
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

        {(showConstituency && constituency) ||
        (showWard && ward) ||
        memberNumber ? (
          <View style={styles.leaderMeta}>
            {showConstituency && constituency ? (
              <View style={styles.leaderMetaItem}>
                <Ionicons
                  name="location-outline"
                  size={11}
                  color="#8995A3"
                />

                <Text
                  style={styles.leaderMetaText}
                  numberOfLines={1}
                >
                  {constituency}
                </Text>
              </View>
            ) : null}

            {showWard && ward ? (
              <View style={styles.leaderMetaItem}>
                <Ionicons
                  name="navigate-outline"
                  size={11}
                  color="#8995A3"
                />

                <Text
                  style={styles.leaderMetaText}
                  numberOfLines={1}
                >
                  {ward}
                </Text>
              </View>
            ) : null}

            {memberNumber ? (
              <View style={styles.leaderMetaItem}>
                <Ionicons
                  name="card-outline"
                  size={11}
                  color="#8995A3"
                />

                <Text
                  style={styles.leaderMetaText}
                  numberOfLines={1}
                >
                  {memberNumber}
                </Text>
              </View>
            ) : null}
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
    fontSize: 27,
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
    maxWidth: 310,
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
    marginTop: 19,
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

  leaderMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginTop: 7,
  },

  leaderMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    maxWidth: "100%",
  },

  leaderMetaText: {
    fontSize: 8,
    color: "#8995A3",
    flexShrink: 1,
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

  // FOOTER

  footer: {
    alignItems: "center",
    marginTop: 27,
    paddingBottom: 8,
  },

  footerTitle: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.2,
    color: PRIMARY,
  },

  footerSubtitle: {
    fontSize: 10,
    color: "#8995A3",
    marginTop: 5,
  },

  footerCopyright: {
    fontSize: 9,
    color: "#A0AAB5",
    marginTop: 7,
  },
});
