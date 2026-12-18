
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  ScrollView,
  FlatList,
  StyleSheet,
  Pressable,
  StatusBar,
  Image,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { getNews } from "../../services/newsService";
import {
  getFeaturedEvents,
  getUpcomingEvents,
} from "../../services/eventService";

import { useAuth } from "../../context/AuthContext";
import { COLORS } from "../../constants/theme";

const CAROUSEL_INTERVAL = 10000;
const CAROUSEL_CARD_WIDTH = 285;
const CAROUSEL_GAP = 12;
const CAROUSEL_ITEM_SIZE = CAROUSEL_CARD_WIDTH + CAROUSEL_GAP;

// ---------------------------------------------------------
// IMAGE HELPERS
// ---------------------------------------------------------

const getImageUrl = (image) => {
  if (!image) return null;

  if (typeof image === "string") return image;

  return image?.url || image?.secure_url || image?.uri || null;
};

const getEventImage = (event) =>
  getImageUrl(
    event?.coverImage ||
      event?.featuredImage ||
      event?.bannerImage ||
      event?.image
  );

const getNewsImage = (article) =>
  getImageUrl(article?.featuredImage);

// ---------------------------------------------------------
// RESPONSE HELPERS
// ---------------------------------------------------------

const extractEvents = (response) => {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.events)) return response.events;
  if (Array.isArray(response?.data?.events)) return response.data.events;
  if (Array.isArray(response?.data?.items)) return response.data.items;

  return [];
};

const extractNews = (response) =>
  Array.isArray(response?.articles) ? response.articles : [];

const getNewsType = (article) => {
  const category = String(article?.category || "")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  return category === "announcements"
    ? "ANNOUNCEMENT"
    : "LATEST NEWS";
};

// ---------------------------------------------------------
// HOME SCREEN
// ---------------------------------------------------------

export default function HomeScreen({ navigation }) {
  const {
    user,
    member,
    loading: authLoading,
    isAuthenticated,
    membershipStatus,
    membershipNumber,
    membershipActive,
    membershipInactive,
    membershipExpired,
    needsPayment,
  } = useAuth();

  const carouselRef = useRef(null);
  const carouselIndexRef = useRef(0);

  const [newsItems, setNewsItems] = useState([]);
  const [eventItems, setEventItems] = useState([]);

  const [loadingContent, setLoadingContent] = useState(true);
  const [contentError, setContentError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [screenFocused, setScreenFocused] = useState(true);
  const [carouselIndex, setCarouselIndex] = useState(0);

  // -------------------------------------------------------
  // MEMBER PROFILE
  // -------------------------------------------------------

  const memberName = useMemo(() => {
    const fullName = [
      member?.firstName,
      member?.middleName,
      member?.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      fullName ||
      member?.user?.name ||
      user?.name ||
      user?.fullName ||
      ""
    );
  }, [member, user]);

  const firstName =
    member?.firstName ||
    member?.user?.firstName ||
    user?.firstName ||
    memberName.split(" ")[0] ||
    "";

  const profilePicture =
    member?.profilePicture ||
    member?.profilePhoto ||
    member?.avatar ||
    member?.photo ||
    member?.user?.profilePicture ||
    member?.user?.profilePhoto ||
    member?.user?.avatar ||
    member?.user?.photo ||
    user?.profilePicture ||
    user?.profilePhoto ||
    user?.avatar ||
    user?.photo ||
    null;

  const memberInitials = (memberName || user?.name || "JVP")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  // -------------------------------------------------------
  // MEMBERSHIP STATUS
  // -------------------------------------------------------

  const currentMembershipStatus =
    membershipStatus ||
    member?.membershipStatus ||
    "inactive";

  const isActiveMember =
    membershipActive === true ||
    currentMembershipStatus === "active";

  const isExpiredMember =
    membershipExpired === true ||
    currentMembershipStatus === "expired";

  const isPendingPayment =
    needsPayment === true ||
    currentMembershipStatus === "pending_payment";

  const isInactiveMember =
    membershipInactive === true ||
    currentMembershipStatus === "inactive";

  const memberNumber =
    membershipNumber ||
    member?.memberNumber ||
    member?.membershipNumber ||
    "";

  const membershipInfo = useMemo(() => {
    if (authLoading) {
      return {
        label: "Checking membership",
        color: "#64748B",
        action: "View Membership",
      };
    }

    if (!isAuthenticated || !member) {
      return {
        label: "Not Registered",
        color: "#64748B",
        action: "Join JVP",
      };
    }

    if (isActiveMember) {
      return {
        label: "Active Member",
        color: "#15803D",
        action: "View Membership",
      };
    }

    if (isExpiredMember) {
      return {
        label: "Membership Expired",
        color: "#B45309",
        action: "Review Membership",
      };
    }

    if (isPendingPayment) {
      return {
        label: "Pending Payment",
        color: "#B45309",
        action: "Complete Membership",
      };
    }

    if (isInactiveMember) {
      return {
        label: "Inactive Membership",
        color: "#DC2626",
        action: "Review Membership",
      };
    }

    return {
      label: "Membership Pending",
      color: "#64748B",
      action: "View Membership",
    };
  }, [
    authLoading,
    isAuthenticated,
    member,
    isActiveMember,
    isExpiredMember,
    isPendingPayment,
    isInactiveMember,
  ]);

  // -------------------------------------------------------
  // NAVIGATION
  // -------------------------------------------------------

  const openCommunity = useCallback(() => {
    navigation.navigate("Community");
  }, [navigation]);

  const openProfile = useCallback(() => {
    navigation.navigate("Profile");
  }, [navigation]);

  const openMessages = useCallback(() => {
    navigation.navigate("Messages");
  }, [navigation]);

  const openProgrammes = useCallback(() => {
    navigation.navigate("Programmes");
  }, [navigation]);

  const openLeadershipDirectory = useCallback(() => {
    navigation.navigate("LeadershipDirectory");
  }, [navigation]);

  const openCarouselItem = useCallback(
    (item) => {
      if (!item?.slug) return;

      if (item.type === "event") {
        navigation.navigate("EventDetails", {
          slug: item.slug,
        });
        return;
      }

      navigation.navigate("NewsArticle", {
        slug: item.slug,
      });
    },
    [navigation]
  );

  // -------------------------------------------------------
  // LOAD NEWS AND EVENTS
  // -------------------------------------------------------

  const loadFeaturedContent = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoadingContent(true);
      }

      setContentError("");

      try {
        const [newsResult, eventsResult] =
          await Promise.allSettled([
            getNews({
              page: 1,
              limit: 6,
              sort: "latest",
            }),
            getFeaturedEvents(6),
          ]);

        let loadedNews = [];
        let loadedEvents = [];

        if (newsResult.status === "fulfilled") {
          loadedNews = extractNews(newsResult.value);
        }

        if (eventsResult.status === "fulfilled") {
          loadedEvents = extractEvents(eventsResult.value);
        } else {
          try {
            const upcomingResponse = await getUpcomingEvents(6);
            loadedEvents = extractEvents(upcomingResponse);
          } catch (eventError) {
            console.warn(
              "Unable to load upcoming events:",
              eventError
            );
          }
        }

        setNewsItems(loadedNews);
        setEventItems(loadedEvents);

        if (
          newsResult.status === "rejected" &&
          eventsResult.status === "rejected" &&
          loadedEvents.length === 0
        ) {
          setContentError(
            "Unable to load JVP news and events. Please try again."
          );
        }
      } catch (error) {
        setContentError(
          error?.response?.data?.message ||
            "Unable to load JVP updates."
        );
      } finally {
        setLoadingContent(false);
        setRefreshing(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      setScreenFocused(true);
      loadFeaturedContent();

      return () => {
        setScreenFocused(false);
      };
    }, [loadFeaturedContent])
  );

  // -------------------------------------------------------
  // COMBINED CAROUSEL DATA
  // -------------------------------------------------------

  const carouselItems = useMemo(() => {
    const news = newsItems
      .filter((article) => article?.slug)
      .map((article) => ({
        id: article._id || article.slug,
        slug: article.slug,
        title: article.title || "JVP Update",
        image: getNewsImage(article),
        type: "news",
        label: getNewsType(article),
        date:
          article?.publishedAt ||
          article?.createdAt ||
          article?.updatedAt,
      }));

    const events = eventItems
      .filter((event) => event?.slug)
      .map((event) => ({
        id: event._id || event.slug,
        slug: event.slug,
        title: event.title || "JVP Event",
        image: getEventImage(event),
        type: "event",
        label: "UPCOMING EVENT",
        date: event.startDate || event.createdAt,
      }));

    return [...news, ...events];
  }, [newsItems, eventItems]);

  useEffect(() => {
    carouselIndexRef.current = 0;
    setCarouselIndex(0);

    requestAnimationFrame(() => {
      carouselRef.current?.scrollToOffset({
        offset: 0,
        animated: false,
      });
    });
  }, [carouselItems.length]);

  // -------------------------------------------------------
  // AUTOMATIC CAROUSEL SCROLLING
  // -------------------------------------------------------

  useEffect(() => {
    if (
      !screenFocused ||
      loadingContent ||
      carouselItems.length <= 1
    ) {
      return undefined;
    }

    const interval = setInterval(() => {
      const nextIndex =
        (carouselIndexRef.current + 1) %
        carouselItems.length;

      carouselIndexRef.current = nextIndex;
      setCarouselIndex(nextIndex);

      carouselRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    }, CAROUSEL_INTERVAL);

    return () => clearInterval(interval);
  }, [
    screenFocused,
    loadingContent,
    carouselItems.length,
  ]);

  const handleCarouselScroll = useCallback((event) => {
    const offsetX = event.nativeEvent.contentOffset.x;

    const index = Math.round(
      offsetX / CAROUSEL_ITEM_SIZE
    );

    carouselIndexRef.current = index;
    setCarouselIndex(index);
  }, []);

  const handleScrollToIndexFailed = useCallback(
    (info) => {
      carouselRef.current?.scrollToOffset({
        offset: info.index * CAROUSEL_ITEM_SIZE,
        animated: true,
      });
    },
    []
  );

  // -------------------------------------------------------
  // MEMBERSHIP-AWARE QUICK ACCESS
  // -------------------------------------------------------

  const quickActions = useMemo(() => {
    const publicActions = [
      {
        icon: "calendar-outline",
        title: "Events",
        color: "#E8F0FA",
        onPress: openProgrammes,
      },
      {
        icon: "rocket-outline",
        title: "Programmes",
        color: "#FFF2D9",
        onPress: openProgrammes,
      },
      {
        icon: "briefcase-outline",
        title: "Opportunities",
        color: "#E8F5EF",
        onPress: openProgrammes,
      },
      {
        icon: "newspaper-outline",
        title: "News & Updates",
        color: "#F9EDEF",
        onPress: openCommunity,
      },
    ];

    if (authLoading) {
      return publicActions;
    }

    if (isAuthenticated && isActiveMember) {
      return [
        ...publicActions,
        {
          icon: "chatbubbles-outline",
          title: "Messages",
          color: "#EEEAF8",
          onPress: openMessages,
        },
        {
          icon: "card-outline",
          title: "My Membership",
          color: "#E8F2F5",
          onPress: openProfile,
        },
      ];
    }

    if (isAuthenticated && isPendingPayment) {
      return [
        ...publicActions,
        {
          icon: "people-outline",
          title: "Community",
          color: "#E8F2F5",
          onPress: openCommunity,
        },
        {
          icon: "card-outline",
          title: "Complete Membership",
          color: "#FFF2D9",
          onPress: openProfile,
        },
      ];
    }

    if (
      isAuthenticated &&
      (isExpiredMember || isInactiveMember)
    ) {
      return [
        ...publicActions,
        {
          icon: "people-outline",
          title: "Community",
          color: "#E8F2F5",
          onPress: openCommunity,
        },
        {
          icon: "refresh-circle-outline",
          title: "Membership",
          color: "#FFF2D9",
          onPress: openProfile,
        },
      ];
    }

    return [
      ...publicActions,
      {
        icon: "people-outline",
        title: "Community",
        color: "#E8F2F5",
        onPress: openCommunity,
      },
      {
        icon: "person-add-outline",
        title: "Join JVP",
        color: "#FFF2D9",
        onPress: openProfile,
      },
    ];
  }, [
    authLoading,
    isAuthenticated,
    isActiveMember,
    isPendingPayment,
    isExpiredMember,
    isInactiveMember,
    openProgrammes,
    openCommunity,
    openMessages,
    openProfile,
  ]);

  const welcomeDescription =
    "Stay connected, discover opportunities and make an impact across our coastal communities.";

  const welcomeTitle = isActiveMember
    ? `Welcome back, ${firstName || "Member"}!`
    : isAuthenticated
      ? `Welcome, ${firstName || "Member"}!`
      : "Welcome to JVP!";

  // -------------------------------------------------------
  // SCREEN
  // -------------------------------------------------------

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top"]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="#032F5E"
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadFeaturedContent(true)}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* MEMBERSHIP HEADER */}

        <View style={styles.homeHeader}>
          <View style={styles.headerDecorationOne} />
          <View style={styles.headerDecorationTwo} />

          <View style={styles.homeHeaderTop}>
            <View style={styles.homeBrand}>
  <View style={styles.homeLogoContainer}>
    <Image
      source={require("../../../assets/jvp-logo.png")}
      style={styles.homeLogo}
      resizeMode="contain"
    />
  </View>

  <View>
    <Text style={styles.homeBrandName}>
      JVP CONNECT
    </Text>
    <Text style={styles.homeBrandSubtitle}>
      JUMUIYA YA VIJANA WA PWANI
    </Text>
  </View>
</View>

            <View style={styles.headerActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.headerNotification,
                  pressed && styles.pressed,
                ]}
                onPress={openCommunity}
                accessibilityRole="button"
                accessibilityLabel="Notifications and community"
              >
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color="#FFFFFF"
                />
                <View style={styles.headerNotificationDot} />
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.headerAvatarButton,
                  pressed && styles.pressed,
                ]}
                onPress={openProfile}
                accessibilityRole="button"
                accessibilityLabel="Open profile"
              >
                {profilePicture ? (
                  <Image
                    source={{ uri: profilePicture }}
                    style={styles.headerAvatar}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.headerAvatarFallback}>
                    <Text style={styles.headerAvatarInitials}>
                      {memberInitials}
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>
          </View>

          <View style={styles.homeWelcomeContent}>
            <Text style={styles.homeWelcomeEyebrow}>
              {isActiveMember
                ? "YOUR JVP MEMBERSHIP"
                : "WELCOME TO JVP CONNECT"}
            </Text>

            <Text style={styles.homeWelcomeTitle}>
              {welcomeTitle}
            </Text>

            {isActiveMember && memberNumber ? (
              <View style={styles.homeMemberNumber}>
                <Ionicons
                  name="card-outline"
                  size={14}
                  color="#F4C542"
                />
                <Text style={styles.homeMemberNumberText}>
                  {memberNumber}
                </Text>
              </View>
            ) : (
              <View style={styles.homeMembershipStatus}>
                <View
                  style={[
                    styles.homeMembershipStatusDot,
                    { backgroundColor: membershipInfo.color },
                  ]}
                />
                <Text style={styles.homeMembershipStatusText}>
                  {membershipInfo.label}
                </Text>
              </View>
            )}

            <Text style={styles.homeWelcomeDescription}>
              {welcomeDescription}
            </Text>

            {!authLoading && !isActiveMember && (
              <Pressable
                style={({ pressed }) => [
                  styles.homeMembershipAction,
                  pressed && styles.pressed,
                ]}
                onPress={openProfile}
              >
                <Text style={styles.homeMembershipActionText}>
                  {membershipInfo.action}
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={14}
                  color="#032F5E"
                />
              </Pressable>
            )}
          </View>

          <View style={styles.homeHeaderBottomLine} />
        </View>

        {/* LATEST NEWS, ANNOUNCEMENTS AND EVENTS */}

        <View style={styles.featuredSection}>
          <View style={styles.featuredSectionHeader}>
            <View>
              <Text style={styles.featuredSectionTitle}>
                Latest from JVP
              </Text>
              <Text style={styles.featuredSectionSubtitle}>
                News, announcements and events
              </Text>
            </View>

            <Pressable
              onPress={openCommunity}
              hitSlop={10}
              style={styles.featuredViewAll}
            >
              <Text style={styles.featuredViewAllText}>
                Explore
              </Text>
              <Ionicons
                name="arrow-forward"
                size={13}
                color={COLORS.primary}
              />
            </Pressable>
          </View>

          {loadingContent ? (
            <View style={styles.carouselLoading}>
              <ActivityIndicator
                size="small"
                color={COLORS.primary}
              />
              <Text style={styles.carouselLoadingText}>
                Loading JVP updates...
              </Text>
            </View>
          ) : carouselItems.length > 0 ? (
            <>
              <FlatList
                ref={carouselRef}
                data={carouselItems}
                keyExtractor={(item) => String(item.id)}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselContent}
                ItemSeparatorComponent={() => (
                  <View style={{ width: CAROUSEL_GAP }} />
                )}
                snapToInterval={CAROUSEL_ITEM_SIZE}
                snapToAlignment="start"
                decelerationRate="fast"
                disableIntervalMomentum
                getItemLayout={(_, index) => ({
                  length: CAROUSEL_ITEM_SIZE,
                  offset: CAROUSEL_ITEM_SIZE * index,
                  index,
                })}
                onMomentumScrollEnd={handleCarouselScroll}
                onScrollToIndexFailed={handleScrollToIndexFailed}
                renderItem={({ item }) => (
                  <Pressable
                    style={({ pressed }) => [
                      styles.carouselCard,
                      pressed && styles.cardPressed,
                    ]}
                    onPress={() => openCarouselItem(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${item.type}: ${item.title}`}
                  >
                    {item.image ? (
                      <Image
                        source={{ uri: item.image }}
                        style={styles.carouselImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.carouselPlaceholder}>
                        <Ionicons
                          name={
                            item.type === "event"
                              ? "calendar-outline"
                              : "newspaper-outline"
                          }
                          size={45}
                          color="#FFFFFF"
                        />
                      </View>
                    )}

                    <View style={styles.carouselImageOverlay} />

                    <View style={styles.carouselTypeBadge}>
                      <Ionicons
                        name={
                          item.type === "event"
                            ? "calendar-outline"
                            : item.label === "ANNOUNCEMENT"
                              ? "megaphone-outline"
                              : "newspaper-outline"
                        }
                        size={11}
                        color="#FFFFFF"
                      />
                      <Text style={styles.carouselTypeText}>
                        {item.label}
                      </Text>
                    </View>

                    <View style={styles.carouselTitleContainer}>
                      <Text
                        style={styles.carouselTitle}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>

                      <View style={styles.carouselOpenIcon}>
                        <Ionicons
                          name="arrow-forward"
                          size={15}
                          color="#032F5E"
                        />
                      </View>
                    </View>
                  </Pressable>
                )}
              />

              {carouselItems.length > 1 && (
                <View style={styles.carouselIndicators}>
                  {carouselItems.map((item, index) => (
                    <View
                      key={`indicator-${item.id}`}
                      style={[
                        styles.carouselIndicator,
                        carouselIndex === index &&
                          styles.carouselIndicatorActive,
                      ]}
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.carouselEmpty}>
              <Ionicons
                name={
                  contentError
                    ? "cloud-offline-outline"
                    : "newspaper-outline"
                }
                size={25}
                color={COLORS.primary}
              />

              <Text style={styles.carouselEmptyText}>
                {contentError ||
                  "No news, announcements or events available yet."}
              </Text>

              <Pressable
                onPress={() => loadFeaturedContent()}
                style={styles.carouselRetry}
              >
                <Text style={styles.carouselRetryText}>
                  Try Again
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* COMPACT QUICK ACCESS */}

        <View style={styles.quickSection}>
          <View style={styles.quickSectionHeader}>
            <Text style={styles.quickSectionTitle}>
              Quick Access
            </Text>

            <Text style={styles.quickSectionSubtitle}>
              {isActiveMember
                ? "Your JVP tools"
                : "Explore JVP"}
            </Text>
          </View>

          <View style={styles.quickGrid}>
            {quickActions.map((action) => (
              <QuickAction
                key={action.title}
                {...action}
              />
            ))}
          </View>
        </View>

        {/* FULL-WIDTH JVP LEADERSHIP DIRECTORY — LAST SECTION */}

        <Pressable
          style={({ pressed }) => [
            styles.leadershipSection,
            pressed && styles.leadershipPressed,
          ]}
          onPress={openLeadershipDirectory}
          accessibilityRole="button"
          accessibilityLabel="Explore the JVP Leadership Directory"
        >
          <View style={styles.leadershipAccent} />

          <View style={styles.leadershipContent}>
            <View style={styles.leadershipTop}>
              <Image
                source={require("../../../assets/jvp-logo.png")}
                style={styles.leadershipLogo}
                resizeMode="contain"
              />

              <View style={styles.leadershipHeading}>
                <Text style={styles.leadershipEyebrow}>
                  OFFICIAL DIRECTORY
                </Text>

                <Text style={styles.leadershipTitle}>
                  Our Leadership
                </Text>

                <Text style={styles.leadershipSubtitle}>
                  Serving young people across the Coast.
                </Text>
              </View>

              <View style={styles.leadershipArrow}>
                <Ionicons
                  name="arrow-forward"
                  size={19}
                  color="#032F5E"
                />
              </View>
            </View>

            <View style={styles.leadershipBottom}>
              <View style={styles.leadershipStat}>
                <Ionicons
                  name="location-outline"
                  size={14}
                  color="#F4C542"
                />
                <Text style={styles.leadershipStatText}>
                  6 Coastal Counties
                </Text>
              </View>

              <View style={styles.leadershipDivider} />

              <View style={styles.leadershipStat}>
                <Ionicons
                  name="globe-outline"
                  size={14}
                  color="#F4C542"
                />
                <Text style={styles.leadershipStatText}>
                  Regional Leadership
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------
// QUICK ACTION CARD
// ---------------------------------------------------------

function QuickAction({
  icon,
  title,
  color,
  onPress,
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.quickCard,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View
        style={[
          styles.quickIcon,
          { backgroundColor: color },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={COLORS.primary}
        />
      </View>

      <Text
        style={styles.quickTitle}
        numberOfLines={2}
      >
        {title}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------
// STYLES
// ---------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#032F5E",
  },

  scrollView: {
    flex: 1,
    backgroundColor: "#F4F6F9",
  },

  scrollContent: {
    paddingBottom: 0,
  },

  // HEADER

  homeHeader: {
    width: "100%",
    backgroundColor: "#032F5E",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 23,
    overflow: "hidden",
    position: "relative",
  },

  headerDecorationOne: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(255,255,255,0.035)",
    right: -85,
    top: -105,
  },

  headerDecorationTwo: {
    position: "absolute",
    width: 145,
    height: 145,
    borderRadius: 73,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    right: 45,
    bottom: -105,
  },

  homeHeaderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  homeBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  homeLogoContainer: {
  width: 42,
  height: 42,
  borderRadius: 12,
  backgroundColor: "#FFFFFF",
  alignItems: "center",
  justifyContent: "center",
  padding: 4,
  elevation: 2,
  shadowColor: "#000000",
  shadowOffset: {
    width: 0,
    height: 1,
  },
  shadowOpacity: 0.12,
  shadowRadius: 3,
},

  homeLogo: {
    width: 34,
    height: 34,
  },

  homeBrandName: {
    fontSize: 12,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 1.1,
  },

  homeBrandSubtitle: {
    fontSize: 7,
    fontWeight: "700",
    color: "#B9CDE0",
    letterSpacing: 0.7,
    marginTop: 3,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  headerNotification: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  headerNotificationDot: {
    position: "absolute",
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#F4C542",
    borderWidth: 1,
    borderColor: "#032F5E",
  },

  headerAvatarButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#F4C542",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },

  headerAvatar: {
    width: "100%",
    height: "100%",
  },

  headerAvatarFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E9F0F7",
  },

  headerAvatarInitials: {
    fontSize: 13,
    fontWeight: "900",
    color: "#032F5E",
  },

  homeWelcomeContent: {
    marginTop: 22,
    position: "relative",
    zIndex: 1,
  },

  homeWelcomeEyebrow: {
    fontSize: 9,
    fontWeight: "900",
    color: "#F4C542",
    letterSpacing: 1.5,
    marginBottom: 6,
  },

  homeWelcomeTitle: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  homeMemberNumber: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    marginTop: 9,
  },

  homeMemberNumberText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#F4C542",
    letterSpacing: 0.5,
  },

  homeMembershipStatus: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    marginTop: 9,
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  homeMembershipStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  homeMembershipStatusText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  homeWelcomeDescription: {
    fontSize: 11,
    lineHeight: 18,
    color: "#DCE8F3",
    marginTop: 11,
    maxWidth: 315,
  },

  homeMembershipAction: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    backgroundColor: "#F4C542",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 9,
    marginTop: 13,
  },

  homeMembershipActionText: {
    fontSize: 10,
    fontWeight: "900",
    color: "#032F5E",
  },

  homeHeaderBottomLine: {
    position: "absolute",
    bottom: 0,
    left: 20,
    width: 65,
    height: 4,
    backgroundColor: "#F4C542",
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },

  // FEATURED CONTENT

  featuredSection: {
    marginTop: 19,
  },

  featuredSectionHeader: {
    marginHorizontal: 20,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  featuredSectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#172D48",
  },

  featuredSectionSubtitle: {
    fontSize: 11,
    color: "#8995A3",
    marginTop: 4,
  },

  featuredViewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  featuredViewAllText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "900",
  },

  carouselContent: {
    paddingHorizontal: 18,
    paddingBottom: 3,
  },

  carouselCard: {
    width: CAROUSEL_CARD_WIDTH,
    height: 157,
    borderRadius: 17,
    overflow: "hidden",
    backgroundColor: "#032F5E",
    position: "relative",
  },

  carouselImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },

  carouselPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#174B78",
    justifyContent: "center",
    alignItems: "center",
  },

  carouselImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(3,22,43,0.47)",
  },

  carouselTypeBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: "rgba(3,47,94,0.88)",
  },

  carouselTypeText: {
    fontSize: 8,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 0.6,
  },

  carouselTitleContainer: {
    position: "absolute",
    left: 13,
    right: 13,
    bottom: 13,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 10,
  },

  carouselTitle: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  carouselOpenIcon: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "#F4C542",
    alignItems: "center",
    justifyContent: "center",
  },

  carouselIndicators: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    marginTop: 10,
  },

  carouselIndicator: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: "#CCD5DF",
  },

  carouselIndicatorActive: {
    width: 19,
    backgroundColor: COLORS.primary,
  },

  carouselLoading: {
    height: 157,
    marginHorizontal: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E8EDF2",
    alignItems: "center",
    justifyContent: "center",
  },

  carouselLoadingText: {
    fontSize: 11,
    color: "#8995A3",
    marginTop: 9,
  },

  carouselEmpty: {
    minHeight: 130,
    marginHorizontal: 18,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E8EDF2",
    alignItems: "center",
    justifyContent: "center",
  },

  carouselEmptyText: {
    fontSize: 11,
    color: "#8995A3",
    textAlign: "center",
    marginTop: 9,
    lineHeight: 17,
  },

  carouselRetry: {
    backgroundColor: "#EDF3FA",
    borderRadius: 9,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginTop: 10,
  },

  carouselRetryText: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: "900",
  },

  // QUICK ACCESS

  quickSection: {
    marginTop: 22,
    marginHorizontal: 18,
  },

  quickSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 11,
    paddingHorizontal: 2,
  },

  quickSectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#172D48",
  },

  quickSectionSubtitle: {
    fontSize: 10,
    fontWeight: "600",
    color: "#8995A3",
  },

  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    columnGap: 9,
    rowGap: 9,
  },

  quickCard: {
    width: "31.5%",
    minHeight: 91,
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E8EDF2",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
    paddingVertical: 10,
    elevation: 1,
    shadowColor: "#172D48",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.035,
    shadowRadius: 3,
  },

  quickIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 7,
  },

  quickTitle: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    color: "#172D48",
    textAlign: "center",
  },

  // FULL-WIDTH LEADERSHIP DIRECTORY

  leadershipSection: {
    width: "100%",
    marginTop: 25,
    backgroundColor: "#032F5E",
    paddingHorizontal: 20,
    paddingVertical: 15,
    overflow: "hidden",
    position: "relative",
    borderTopWidth: 1,
    borderTopColor: "#174B78",
    borderBottomWidth: 1,
    borderBottomColor: "#174B78",
  },

  leadershipAccent: {
    position: "absolute",
    width: 115,
    height: 115,
    borderRadius: 58,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    right: -35,
    top: -65,
  },

  leadershipContent: {
    width: "100%",
    position: "relative",
    zIndex: 1,
  },

  leadershipTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  leadershipLogo: {
    width: 43,
    height: 43,
    marginRight: 12,
  },

  leadershipHeading: {
    flex: 1,
  },

  leadershipEyebrow: {
    fontSize: 8,
    fontWeight: "900",
    color: "#F4C542",
    letterSpacing: 1.1,
    marginBottom: 3,
  },

  leadershipTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  leadershipSubtitle: {
    fontSize: 10,
    color: "#DCE8F3",
    marginTop: 3,
  },

  leadershipArrow: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#F4C542",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 9,
  },

  leadershipBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginTop: 13,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
  },

  leadershipStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  leadershipStatText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  leadershipDivider: {
    width: 1,
    height: 15,
    backgroundColor: "rgba(255,255,255,0.25)",
  },

  // INTERACTIONS

  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },

  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },

  leadershipPressed: {
    opacity: 0.9,
  },
});
