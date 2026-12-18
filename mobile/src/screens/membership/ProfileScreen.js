
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Alert,
  TextInput,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";

import { SIZES, RADIUS } from "../../constants/theme";

/* ============================================================
   JVP BRAND COLOURS
============================================================ */

const COLORS = {
  primary: "#032F5E",
  primaryLight: "#F8F1D8",
  white: "#FFFFFF",
  text: "#032F5E",
  textSecondary: "#032F5E",
  border: "#DDB32F",
  surface: "#FFFFFF",
  success: "#DDB32F",
  warning: "#DDB32F",
  danger: "#032F5E",
};

import { useAuth } from "../../context/AuthContext";

import {
  getMyProfile,
  updateMyProfile,
  uploadProfilePhoto,
} from "../../services/profileService";

import { getCoastGeography } from "../../services/geographyService";

/* ============================================================
   HELPERS
============================================================ */

const getDisplayValue = (value, fallback = "Not available") => {
  if (typeof value === "string") {
    return value.trim() || fallback;
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (value && typeof value === "object") {
    const possibleValues = [
      value.title,
      value.shortTitle,
      value.name,
      value.label,
      value.value,
      value.slug,
      value.url,
      value.uri,
    ];

    for (const item of possibleValues) {
      if (item !== undefined && item !== null && item !== value) {
        const result = getDisplayValue(item, "");
        if (result) return result;
      }
    }
  }

  return fallback;
};

const formatLabel = (value) => {
  const text = getDisplayValue(value, "");

  if (!text) return "Not available";

  return text
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const createProfileForm = (profile = {}) => {
  const disability =
    profile?.disability &&
    typeof profile.disability === "object"
      ? profile.disability
      : {};

  return {
    firstName: getDisplayValue(profile?.firstName, ""),
    middleName: getDisplayValue(profile?.middleName, ""),
    lastName: getDisplayValue(profile?.lastName, ""),
    phone: getDisplayValue(profile?.phone, ""),
    occupation: getDisplayValue(profile?.occupation, ""),
    county: getDisplayValue(profile?.county, ""),
    constituency: getDisplayValue(profile?.constituency, ""),
    ward: getDisplayValue(profile?.ward, ""),
    hasDisability: disability.hasDisability === true,
    disabilityType: getDisplayValue(disability.type, ""),
  };
};

const unwrapPayload = (response) => {
  let result = response;

  if (
    result &&
    typeof result === "object" &&
    result.data &&
    !result.success &&
    !result.member &&
    !result.profile
  ) {
    result = result.data;
  }

  if (
    result &&
    typeof result === "object" &&
    result.data &&
    (result.success !== undefined || result.message)
  ) {
    result = result.data;
  }

  return result;
};

const isMemberObject = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const memberKeys = [
    "_id",
    "id",
    "user",
    "memberNumber",
    "membershipNumber",
    "firstName",
    "lastName",
    "profilePhoto",
    "membershipStatus",
    "accountActivated",
    "county",
    "phone",
  ];

  return memberKeys.some((key) => value[key] !== undefined);
};

const extractMember = (response) => {
  const initial = unwrapPayload(response);

  const candidates = [
    initial,
    initial?.member,
    initial?.profile,
    initial?.data,
    initial?.result,
    initial?.data?.member,
    initial?.data?.profile,
  ];

  return candidates.find(isMemberObject) || null;
};

const extractGeography = (response) => {
  const payload = unwrapPayload(response);

  const candidates = [
    payload?.geography,
    payload?.data?.geography,
    payload?.result?.geography,
    payload,
  ];

  return (
    candidates.find(
      (item) =>
        item &&
        typeof item === "object" &&
        !Array.isArray(item)
    ) || {}
  );
};

const extractPhotoUrl = (response) => {
  const payload = unwrapPayload(response);

  const candidates = [
    payload?.profilePhoto,
    payload?.photo,
    payload?.imageUrl,
    payload?.url,
    payload?.member?.profilePhoto,
    payload?.profile?.profilePhoto,
    payload?.data?.profilePhoto,
  ];

  for (const candidate of candidates) {
    const value = getDisplayValue(candidate, "");

    if (
      value &&
      (value.startsWith("http://") || value.startsWith("https://"))
    ) {
      return value;
    }
  }

  return "";
};

/* ============================================================
   SCREEN
============================================================ */

export default function ProfileScreen({ navigation }) {
  const {
    user,
    member,
    isLoading,
    isAuthenticated,
    signOut,
    refreshUser,
  } = useAuth();

  const [profile, setProfile] = useState(member || null);
  const [geography, setGeography] = useState({});

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingGeography, setLoadingGeography] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState(() =>
    createProfileForm(member || {})
  );

  const [expandedSections, setExpandedSections] = useState({
    membership: false,
    personal: false,
    contact: false,
    security: false,
    completion: false,
  });

  /* ============================================================
     PROFILE VALUES
  ============================================================ */

  const email = getDisplayValue(
    profile?.user?.email ||
      profile?.email ||
      user?.email,
    "Email not available"
  );

  const fullName = [
    getDisplayValue(profile?.firstName, ""),
    getDisplayValue(profile?.middleName, ""),
    getDisplayValue(profile?.lastName, ""),
  ]
    .filter(Boolean)
    .join(" ") || "JVP Member";

  const membershipNumber = getDisplayValue(
    profile?.memberNumber || profile?.membershipNumber
  );

  const membershipStatus = getDisplayValue(
    profile?.membershipStatus,
    "inactive"
  ).toLowerCase();

  const membershipType = getDisplayValue(
    profile?.membershipType
  );

  const profilePhoto = getDisplayValue(
    profile?.profilePhoto,
    ""
  );

  const membershipIsActive = membershipStatus === "active";

  const membershipStatusColor = membershipIsActive
    ? COLORS.success
    : membershipStatus === "expired"
    ? COLORS.danger
    : COLORS.warning;

  /* ============================================================
     GEOGRAPHY
  ============================================================ */

  const counties = useMemo(
    () => Object.keys(geography || {}),
    [geography]
  );

  const constituencies = useMemo(() => {
    if (!form.county) return [];

    return Object.keys(
      geography?.[form.county]?.constituencies || {}
    );
  }, [geography, form.county]);

  const wards = useMemo(() => {
    if (!form.county || !form.constituency) return [];

    const result =
      geography?.[form.county]?.constituencies?.[
        form.constituency
      ]?.wards || [];

    return Array.isArray(result) ? result : [];
  }, [geography, form.county, form.constituency]);

  /* ============================================================
     PROFILE REFRESH
  ============================================================ */

  const fetchLatestProfile = useCallback(async () => {
    try {
      if (typeof refreshUser === "function") {
        await refreshUser();
      }
    } catch (error) {
      console.warn("Auth refresh failed:", error?.message);
    }

    try {
      const response = await getMyProfile();
      return extractMember(response);
    } catch (error) {
      console.warn("Profile refresh failed:", error?.message);
      return null;
    }
  }, [refreshUser]);

  const loadProfile = useCallback(async () => {
    try {
      setLoadingProfile(true);

      const response = await getMyProfile();
      const loadedProfile = extractMember(response);

      if (!loadedProfile) {
        throw new Error("Unable to retrieve your profile.");
      }

      setProfile(loadedProfile);
    } catch (error) {
      Alert.alert(
        "Profile",
        getErrorMessage(error, "Unable to load your profile.")
      );
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  const loadGeography = useCallback(async () => {
    try {
      setLoadingGeography(true);

      const response = await getCoastGeography();
      const loadedGeography = extractGeography(response);

      if (!Object.keys(loadedGeography).length) {
        throw new Error("Unable to load county information.");
      }

      setGeography(loadedGeography);
    } catch (error) {
      Alert.alert(
        "Location information",
        getErrorMessage(error, "Unable to load county information.")
      );
    } finally {
      setLoadingGeography(false);
    }
  }, []);

  useEffect(() => {
    if (member && !editing) {
      setProfile(member);
    }
  }, [member, editing]);

  useEffect(() => {
    if (!isAuthenticated) return;

    loadProfile();
    loadGeography();
  }, [isAuthenticated, loadProfile, loadGeography]);

  useEffect(() => {
    if (!profile || editing) return;

    setForm(createProfileForm(profile));
  }, [profile, editing]);

  /* ============================================================
     FORM ACTIONS
  ============================================================ */

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const toggleSection = (section) => {
    setExpandedSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  };

  const handleCountyChange = (county) => {
    setForm((previous) => ({
      ...previous,
      county,
      constituency: "",
      ward: "",
    }));
  };

  const handleConstituencyChange = (constituency) => {
    setForm((previous) => ({
      ...previous,
      constituency,
      ward: "",
    }));
  };

  const startEditing = () => {
    setForm(createProfileForm(profile));

    setExpandedSections((previous) => ({
      ...previous,
      personal: true,
      contact: true,
    }));

    setEditing(true);
  };

  const cancelEditing = () => {
    if (saving) return;

    Alert.alert(
      "Discard changes?",
      "Your unsaved profile changes will be discarded.",
      [
        {
          text: "Continue Editing",
          style: "cancel",
        },
        {
          text: "Discard Changes",
          style: "destructive",
          onPress: () => {
            setForm(createProfileForm(profile));
            setEditing(false);
          },
        },
      ]
    );
  };

  /* ============================================================
     PROFILE COMPLETION
  ============================================================ */

  const completionItems = useMemo(
    () => [
      {
        label: "Profile Photo",
        complete: Boolean(profilePhoto),
      },
      {
        label: "Phone Number",
        complete: Boolean(profile?.phone),
      },
      {
        label: "Occupation",
        complete: Boolean(profile?.occupation),
      },
      {
        label: "County",
        complete: Boolean(profile?.county),
      },
      {
        label: "Personal Information",
        complete: Boolean(profile?.firstName && profile?.lastName),
      },
    ],
    [profile, profilePhoto]
  );

  const profileCompletion = useMemo(() => {
    if (typeof profile?.profileCompletion === "number") {
      return Math.min(
        100,
        Math.max(0, profile.profileCompletion)
      );
    }

    return Math.round(
      (completionItems.filter((item) => item.complete).length /
        completionItems.length) *
        100
    );
  }, [profile, completionItems]);

  /* ============================================================
     MEMBERSHIP
  ============================================================ */

  const membershipStanding = () => {
    switch (membershipStatus) {
      case "active":
        return "In Good Standing";
      case "expired":
        return "Renewal Required";
      case "pending_payment":
        return "Awaiting Payment";
      default:
        return "Inactive";
    }
  };

  /* ============================================================
     SAVE PROFILE
  ============================================================ */

  const handleSaveProfile = async () => {
    const requiredFields = [
      ["firstName", "First name"],
      ["lastName", "Last name"],
      ["phone", "Phone number"],
      ["county", "County"],
      ["constituency", "Constituency"],
      ["ward", "Ward"],
    ];

    for (const [field, label] of requiredFields) {
      if (!String(form[field] || "").trim()) {
        Alert.alert(
          "Missing information",
          `Please provide your ${label.toLowerCase()}.`
        );
        return;
      }
    }

    const normalizedPhone = String(form.phone)
      .replace(/[\s-]/g, "")
      .trim();

    if (!/^\+?\d{10,15}$/.test(normalizedPhone)) {
      Alert.alert(
        "Invalid phone number",
        "Enter a valid phone number containing 10 to 15 digits."
      );
      return;
    }

    if (
      form.hasDisability &&
      !String(form.disabilityType || "").trim()
    ) {
      Alert.alert(
        "Disability information",
        "Please specify the disability type."
      );
      return;
    }

    const payload = {
      firstName: form.firstName.trim(),
      middleName: form.middleName.trim(),
      lastName: form.lastName.trim(),
      phone: normalizedPhone,
      occupation: form.occupation.trim(),
      county: form.county,
      constituency: form.constituency,
      ward: form.ward,
      disability: {
        hasDisability: form.hasDisability,
        type: form.hasDisability
          ? form.disabilityType.trim()
          : "",
      },
    };

    const matchesSavedProfile = (saved) => {
      if (!saved) return false;

      const savedForm = createProfileForm(saved);

      return (
        savedForm.firstName === payload.firstName &&
        savedForm.middleName === payload.middleName &&
        savedForm.lastName === payload.lastName &&
        savedForm.phone === payload.phone &&
        savedForm.occupation === payload.occupation &&
        savedForm.county === payload.county &&
        savedForm.constituency === payload.constituency &&
        savedForm.ward === payload.ward &&
        savedForm.hasDisability === payload.disability.hasDisability &&
        savedForm.disabilityType === payload.disability.type
      );
    };

    try {
      setSaving(true);

      let response = null;
      let updateError = null;

      try {
        response = await updateMyProfile(payload);

        if (response?.success === false) {
          throw new Error(
            response?.message || "Profile update failed."
          );
        }
      } catch (error) {
        updateError = error;
      }

      const refreshedProfile = await fetchLatestProfile();

      if (
        updateError &&
        !matchesSavedProfile(refreshedProfile)
      ) {
        throw updateError;
      }

      const responseProfile = extractMember(response);

      const updatedProfile =
        refreshedProfile ||
        responseProfile ||
        (updateError ? null : { ...profile, ...payload });

      if (!updatedProfile) {
        throw updateError || new Error("Unable to confirm profile update.");
      }

      setProfile(updatedProfile);
      setForm(createProfileForm(updatedProfile));
      setEditing(false);

      Alert.alert(
        "Profile updated",
        "Your profile has been updated successfully."
      );
    } catch (error) {
      Alert.alert(
        "Update failed",
        getErrorMessage(error, "Unable to update your profile.")
      );
    } finally {
      setSaving(false);
    }
  };

  /* ============================================================
     PROFILE PHOTO
  ============================================================ */

  const handlePhotoUpload = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Allow JVP Connect to access your photos to update your profile picture."
        );
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.85,
        });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const image = result.assets[0];

      if (
        typeof image.fileSize === "number" &&
        image.fileSize > 10 * 1024 * 1024
      ) {
        Alert.alert(
          "Image too large",
          "Choose an image smaller than 10 MB."
        );
        return;
      }

      setUploadingPhoto(true);

      const previousPhoto = profilePhoto;

      let response = null;
      let uploadError = null;

      try {
        response = await uploadProfilePhoto(image);

        if (response?.success === false) {
          throw new Error(
            response?.message || "Photo upload failed."
          );
        }
      } catch (error) {
        uploadError = error;
      }

      const refreshedProfile = await fetchLatestProfile();

      const refreshedPhoto = getDisplayValue(
        refreshedProfile?.profilePhoto,
        ""
      );

      const responsePhoto = extractPhotoUrl(response);

      if (
        uploadError &&
        (!refreshedPhoto || refreshedPhoto === previousPhoto)
      ) {
        throw uploadError;
      }

      if (refreshedProfile) {
        setProfile(refreshedProfile);
      } else if (responsePhoto) {
        setProfile((previous) => ({
          ...previous,
          profilePhoto: responsePhoto,
        }));
      }

      Alert.alert(
        "Photo updated",
        "Your profile picture has been updated successfully."
      );
    } catch (error) {
      Alert.alert(
        "Photo upload failed",
        getErrorMessage(
          error,
          "Unable to upload your profile picture."
        )
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  /* ============================================================
     LOGOUT
  ============================================================ */

  const handleLogout = () => {
    Alert.alert(
      "Log out",
      "Are you sure you want to log out of JVP Connect?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            try {
              setLoggingOut(true);
              await signOut();
            } catch (error) {
              Alert.alert(
                "Logout",
                getErrorMessage(
                  error,
                  "Unable to complete logout."
                )
              );
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  /* ============================================================
     REUSABLE COMPONENTS
  ============================================================ */

  const renderInput = (
    label,
    field,
    placeholder,
    options = {}
  ) => (
    <View style={styles.field} key={field}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          !editing && styles.inputDisabled,
        ]}
        value={String(form[field] ?? "")}
        onChangeText={(value) => updateField(field, value)}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textSecondary}
        keyboardType={options.keyboardType || "default"}
        autoCapitalize={options.autoCapitalize || "sentences"}
        maxLength={options.maxLength}
        editable={editing}
      />
    </View>
  );

  const renderReadOnly = (label, value) => (
    <View style={styles.readOnlyField} key={label}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.readOnlyValue}>
        {getDisplayValue(value)}
      </Text>
    </View>
  );

  const renderPicker = (
    label,
    value,
    items,
    onChange,
    placeholder,
    disabled = false
  ) => (
    <View style={styles.field} key={label}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.pickerContainer,
          (!editing || disabled) && styles.readOnlyPicker,
        ]}
      >
        <Picker
          selectedValue={value || ""}
          onValueChange={onChange}
          enabled={editing && !disabled}
          style={styles.picker}
        >
          <Picker.Item label={placeholder} value="" />

          {items.map((item) => {
            const itemValue = getDisplayValue(item, "");

            if (!itemValue) return null;

            return (
              <Picker.Item
                key={itemValue}
                label={itemValue}
                value={itemValue}
              />
            );
          })}
        </Picker>
      </View>
    </View>
  );

  const renderSectionHeader = (title, section, icon) => (
    <Pressable
      style={styles.sectionHeader}
      onPress={() => toggleSection(section)}
    >
      <View style={styles.sectionHeaderLeft}>
        <View style={styles.sectionIcon}>
          <Ionicons
            name={icon}
            size={20}
            color={COLORS.primary}
          />
        </View>

        <Text style={styles.sectionTitle}>{title}</Text>
      </View>

      <Ionicons
        name={
          expandedSections[section]
            ? "chevron-up"
            : "chevron-down"
        }
        size={19}
        color={COLORS.textSecondary}
      />
    </Pressable>
  );

  /* ============================================================
     MEMBERSHIP BENEFITS
  ============================================================ */

  const membershipBenefits = [
    {
      icon: "people-outline",
      title: "Youth Networking",
      description: "Connect with young leaders across the Coast.",
    },
    {
      icon: "calendar-outline",
      title: "Events and Programmes",
      description: "Participate in JVP activities and initiatives.",
    },
    {
      icon: "briefcase-outline",
      title: "Opportunities",
      description:
        "Access leadership, training and development opportunities.",
    },
    {
      icon: "megaphone-outline",
      title: "Your Voice Matters",
      description:
        "Engage in conversations shaping our communities.",
    },
  ];

  /* ============================================================
     LOADING
  ============================================================ */

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.white}
        />

        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />

          <Text style={styles.loadingText}>
            Loading your account...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.primary}
      />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {isAuthenticated ? (
            <>
              {/* MEMBER PROFILE HERO */}

              <View style={styles.memberProfileContainer}>
                <View style={styles.coverContainer}>
                  {profilePhoto ? (
                    <ImageBackground
                      source={{ uri: profilePhoto }}
                      style={styles.coverImage}
                      resizeMode="cover"
                      blurRadius={1}
                    >
                      <View style={styles.coverOverlay} />
                    </ImageBackground>
                  ) : (
                    <View style={styles.coverFallback}>
                      <Ionicons
                        name="people"
                        size={45}
                        color="rgba(255,255,255,0.35)"
                      />
                    </View>
                  )}
                </View>

                <View style={styles.profileIdentityArea}>
                  <View style={styles.profileAvatarWrapper}>
                    <View style={styles.profileAvatarBorder}>
                      {profilePhoto ? (
                        <Image
                          source={{ uri: profilePhoto }}
                          style={styles.profileAvatarImage}
                        />
                      ) : (
                        <View style={styles.profileAvatarFallback}>
                          <Ionicons
                            name="person"
                            size={55}
                            color={COLORS.primary}
                          />
                        </View>
                      )}
                    </View>

                    <Pressable
                      style={styles.profileCameraButton}
                      onPress={handlePhotoUpload}
                      disabled={uploadingPhoto}
                    >
                      {uploadingPhoto ? (
                        <ActivityIndicator
                          size="small"
                          color={COLORS.white}
                        />
                      ) : (
                        <Ionicons
                          name="camera"
                          size={18}
                          color={COLORS.white}
                        />
                      )}
                    </Pressable>
                  </View>

                  <View style={styles.profileIdentityDetails}>
                    <Text style={styles.profileMemberName}>
                      {fullName}
                    </Text>

                    <Text style={styles.profileMemberEmail}>
                      {email}
                    </Text>

                    <Text style={styles.profileMemberNumber}>
                      {membershipNumber}
                    </Text>

                    <View style={styles.profileLocation}>
                      <Ionicons
                        name="location-outline"
                        size={15}
                        color="#F4C542"
                      />

                      <Text style={styles.profileLocationText}>
                        {getDisplayValue(
                          profile?.county,
                          "County not provided"
                        )}
                      </Text>
                    </View>

                    <View style={styles.profileMembershipStatus}>
                      <View
                        style={[
                          styles.profileStatusDot,
                          { backgroundColor: membershipStatusColor },
                        ]}
                      />

                      <Text style={styles.profileMembershipStatusText}>
                        {formatLabel(membershipStatus)}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* PROFILE COMPLETION */}

              <View style={styles.card}>
                <Pressable
                  style={styles.completionCompactHeader}
                  onPress={() => toggleSection("completion")}
                >
                  <View style={styles.completionCompactLeft}>
                    <View style={styles.completionCompactIcon}>
                      <Ionicons
                        name="checkmark-done-circle-outline"
                        size={21}
                        color={COLORS.primary}
                      />
                    </View>

                    <View style={styles.completionCompactText}>
                      <Text style={styles.sectionTitle}>
                        Profile Completion
                      </Text>

                      <Text style={styles.cardSubtitle}>
                        {profileCompletion}% complete
                      </Text>
                    </View>
                  </View>

                  <View style={styles.completionCompactRight}>
                    <View style={styles.completionCompactPercentage}>
                      <Text style={styles.completionPercentage}>
                        {profileCompletion}%
                      </Text>
                    </View>

                    <Ionicons
                      name={
                        expandedSections.completion
                          ? "chevron-up"
                          : "chevron-down"
                      }
                      size={19}
                      color={COLORS.textSecondary}
                    />
                  </View>
                </Pressable>

                {expandedSections.completion && (
                  <View style={styles.completionExpanded}>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${profileCompletion}%` },
                        ]}
                      />
                    </View>

                    <View style={styles.checklistGrid}>
                      {completionItems.map((item) => (
                        <View
                          key={item.label}
                          style={styles.checklistRow}
                        >
                          <Ionicons
                            name={
                              item.complete
                                ? "checkmark-circle"
                                : "ellipse-outline"
                            }
                            size={17}
                            color={
                              item.complete
                                ? COLORS.success
                                : COLORS.textSecondary
                            }
                          />

                          <Text
                            style={[
                              styles.checklistText,
                              item.complete && styles.completedText,
                            ]}
                          >
                            {item.label}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>

              {/* INFORMATION NAVIGATION */}

              <View style={styles.informationNavigation}>
                <Text style={styles.informationNavigationTitle}>
                  Member Information
                </Text>

                <View style={styles.informationCardsGrid}>
                  {[
                    {
                      id: "membership",
                      title: "Member",
                      icon: "card-outline",
                    },
                    {
                      id: "personal",
                      title: "Personal",
                      icon: "person-outline",
                    },
                    {
                      id: "contact",
                      title: "Contact",
                      icon: "location-outline",
                    },
                    {
                      id: "security",
                      title: "Security",
                      icon: "shield-checkmark-outline",
                    },
                  ].map((item) => {
                    const selected = expandedSections[item.id];

                    return (
                      <Pressable
                        key={item.id}
                        style={[
                          styles.informationCard,
                          selected && styles.informationCardSelected,
                        ]}
                        onPress={() => toggleSection(item.id)}
                      >
                        <View
                          style={[
                            styles.informationCardIcon,
                            selected &&
                              styles.informationCardIconSelected,
                          ]}
                        >
                          <Ionicons
                            name={item.icon}
                            size={17}
                            color={
                              selected ? COLORS.white : COLORS.primary
                            }
                          />
                        </View>

                        <Text
                          style={[
                            styles.informationCardTitle,
                            selected &&
                              styles.informationCardTitleSelected,
                          ]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {item.title}
                        </Text>

                        <View
                          style={[
                            styles.informationCardIndicator,
                            selected &&
                              styles.informationCardIndicatorSelected,
                          ]}
                        />
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* EDIT PROFILE ACTIONS */}

              <View style={styles.editActions}>
                <View style={styles.editIntro}>
                  <Text style={styles.editTitle}>
                    Personal Details
                  </Text>

                  <Text style={styles.editHint}>
                    Manage your information and membership records.
                  </Text>
                </View>

                {!editing ? (
                  <Pressable
                    style={styles.editButton}
                    onPress={startEditing}
                  >
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color={COLORS.white}
                    />

                    <Text style={styles.editButtonText}>
                      EDIT PROFILE
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable
                    style={styles.cancelButton}
                    onPress={cancelEditing}
                    disabled={saving}
                  >
                    <Ionicons
                      name="close-outline"
                      size={18}
                      color={COLORS.danger}
                    />

                    <Text style={styles.cancelButtonText}>
                      CANCEL EDITING
                    </Text>
                  </Pressable>
                )}
              </View>

              {/* MEMBERSHIP INFORMATION */}

              {expandedSections.membership && (
                <View style={styles.card}>
                  {renderSectionHeader(
                    "Membership Information",
                    "membership",
                    "card-outline"
                  )}

                  <View style={styles.sectionBody}>
                    {renderReadOnly(
                      "Membership Number",
                      membershipNumber
                    )}

                    {renderReadOnly(
                      "Membership Type",
                      formatLabel(membershipType)
                    )}

                    {renderReadOnly(
                      "Membership Status",
                      formatLabel(membershipStatus)
                    )}

                    {renderReadOnly(
                      "Membership Standing",
                      membershipStanding()
                    )}

                    {renderReadOnly(
                      "Membership Fee Paid",
                      profile?.membershipFeePaid ? "Yes" : "No"
                    )}

                    {renderReadOnly(
                      "Date Joined",
                      formatDate(
                        profile?.joinedAt || profile?.createdAt
                      )
                    )}

                    {renderReadOnly(
                      "Membership Expiry",
                      profile?.membershipExpiry
                        ? formatDate(profile.membershipExpiry)
                        : "Lifetime"
                    )}

                    {renderReadOnly(
                      "Account Activated",
                      profile?.accountActivated ? "Yes" : "No"
                    )}
                  </View>
                </View>
              )}

              {/* PERSONAL INFORMATION */}

              {expandedSections.personal && (
                <View style={styles.card}>
                  {renderSectionHeader(
                    "Personal Information",
                    "personal",
                    "person-outline"
                  )}

                  <View style={styles.sectionBody}>
                    {renderInput(
                      "First Name",
                      "firstName",
                      "Enter first name"
                    )}

                    {renderInput(
                      "Middle Name",
                      "middleName",
                      "Enter middle name (optional)"
                    )}

                    {renderInput(
                      "Last Name",
                      "lastName",
                      "Enter last name"
                    )}

                    {renderReadOnly("Gender", profile?.gender)}

                    {renderReadOnly(
                      "Date of Birth",
                      formatDate(profile?.dateOfBirth)
                    )}

                    {renderReadOnly(
                      "National ID",
                      profile?.nationalId
                    )}

                    {renderInput(
                      "Occupation",
                      "occupation",
                      "Enter your occupation"
                    )}

                    <View style={styles.field}>
                      <Text style={styles.label}>
                        Do you have a disability?
                      </Text>

                      <View style={styles.choiceRow}>
                        <Pressable
                          disabled={!editing}
                          style={[
                            styles.choiceButton,
                            form.hasDisability && styles.selectedChoice,
                            !editing && styles.disabledChoice,
                          ]}
                          onPress={() =>
                            setForm((previous) => ({
                              ...previous,
                              hasDisability: true,
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.choiceText,
                              form.hasDisability &&
                                styles.selectedChoiceText,
                            ]}
                          >
                            Yes
                          </Text>
                        </Pressable>

                        <Pressable
                          disabled={!editing}
                          style={[
                            styles.choiceButton,
                            !form.hasDisability &&
                              styles.selectedChoice,
                            !editing && styles.disabledChoice,
                          ]}
                          onPress={() =>
                            setForm((previous) => ({
                              ...previous,
                              hasDisability: false,
                              disabilityType: "",
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.choiceText,
                              !form.hasDisability &&
                                styles.selectedChoiceText,
                            ]}
                          >
                            No
                          </Text>
                        </Pressable>
                      </View>
                    </View>

                    {form.hasDisability &&
                      renderInput(
                        "Disability Type",
                        "disabilityType",
                        "Specify disability"
                      )}
                  </View>
                </View>
              )}

              {/* CONTACT AND LOCATION */}

              {expandedSections.contact && (
                <View style={styles.card}>
                  {renderSectionHeader(
                    "Contact and Location",
                    "contact",
                    "location-outline"
                  )}

                  <View style={styles.sectionBody}>
                    {renderReadOnly("Email Address", email)}

                    {renderInput(
                      "Phone Number",
                      "phone",
                      "Enter phone number",
                      { keyboardType: "phone-pad" }
                    )}

                    {loadingGeography ? (
                      <ActivityIndicator
                        color={COLORS.primary}
                        style={styles.loader}
                      />
                    ) : (
                      <>
                        {renderPicker(
                          "County",
                          form.county,
                          counties,
                          handleCountyChange,
                          "Select county"
                        )}

                        {renderPicker(
                          "Constituency",
                          form.constituency,
                          constituencies,
                          handleConstituencyChange,
                          form.county
                            ? "Select constituency"
                            : "Select county first",
                          !form.county
                        )}

                        {renderPicker(
                          "Ward",
                          form.ward,
                          wards,
                          (value) => updateField("ward", value),
                          form.constituency
                            ? "Select ward"
                            : "Select constituency first",
                          !form.constituency
                        )}
                      </>
                    )}
                  </View>
                </View>
              )}

              {/* ACCOUNT AND SECURITY */}

              {expandedSections.security && (
                <View style={styles.card}>
                  {renderSectionHeader(
                    "Account and Security",
                    "security",
                    "shield-checkmark-outline"
                  )}

                  <View style={styles.sectionBody}>
                    {renderReadOnly("Registered Email", email)}

                    {renderReadOnly(
                      "Email Verification",
                      profile?.user?.emailVerified
                        ? "Verified"
                        : "Not verified / unavailable"
                    )}

                    {renderReadOnly(
                      "Account Status",
                      profile?.user?.isActive ? "Active" : "Inactive"
                    )}

                    <View style={styles.securityInfo}>
                      <Ionicons
                        name="information-circle-outline"
                        size={19}
                        color={COLORS.primary}
                      />

                      <Text style={styles.securityNote}>
                        Password management and additional security
                        features are not currently available in this
                        profile screen.
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* SAVE PROFILE */}

              {editing && (
                <Pressable
                  style={[
                    styles.saveButton,
                    saving && styles.disabledButton,
                  ]}
                  onPress={handleSaveProfile}
                  disabled={saving || loadingGeography}
                >
                  {saving ? (
                    <ActivityIndicator color={COLORS.white} />
                  ) : (
                    <>
                      <Ionicons
                        name="save-outline"
                        size={19}
                        color={COLORS.white}
                      />

                      <Text style={styles.saveButtonText}>
                        SAVE PROFILE CHANGES
                      </Text>
                    </>
                  )}
                </Pressable>
              )}

              {/* LOGOUT */}

              <Pressable
                style={[
                  styles.logoutButton,
                  loggingOut && styles.disabledButton,
                ]}
                onPress={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? (
                  <ActivityIndicator color={COLORS.danger} />
                ) : (
                  <>
                    <Ionicons
                      name="log-out-outline"
                      size={20}
                      color={COLORS.danger}
                    />

                    <Text style={styles.logoutText}>
                      LOG OUT OF JVP CONNECT
                    </Text>
                  </>
                )}
              </Pressable>
            </>
          ) : (
            /* UNAUTHENTICATED PROFILE */

            <View style={styles.guestCard}>
              <View style={styles.guestIcon}>
                <Ionicons
                  name="person-outline"
                  size={42}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.welcomeTitle}>
                Welcome to JVP Connect
              </Text>

              <Text style={styles.welcomeDescription}>
                Access your membership, connect with other young
                people and participate in opportunities across
                the Coast.
              </Text>

              <Pressable
                style={styles.loginButton}
                onPress={() => navigation.navigate("Login")}
              >
                <Ionicons
                  name="log-in-outline"
                  size={19}
                  color={COLORS.white}
                />

                <Text style={styles.loginButtonText}>
                  MEMBER LOGIN
                </Text>
              </Pressable>

              <Pressable
                style={styles.registerButton}
                onPress={() => navigation.navigate("Register")}
              >
                <Text style={styles.registerButtonText}>
                  REGISTER AS A MEMBER
                </Text>
              </Pressable>
            </View>
          )}

          {/* MEMBERSHIP BENEFITS */}

          {!isAuthenticated && (
            <>
              <View style={styles.benefitsHeading}>
                <Text style={styles.sectionTitle}>
                  Membership Benefits
                </Text>

                <Text style={styles.cardSubtitle}>
                  Be part of a connected and empowered Coast.
                </Text>
              </View>

              {membershipBenefits.map((item) => (
                <View
                  key={item.title}
                  style={styles.benefitCard}
                >
                  <View style={styles.benefitIcon}>
                    <Ionicons
                      name={item.icon}
                      size={23}
                      color={COLORS.primary}
                    />
                  </View>

                  <View style={styles.benefitContent}>
                    <Text style={styles.benefitTitle}>
                      {item.title}
                    </Text>

                    <Text style={styles.benefitDescription}>
                      {item.description}
                    </Text>
                  </View>
                </View>
              ))}
            </>
          )}

          {/* SUPPORT */}

          <View style={styles.supportCard}>
            <View style={styles.supportIcon}>
              <Ionicons
                name="help-circle-outline"
                size={26}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.supportContent}>
              <Text style={styles.supportTitle}>
                Need Assistance?
              </Text>

              <Text style={styles.supportDescription}>
                Contact the JVP Connect team for membership
                and account support.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.primary}
            />
          </View>

          {/* FOOTER */}

          <View style={styles.footerContainer}>
            <Text style={styles.footerTitle}>
              JUMUIYA YA VIJANA WA PWANI
            </Text>

            <Text style={styles.footer}>
              Connecting Youth, Empowering Communities.
            </Text>

            <View style={styles.footerAccent} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ============================================================
   STYLES
============================================================ */

const styles = StyleSheet.create({
  container: {
  flex: 1,
  backgroundColor: "#F3F6FA",
},

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 35,
  },

  loadingContainer: {
    flex: 1,
    padding: 45,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.textSecondary,
    fontSize: 13,
  },

  /* MEMBER PROFILE */

memberProfileContainer: {
  marginBottom: 17,
  backgroundColor: "#032F5E",
},

coverContainer: {
  height: 190,
  width: "100%",
  backgroundColor: "#032F5E",
  overflow: "hidden",
},

  coverImage: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
  },

  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(3, 47, 94, 0.35)",
  },

  coverFallback: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "#032F5E",
},

profileIdentityArea: {
  backgroundColor: "#032F5E",
  alignItems: "center",
  paddingHorizontal: 20,
  paddingBottom: 25,
},

  profileAvatarWrapper: {
    width: 126,
    height: 126,
    marginTop: -63,
    position: "relative",
    zIndex: 2,
  },

  profileAvatarBorder: {
  width: 126,
  height: 126,
  borderRadius: 63,
  backgroundColor: "#FFFFFF",
  padding: 5,
  borderWidth: 3,
  borderColor: "#DDB32F",
},

  profileAvatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
    backgroundColor: COLORS.primaryLight,
  },

  profileAvatarFallback: {
    flex: 1,
    borderRadius: 60,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  profileCameraButton: {
  position: "absolute",
  right: 3,
  bottom: 5,
  width: 35,
  height: 35,
  borderRadius: 18,
  backgroundColor: "#DDB32F",
  alignItems: "center",
  justifyContent: "center",
  borderWidth: 3,
  borderColor: "#032F5E",
},

  profileIdentityDetails: {
    width: "100%",
    alignItems: "center",
    marginTop: 12,
  },

  profileMemberName: {
  color: "#FFFFFF",
  fontSize: 22,
  fontWeight: "900",
  textAlign: "center",
},

profileMemberEmail: {
  color: "#FFFFFF",
  fontSize: 12,
  marginTop: 6,
  textAlign: "center",
},

profileMemberNumber: {
  color: "#DDB32F",
  fontSize: 13,
  fontWeight: "900",
  letterSpacing: 0.5,
  marginTop: 12,
  textAlign: "center",
},

 profileLocation: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 5,
  marginTop: 10,
},

profileLocationText: {
  color: "#FFFFFF",
  fontSize: 12,
  fontWeight: "700",
},

  profileMembershipStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.13)",
    marginTop: 12,
  },

  profileStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  profileMembershipStatusText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
  },

  /* CARDS */

  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 13,
    padding: 17,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.text,
  },

  cardSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 16,
  },

  /* COMPLETION */

  completionCompactHeader: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  completionCompactLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 11,
  },

  completionCompactIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  completionCompactText: {
    flex: 1,
  },

  completionCompactRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  completionCompactPercentage: {
    minWidth: 48,
    height: 35,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  completionPercentage: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.primary,
  },

  completionExpanded: {
    marginTop: 12,
  },

  progressTrack: {
    height: 9,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 8,
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#DDB32F",
    borderRadius: 10,
  },

  checklistGrid: {
    marginTop: 13,
  },

  checklistRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 6,
  },

  checklistText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  completedText: {
    color: COLORS.text,
    fontWeight: "700",
  },

 /* ============================================================
   INFORMATION NAVIGATION — TWO-COLUMN GRID
============================================================ */

informationNavigation: {
  marginHorizontal: 5,
  marginBottom: 15,
},

informationNavigationTitle: {
  fontSize: 15,
  fontWeight: "900",
  color: "#032F5E",
  marginBottom: 10,
},

informationCardsGrid: {
  flexDirection: "row",
  flexWrap: "wrap",
  justifyContent: "space-between",
  alignItems: "stretch",
  rowGap: 9,
  columnGap: 9,
},

informationCard: {
  width: "48%",
  height: 65,
  paddingVertical: 5,
  paddingHorizontal: 6,
  borderRadius: 9,
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#DDB32F",
  alignItems: "center",
  justifyContent: "center",
},

informationCardSelected: {
  backgroundColor: "#032F5E",
  borderColor: "#DDB32F",
  borderWidth: 1.5,
},

informationCardIcon: {
  width: 25,
  height: 25,
  borderRadius: 7,
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#DDB32F",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: 4,
},

informationCardIconSelected: {
  backgroundColor: "#032F5E",
  borderColor: "#DDB32F",
},

informationCardTitle: {
  fontSize: 10,
  fontWeight: "900",
  color: "#032F5E",
  textAlign: "center",
  includeFontPadding: false,
},

informationCardTitleSelected: {
  color: "#FFFFFF",
},

informationCardIndicator: {
  width: 12,
  height: 2,
  borderRadius: 5,
  backgroundColor: "#DDB32F",
  marginTop: 3,
  opacity: 0,
},

informationCardIndicatorSelected: {
  opacity: 1,
},
  /* EDIT ACTIONS */

  editActions: {
    marginHorizontal: 16,
    marginBottom: 13,
    gap: 12,
  },

  editIntro: {
    gap: 4,
  },

  editTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.text,
  },

  editHint: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },

  editButton: {
    minHeight: 47,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  editButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.6,
  },

  cancelButton: {
    minHeight: 45,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  cancelButtonText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: "900",
  },

  /* ACCORDIONS */

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 46,
  },

  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    flex: 1,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  sectionBody: {
    marginTop: 11,
  },

  /* FORM */

  field: {
    marginTop: 13,
  },

  label: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 7,
  },

  input: {
    minHeight: 49,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    backgroundColor: COLORS.white,
    color: COLORS.text,
    fontSize: 13,
  },

  inputDisabled: {
    backgroundColor: COLORS.surface,
  },

  readOnlyField: {
    marginTop: 11,
    paddingVertical: 11,
    paddingHorizontal: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
  },

  readOnlyValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 4,
  },

  pickerContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    overflow: "hidden",
  },

  readOnlyPicker: {
    backgroundColor: COLORS.surface,
  },

  picker: {
    color: COLORS.text,
    height: 52,
  },

  choiceRow: {
    flexDirection: "row",
    gap: SIZES.sm,
  },

  choiceButton: {
    flex: 1,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    alignItems: "center",
  },

  selectedChoice: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  disabledChoice: {
    opacity: 0.85,
  },

  choiceText: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 12,
  },

  selectedChoiceText: {
    color: COLORS.white,
  },

  loader: {
    margin: SIZES.lg,
  },

  /* SAVE */

  saveButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    minHeight: 53,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.6,
  },

  disabledButton: {
    opacity: 0.6,
  },

  /* SECURITY */

  securityInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    padding: 12,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    marginTop: 14,
  },

  securityNote: {
    flex: 1,
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },

  /* LOGOUT */

  logoutButton: {
    marginHorizontal: 16,
    marginBottom: 18,
    minHeight: 52,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  logoutText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.7,
  },

  /* GUEST */

  guestCard: {
    backgroundColor: COLORS.white,
    margin: 18,
    padding: 23,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  guestIcon: {
    width: 86,
    height: 86,
    borderRadius: 25,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  welcomeTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
  },

  welcomeDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 21,
  },

  loginButton: {
    width: "100%",
    height: 51,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },

  loginButtonText: {
    color: COLORS.white,
    fontWeight: "900",
    fontSize: 12,
    letterSpacing: 1,
  },

  registerButton: {
    width: "100%",
    height: 49,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },

  registerButtonText: {
    color: COLORS.primary,
    fontWeight: "900",
    fontSize: 12,
    letterSpacing: 0.5,
  },

  /* BENEFITS */

  benefitsHeading: {
    marginHorizontal: 18,
    marginTop: 9,
    marginBottom: 13,
  },

  benefitCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 15,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  benefitIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  benefitContent: {
    flex: 1,
  },

  benefitTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },

  benefitDescription: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 17,
    marginTop: 4,
  },

  /* SUPPORT */

  supportCard: {
    margin: 16,
    padding: 16,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  supportIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },

  supportContent: {
    flex: 1,
  },

  supportTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.primary,
  },

  supportDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  /* FOOTER */

  footerContainer: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 20,
  },

  footerTitle: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    color: COLORS.text,
  },

  footer: {
    textAlign: "center",
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 6,
  },

  footerAccent: {
    width: 35,
    height: 4,
    borderRadius: 5,
    backgroundColor: "#DDB32F",
    marginTop: 12,
  },
});
