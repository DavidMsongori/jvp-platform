
import React, {
  useCallback,
  useEffect,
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
  Linking,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { getLeaderById } from "../../services/leaderService";

const PRIMARY = "#032F5E";
const YELLOW = "#F4C542";
const BACKGROUND = "#F4F6F9";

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

const getPositionLabel = (leader) =>
  leader?.positionLabel ||
  leader?.officeLabel ||
  leader?.positionName ||
  leader?.position ||
  leader?.office ||
  leader?.designation ||
  "JVP Leader";

const getLevelLabel = (leader) => {
  const level = String(
    leader?.level ||
    leader?.leadershipLevel ||
    ""
  )
    .replace(/_/g, " ")
    .trim();

  if (!level) return "JVP Leadership";

  return level.replace(/\b\w/g, (character) =>
    character.toUpperCase()
  );
};

const getInitials = (name) =>
  String(name || "JVP")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

const getValue = (...values) =>
  values.find(
    (value) =>
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
  );

export default function LeaderProfileScreen({
  route,
  navigation,
}) {
  const { leaderId, leader: initialLeader } =
    route.params || {};

  const [leader, setLeader] = useState(
    initialLeader || null
  );

  const [loading, setLoading] = useState(!initialLeader);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // -------------------------------------------------------
  // LOAD LEADER PROFILE
  // -------------------------------------------------------

  const loadLeader = useCallback(
    async (isRefresh = false) => {
      if (!leaderId) {
        setError("The leader profile ID is missing.");
        setLoading(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else if (!leader) {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getLeaderById(leaderId);

        const record =
          response?.data?.data ||
          response?.data?.leader ||
          response?.data ||
          response?.leader ||
          response;

        if (!record || typeof record !== "object") {
          throw new Error(
            "The leader profile could not be found."
          );
        }

        setLeader(record);
      } catch (err) {
        console.error(
          "Leader profile loading error:",
          err?.response?.data || err
        );

        setError(
          err?.response?.data?.message ||
          err?.message ||
          "Unable to load this leader's profile."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [leaderId, leader]
  );

  useEffect(() => {
    loadLeader();
  }, [leaderId]);

  // -------------------------------------------------------
  // PROFILE INFORMATION
  // -------------------------------------------------------

  const profile = useMemo(() => {
    const member = leader?.member;
    const user = member?.user || leader?.user;

    const name = getLeaderName(leader);

    const county = getValue(
      leader?.county,
      member?.county
    );

    const constituency = getValue(
      leader?.constituency,
      member?.constituency
    );

    const ward = getValue(
      leader?.ward,
      member?.ward
    );

    const phone = getValue(
      leader?.phone,
      member?.phone,
      user?.phone
    );

    const email = getValue(
      leader?.email,
      member?.email,
      user?.email
    );

    const biography = getValue(
      leader?.biography,
      leader?.bio,
      leader?.about,
      leader?.description
    );

    const portfolio = getValue(
      leader?.portfolio,
      leader?.department,
      leader?.category,
      leader?.responsibility
    );

    const memberNumber = getValue(
      member?.memberNumber,
      leader?.memberNumber
    );

    return {
      name,
      image: getLeaderImage(leader),
      position: getPositionLabel(leader),
      level: getLevelLabel(leader),
      county,
      constituency,
      ward,
      phone,
      email,
      biography,
      portfolio,
      memberNumber,
      gender: member?.gender || leader?.gender,
      appointmentType: leader?.appointmentType,
      termStart: leader?.termStart || leader?.startDate,
      termEnd: leader?.termEnd || leader?.endDate,
    };
  }, [leader]);

  // -------------------------------------------------------
  // CONTACT ACTIONS
  // -------------------------------------------------------

  const openPhone = useCallback(async () => {
    if (!profile.phone) return;

    const phone = String(profile.phone).replace(/\s/g, "");

    try {
      await Linking.openURL(`tel:${phone}`);
    } catch (err) {
      console.warn("Unable to open phone dialler:", err);
    }
  }, [profile.phone]);

  const openEmail = useCallback(async () => {
    if (!profile.email) return;

    try {
      await Linking.openURL(
        `mailto:${profile.email}`
      );
    } catch (err) {
      console.warn("Unable to open email application:", err);
    }
  }, [profile.email]);

  // -------------------------------------------------------
  // LOADING
  // -------------------------------------------------------

  if (loading && !leader) {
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
          Loading Leader Profile
        </Text>

        <Text style={styles.loadingSubtitle}>
          Retrieving leadership information...
        </Text>
      </SafeAreaView>
    );
  }

  // -------------------------------------------------------
  // ERROR
  // -------------------------------------------------------

  if (!leader && error) {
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
            name="person-remove-outline"
            size={32}
            color="#DC2626"
          />
        </View>

        <Text style={styles.errorTitle}>
          Profile Unavailable
        </Text>

        <Text style={styles.errorMessage}>
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => loadLeader()}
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
  // MAIN PROFILE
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
            onRefresh={() => loadLeader(true)}
            tintColor={PRIMARY}
            colors={[PRIMARY]}
          />
        }
      >
        {/* PROFILE HERO */}

        <View style={styles.hero}>
          <View style={styles.heroDecorationOne} />
          <View style={styles.heroDecorationTwo} />

          <View style={styles.heroTop}>
            <View style={styles.heroBrand}>
              <Ionicons
                name="shield-checkmark-outline"
                size={15}
                color={YELLOW}
              />

              <Text style={styles.heroBrandText}>
                JVP LEADERSHIP DIRECTORY
              </Text>
            </View>

            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeBadgeText}>
                LEADER PROFILE
              </Text>
            </View>
          </View>

          <View style={styles.profilePhotoContainer}>
            {profile.image ? (
              <Image
                source={{ uri: profile.image }}
                style={styles.profilePhoto}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.profilePhotoFallback}>
                <Text style={styles.profileInitials}>
                  {getInitials(profile.name)}
                </Text>
              </View>
            )}

            <View style={styles.profilePhotoBadge}>
              <Ionicons
                name="checkmark"
                size={13}
                color={PRIMARY}
              />
            </View>
          </View>

          <Text style={styles.profileName}>
            {profile.name}
          </Text>

          <Text style={styles.profilePosition}>
            {profile.position}
          </Text>

          <View style={styles.levelBadge}>
            <Ionicons
              name="ribbon-outline"
              size={13}
              color={YELLOW}
            />

            <Text style={styles.levelBadgeText}>
              {profile.level}
            </Text>
          </View>

          {profile.memberNumber ? (
            <View style={styles.memberNumberBadge}>
              <Ionicons
                name="card-outline"
                size={13}
                color="#FFFFFF"
              />

              <Text style={styles.memberNumberText}>
                {profile.memberNumber}
              </Text>
            </View>
          ) : null}
        </View>

        {/* LEADERSHIP INFORMATION */}

        <View style={styles.section}>
          <SectionHeading
            icon="briefcase-outline"
            title="Leadership Information"
          />

          <View style={styles.infoCard}>
            <InfoRow
              icon="ribbon-outline"
              label="Office"
              value={profile.position}
            />

            <InfoRow
              icon="business-outline"
              label="Leadership Level"
              value={profile.level}
            />

            {profile.portfolio ? (
              <InfoRow
                icon="folder-outline"
                label="Portfolio / Department"
                value={profile.portfolio}
              />
            ) : null}

            {profile.appointmentType ? (
              <InfoRow
                icon="people-outline"
                label="Appointment Type"
                value={String(
                  profile.appointmentType
                )
                  .replace(/_/g, " ")
                  .replace(/\b\w/g, (char) =>
                    char.toUpperCase()
                  )}
              />
            ) : null}

            {profile.termStart ? (
              <InfoRow
                icon="calendar-outline"
                label="Term Start"
                value={new Date(
                  profile.termStart
                ).toLocaleDateString()}
              />
            ) : null}

            {profile.termEnd ? (
              <InfoRow
                icon="calendar-outline"
                label="Term End"
                value={new Date(
                  profile.termEnd
                ).toLocaleDateString()}
              />
            ) : null}
          </View>
        </View>

        {/* JURISDICTION */}

        {(profile.county ||
          profile.constituency ||
          profile.ward) && (
          <View style={styles.section}>
            <SectionHeading
              icon="location-outline"
              title="Area of Representation"
            />

            <View style={styles.infoCard}>
              {profile.county ? (
                <InfoRow
                  icon="map-outline"
                  label="County"
                  value={profile.county}
                />
              ) : null}

              {profile.constituency ? (
                <InfoRow
                  icon="location-outline"
                  label="Constituency"
                  value={profile.constituency}
                />
              ) : null}

              {profile.ward ? (
                <InfoRow
                  icon="navigate-outline"
                  label="Ward"
                  value={profile.ward}
                />
              ) : null}
            </View>
          </View>
        )}

        {/* BIOGRAPHY */}

        {profile.biography ? (
          <View style={styles.section}>
            <SectionHeading
              icon="document-text-outline"
              title="About the Leader"
            />

            <View style={styles.biographyCard}>
              <Text style={styles.biographyText}>
                {profile.biography}
              </Text>
            </View>
          </View>
        ) : null}

        {/* CONTACT */}

        {(profile.phone || profile.email) && (
          <View style={styles.section}>
            <SectionHeading
              icon="chatbubbles-outline"
              title="Contact Information"
            />

            <View style={styles.contactCard}>
              {profile.phone ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.contactRow,
                    pressed && styles.pressed,
                  ]}
                  onPress={openPhone}
                >
                  <View style={styles.contactIcon}>
                    <Ionicons
                      name="call-outline"
                      size={18}
                      color={PRIMARY}
                    />
                  </View>

                  <View style={styles.contactInfo}>
                    <Text style={styles.contactLabel}>
                      Phone Number
                    </Text>

                    <Text style={styles.contactValue}>
                      {profile.phone}
                    </Text>
                  </View>

                  <Ionicons
                    name="open-outline"
                    size={16}
                    color="#8995A3"
                  />
                </Pressable>
              ) : null}

              {profile.email ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.contactRow,
                    pressed && styles.pressed,
                  ]}
                  onPress={openEmail}
                >
                  <View style={styles.contactIcon}>
                    <Ionicons
                      name="mail-outline"
                      size={18}
                      color={PRIMARY}
                    />
                  </View>

                  <View style={styles.contactInfo}>
                    <Text style={styles.contactLabel}>
                      Email Address
                    </Text>

                    <Text style={styles.contactValue}>
                      {profile.email}
                    </Text>
                  </View>

                  <Ionicons
                    name="open-outline"
                    size={16}
                    color="#8995A3"
                  />
                </Pressable>
              ) : null}
            </View>
          </View>
        )}

        {/* DIRECTORY FOOTER */}

        <View style={styles.directoryNote}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={PRIMARY}
          />

          <Text style={styles.directoryNoteText}>
            This profile is based on the leadership information
            available in the JVP Connect directory. Some
            information may not be publicly available.
          </Text>
        </View>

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
// SECTION HEADING
// ---------------------------------------------------------

function SectionHeading({ icon, title }) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionHeadingIcon}>
        <Ionicons
          name={icon}
          size={18}
          color={PRIMARY}
        />
      </View>

      <Text style={styles.sectionHeadingTitle}>
        {title}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------
// INFORMATION ROW
// ---------------------------------------------------------

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons
          name={icon}
          size={16}
          color={PRIMARY}
        />
      </View>

      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>
          {label}
        </Text>

        <Text style={styles.infoValue}>
          {String(value)}
        </Text>
      </View>
    </View>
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
    paddingBottom: 25,
    alignItems: "center",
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
    left: -75,
    bottom: -85,
  },

  heroTop: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },

  heroBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  heroBrandText: {
    fontSize: 8,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 0.7,
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: YELLOW,
  },

  activeBadgeText: {
    fontSize: 7,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },

  profilePhotoContainer: {
    position: "relative",
    marginBottom: 15,
  },

  profilePhoto: {
    width: 116,
    height: 116,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: YELLOW,
    backgroundColor: "#FFFFFF",
  },

  profilePhotoFallback: {
    width: 116,
    height: 116,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: YELLOW,
    backgroundColor: "#E8F0FA",
    alignItems: "center",
    justifyContent: "center",
  },

  profileInitials: {
    fontSize: 32,
    fontWeight: "900",
    color: PRIMARY,
  },

  profilePhotoBadge: {
    position: "absolute",
    right: -5,
    bottom: 3,
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: YELLOW,
    borderWidth: 3,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },

  profileName: {
    fontSize: 21,
    lineHeight: 28,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
  },

  profilePosition: {
    fontSize: 11,
    lineHeight: 17,
    fontWeight: "700",
    color: "#DCE8F3",
    textAlign: "center",
    marginTop: 5,
  },

  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 13,
  },

  levelBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  memberNumberBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 10,
  },

  memberNumberText: {
    fontSize: 9,
    fontWeight: "800",
    color: YELLOW,
    letterSpacing: 0.5,
  },

  // SECTIONS

  section: {
    marginHorizontal: 17,
    marginTop: 21,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 11,
  },

  sectionHeadingIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: "#E8F0FA",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionHeadingTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#172D48",
  },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E8EDF2",
    paddingHorizontal: 13,
    paddingVertical: 3,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F2F5",
  },

  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#8995A3",
  },

  infoValue: {
    fontSize: 11,
    lineHeight: 17,
    fontWeight: "800",
    color: "#172D48",
    marginTop: 3,
  },

  // BIOGRAPHY

  biographyCard: {
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E8EDF2",
  },

  biographyText: {
    fontSize: 11,
    lineHeight: 19,
    color: "#52677D",
  },

  // CONTACT

  contactCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E8EDF2",
    paddingHorizontal: 13,
  },

  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F2F5",
  },

  contactIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#E8F0FA",
    alignItems: "center",
    justifyContent: "center",
  },

  contactInfo: {
    flex: 1,
  },

  contactLabel: {
    fontSize: 9,
    color: "#8995A3",
    fontWeight: "700",
  },

  contactValue: {
    fontSize: 11,
    color: PRIMARY,
    fontWeight: "800",
    marginTop: 4,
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

  pressed: {
    opacity: 0.75,
  },
});
