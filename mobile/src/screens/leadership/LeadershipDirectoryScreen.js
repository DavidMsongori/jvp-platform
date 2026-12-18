
import React, { useMemo, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  primary: "#032F5E",
  yellow: "#F4C542",
  background: "#F4F6F9",
  white: "#FFFFFF",
  text: "#172D48",
  muted: "#8190A0",
  border: "#E7ECF2",
};

const COUNTIES = [
  {
    name: "Mombasa",
    code: "MSA",
    description: "Island and coastal leadership",
    icon: "business-outline",
    number: "01",
  },
  {
    name: "Kwale",
    code: "KWL",
    description: "Southern Coast leadership",
    icon: "leaf-outline",
    number: "02",
  },
  {
    name: "Kilifi",
    code: "KLF",
    description: "North Coast leadership",
    icon: "sunny-outline",
    number: "03",
  },
  {
    name: "Tana River",
    code: "TRV",
    description: "River and hinterland leadership",
    icon: "water-outline",
    number: "04",
  },
  {
    name: "Lamu",
    code: "LMU",
    description: "Archipelago leadership",
    icon: "boat-outline",
    number: "05",
  },
  {
    name: "Taita Taveta",
    code: "TTV",
    description: "Highlands and inland leadership",
    icon: "map-outline",
    number: "06",
  },
];

export default function LeadershipDirectoryScreen({
  navigation,
}) {
  const [search, setSearch] = useState("");

  const filteredCounties = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return COUNTIES;

    return COUNTIES.filter((county) => {
      return (
        county.name.toLowerCase().includes(query) ||
        county.code.toLowerCase().includes(query) ||
        county.description.toLowerCase().includes(query)
      );
    });
  }, [search]);

  const openCounty = (county) => {
    navigation.navigate("CountyLeadership", {
      county: county.name,
    });
  };

  const openRegional = () => {
    navigation.navigate("RegionalLeadership");
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={["bottom"]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.primary}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View style={styles.headerDecorationOne} />
          <View style={styles.headerDecorationTwo} />

          <View style={styles.headerTop}>
            <View style={styles.headerIcon}>
              <Ionicons
                name="people-outline"
                size={23}
                color={COLORS.yellow}
              />
            </View>

            <View style={styles.headerLabel}>
              <Text style={styles.headerEyebrow}>
                JVP CONNECT
              </Text>

              <Text style={styles.headerLabelText}>
                LEADERSHIP DIRECTORY
              </Text>
            </View>

            <View style={styles.coastBadge}>
              <Ionicons
                name="location-outline"
                size={12}
                color={COLORS.yellow}
              />

              <Text style={styles.coastBadgeText}>
                COAST
              </Text>
            </View>
          </View>

          <Text style={styles.headerTitle}>
            Meet Your{"\n"}
            <Text style={styles.headerTitleAccent}>
              JVP Leaders
            </Text>
          </Text>

          <Text style={styles.headerDescription}>
            Explore the leadership teams representing
            young people across the six coastal counties
            and the regional JVP structure.
          </Text>

          <View style={styles.headerStats}>
            <View style={styles.headerStat}>
              <Text style={styles.headerStatNumber}>
                06
              </Text>

              <Text style={styles.headerStatLabel}>
                COUNTIES
              </Text>
            </View>

            <View style={styles.headerStatDivider} />

            <View style={styles.headerStat}>
              <Text style={styles.headerStatNumber}>
                01
              </Text>

              <Text style={styles.headerStatLabel}>
                REGION
              </Text>
            </View>

            <View style={styles.headerStatDivider} />

            <View style={styles.headerStat}>
              <Text style={styles.headerStatNumber}>
                JVP
              </Text>

              <Text style={styles.headerStatLabel}>
                NETWORK
              </Text>
            </View>
          </View>
        </View>

        {/* REGIONAL LEADERSHIP */}

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionHeadingLeft}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="globe-outline"
                  size={18}
                  color={COLORS.primary}
                />
              </View>

              <View>
                <Text style={styles.sectionTitle}>
                  Regional Leadership
                </Text>

                <Text style={styles.sectionSubtitle}>
                  The leadership of JVP across the Coast
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={openRegional}
            style={({ pressed }) => [
              styles.regionalCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.regionalArtwork}>
              <View style={styles.regionalArtworkCircle}>
                <Ionicons
                  name="people"
                  size={35}
                  color={COLORS.yellow}
                />
              </View>

              <View style={styles.regionalArtworkSmall}>
                <Ionicons
                  name="star"
                  size={12}
                  color={COLORS.primary}
                />
              </View>
            </View>

            <View style={styles.regionalContent}>
              <View style={styles.regionalTag}>
                <Text style={styles.regionalTagText}>
                  REGIONAL STRUCTURE
                </Text>
              </View>

              <Text style={styles.regionalTitle}>
                JVP Regional Team
              </Text>

              <Text style={styles.regionalDescription}>
                Explore the Regional President, Deputy
                President, Prime Cabinet Secretary and
                Regional Cabinet Secretaries.
              </Text>

              <View style={styles.regionalAction}>
                <Text style={styles.regionalActionText}>
                  Explore Regional Leaders
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={16}
                  color={COLORS.primary}
                />
              </View>
            </View>
          </Pressable>
        </View>

        {/* COUNTY DIRECTORY */}

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionHeadingLeft}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="map-outline"
                  size={18}
                  color={COLORS.primary}
                />
              </View>

              <View>
                <Text style={styles.sectionTitle}>
                  County Leadership
                </Text>

                <Text style={styles.sectionSubtitle}>
                  Select a county to explore its leaders
                </Text>
              </View>
            </View>

            <View style={styles.countyCount}>
              <Text style={styles.countyCountText}>
                {filteredCounties.length} / 6
              </Text>
            </View>
          </View>

          {/* SEARCH */}

          <View style={styles.searchContainer}>
            <Ionicons
              name="search-outline"
              size={19}
              color={COLORS.muted}
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search a county..."
              placeholderTextColor="#9AA6B2"
              style={styles.searchInput}
              returnKeyType="search"
              autoCapitalize="none"
            />

            {search.length > 0 && (
              <Pressable
                onPress={() => setSearch("")}
                hitSlop={10}
              >
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={COLORS.muted}
                />
              </Pressable>
            )}
          </View>

          {/* COUNTY GRID */}

          <View style={styles.countyGrid}>
            {filteredCounties.map((county) => (
              <Pressable
                key={county.code}
                onPress={() => openCounty(county)}
                style={({ pressed }) => [
                  styles.countyCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.countyCardTop}>
                  <View style={styles.countyIcon}>
                    <Ionicons
                      name={county.icon}
                      size={21}
                      color={COLORS.primary}
                    />
                  </View>

                  <Text style={styles.countyNumber}>
                    {county.number}
                  </Text>
                </View>

                <Text style={styles.countyName}>
                  {county.name}
                </Text>

                <Text style={styles.countyDescription}>
                  {county.description}
                </Text>

                <View style={styles.countyCardFooter}>
                  <Text style={styles.countyExploreText}>
                    View Leadership
                  </Text>

                  <View style={styles.countyArrow}>
                    <Ionicons
                      name="arrow-forward"
                      size={13}
                      color={COLORS.primary}
                    />
                  </View>
                </View>
              </Pressable>
            ))}
          </View>

          {filteredCounties.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons
                name="search-outline"
                size={29}
                color="#A0AAB5"
              />

              <Text style={styles.emptyTitle}>
                No County Found
              </Text>

              <Text style={styles.emptyDescription}>
                Try searching for another county.
              </Text>

              <Pressable
                onPress={() => setSearch("")}
                style={styles.clearSearchButton}
              >
                <Text style={styles.clearSearchText}>
                  Clear Search
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* DIRECTORY INFORMATION */}

        <View style={styles.informationCard}>
          <View style={styles.informationIcon}>
            <Ionicons
              name="information-circle-outline"
              size={21}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.informationContent}>
            <Text style={styles.informationTitle}>
              About This Directory
            </Text>

            <Text style={styles.informationDescription}>
              The directory brings together JVP regional
              and county leadership. Select a leadership
              structure to view its office holders and
              individual profiles.
            </Text>
          </View>
        </View>

        {/* FOOTER */}

        <View style={styles.footer}>
          <View style={styles.footerLogo}>
            <Ionicons
              name="people"
              size={17}
              color={COLORS.yellow}
            />
          </View>

          <Text style={styles.footerTitle}>
            JUMUIYA YA VIJANA WA PWANI
          </Text>

          <Text style={styles.footerSubtitle}>
            Diverse Youth. One Coast. Shared Future.
          </Text>

          <Text style={styles.footerCopyright}>
            JVP Connect
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------
// STYLES
// ---------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  // HEADER

  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 25,
    overflow: "hidden",
  },

  headerDecorationOne: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    top: -120,
    right: -90,
  },

  headerDecorationTwo: {
    position: "absolute",
    width: 145,
    height: 145,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.035)",
    bottom: -95,
    left: -60,
  },

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerLabel: {
    flex: 1,
  },

  headerEyebrow: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.2,
    color: COLORS.yellow,
  },

  headerLabelText: {
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.white,
    letterSpacing: 0.7,
    marginTop: 3,
  },

  coastBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.12)",
  },

  coastBadgeText: {
    fontSize: 8,
    fontWeight: "900",
    color: COLORS.white,
    letterSpacing: 0.7,
  },

  headerTitle: {
    fontSize: 29,
    lineHeight: 36,
    fontWeight: "900",
    color: COLORS.white,
    marginTop: 27,
  },

  headerTitleAccent: {
    color: COLORS.yellow,
  },

  headerDescription: {
    fontSize: 11,
    lineHeight: 19,
    color: "#D7E3EF",
    marginTop: 9,
    maxWidth: 315,
  },

  headerStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.14)",
  },

  headerStat: {
    flex: 1,
  },

  headerStatNumber: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.yellow,
  },

  headerStatLabel: {
    fontSize: 8,
    fontWeight: "800",
    color: "#D7E3EF",
    letterSpacing: 0.8,
    marginTop: 3,
  },

  headerStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: "rgba(255,255,255,0.16)",
    marginHorizontal: 12,
  },

  // SECTIONS

  section: {
    marginHorizontal: 17,
    marginTop: 23,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  sectionHeadingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },

  sectionIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: "#E7EEF7",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 4,
  },

  // REGIONAL CARD

  regionalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E4EAF1",
    overflow: "hidden",
    flexDirection: "row",
    minHeight: 174,
  },

  regionalArtwork: {
    width: 108,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },

  regionalArtworkCircle: {
    width: 70,
    height: 70,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  regionalArtworkSmall: {
    position: "absolute",
    right: 13,
    bottom: 25,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: COLORS.yellow,
    alignItems: "center",
    justifyContent: "center",
  },

  regionalContent: {
    flex: 1,
    padding: 13,
    justifyContent: "center",
  },

  regionalTag: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF6D9",
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 5,
  },

  regionalTagText: {
    fontSize: 7,
    fontWeight: "900",
    color: "#866515",
    letterSpacing: 0.4,
  },

  regionalTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.primary,
    marginTop: 9,
  },

  regionalDescription: {
    fontSize: 9,
    lineHeight: 15,
    color: "#718093",
    marginTop: 6,
  },

  regionalAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EEF1F5",
  },

  regionalActionText: {
    fontSize: 9,
    fontWeight: "900",
    color: COLORS.primary,
  },

  // COUNTY SECTION

  countyCount: {
    backgroundColor: "#E8EEF6",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },

  countyCountText: {
    fontSize: 9,
    fontWeight: "900",
    color: COLORS.primary,
  },

  searchContainer: {
    height: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 13,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 13,
  },

  searchInput: {
    flex: 1,
    fontSize: 11,
    color: COLORS.text,
    paddingVertical: 0,
  },

  countyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },

  countyCard: {
    width: "48.3%",
    minHeight: 155,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E6EBF1",
    padding: 12,
  },

  countyCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  countyIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#E8F0FA",
    alignItems: "center",
    justifyContent: "center",
  },

  countyNumber: {
    fontSize: 10,
    fontWeight: "900",
    color: "#C2CBD5",
  },

  countyName: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.primary,
    marginTop: 13,
  },

  countyDescription: {
    fontSize: 8,
    lineHeight: 13,
    color: COLORS.muted,
    marginTop: 4,
    minHeight: 26,
  },

  countyCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: "#EEF1F5",
  },

  countyExploreText: {
    fontSize: 8,
    fontWeight: "900",
    color: COLORS.primary,
  },

  countyArrow: {
    width: 23,
    height: 23,
    borderRadius: 8,
    backgroundColor: "#FFF5D5",
    alignItems: "center",
    justifyContent: "center",
  },

  // EMPTY SEARCH

  emptyState: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  emptyTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.text,
    marginTop: 10,
  },

  emptyDescription: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 5,
  },

  clearSearchButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 9,
    marginTop: 13,
  },

  clearSearchText: {
    fontSize: 9,
    fontWeight: "900",
    color: COLORS.white,
  },

  // INFORMATION

  informationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    marginHorizontal: 17,
    marginTop: 22,
    padding: 14,
    borderRadius: 13,
    backgroundColor: "#E8F0FA",
  },

  informationIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  informationContent: {
    flex: 1,
  },

  informationTitle: {
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.primary,
  },

  informationDescription: {
    fontSize: 9,
    lineHeight: 15,
    color: "#60758A",
    marginTop: 5,
  },

  // FOOTER

  footer: {
    alignItems: "center",
    marginTop: 27,
    paddingHorizontal: 20,
  },

  footerLogo: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },

  footerTitle: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.8,
    color: COLORS.primary,
    textAlign: "center",
  },

  footerSubtitle: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 5,
    textAlign: "center",
  },

  footerCopyright: {
    fontSize: 8,
    color: "#A3ADB8",
    marginTop: 8,
  },

  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
});
