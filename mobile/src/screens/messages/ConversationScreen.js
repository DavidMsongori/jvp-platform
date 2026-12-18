
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { io } from "socket.io-client";

import { useAuth } from "../../context/AuthContext";

import {
  getConversationMessages,
  sendMessage,
  markConversationRead,
} from "../../services/messagingService";

import { COLORS, SIZES } from "../../constants/theme";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const SOCKET_URL = API_BASE_URL?.replace(/\/api\/?$/, "");

const CHAT_BACKGROUND = require("../../assets/images/backg.jpg");

const getFullName = (member) =>
  [
    member?.firstName,
    member?.middleName,
    member?.lastName,
  ]
    .filter(Boolean)
    .join(" ") || "JVP Member";

const getId = (value) => {
  if (value && typeof value === "object") {
    return (value._id || value.id)?.toString();
  }

  return value?.toString();
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

export default function ConversationScreen({ route }) {
  const navigation = useNavigation();
  const { conversationId, member } = route.params;
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const listRef = useRef(null);
  const socketRef = useRef(null);
  const refreshInProgressRef = useRef(false);

  const currentUserId = getId(user?._id || user?.id);

  // Add messages without duplicates.
  const addMessage = useCallback((newMessage) => {
    if (!newMessage?._id) return;

    setMessages((previous) => {
      const exists = previous.some(
        (item) => getId(item._id) === getId(newMessage._id)
      );

      if (exists) return previous;

      return [...previous, newMessage];
    });
  }, []);

  // Load conversation messages.
  const loadMessages = useCallback(
    async (showError = true) => {
      try {
        const response = await getConversationMessages(conversationId, {
  limit: 50,
});

const data = Array.isArray(response)
  ? response
  : Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response?.messages)
      ? response.messages
      : Array.isArray(response?.data?.messages)
        ? response.data.messages
        : [];

setMessages(data);

        try {
          await markConversationRead(conversationId);
        } catch (err) {
          console.log(
            "Unable to mark conversation as read:",
            err.message
          );
        }

        return data;
      } catch (err) {
        if (showError) {
          setError(getErrorMessage(err));
        }

        return null;
      } finally {
        setLoading(false);
      }
    },
    [conversationId]
  );

  // Initial message loading.
  useEffect(() => {
    loadMessages();

    return () => {
      setMessages([]);
    };
  }, [loadMessages]);

  // Automatic message refresh fallback.
  useEffect(() => {
    let mounted = true;

    const refreshMessages = async () => {
      if (refreshInProgressRef.current) return;

      refreshInProgressRef.current = true;

      try {
        const response = await getConversationMessages(
          conversationId,
          { limit: 50 }
        );

        if (!mounted) return;

        const data = Array.isArray(response?.data)
          ? response.data
          : [];

        setMessages(data);
      } catch (err) {
        console.log(
          "Automatic message refresh:",
          err.message
        );
      } finally {
        refreshInProgressRef.current = false;
      }
    };

    const interval = setInterval(refreshMessages, 3000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [conversationId]);

  // Track keyboard visibility.
  useEffect(() => {
    const showEvent =
      Platform.OS === "ios"
        ? "keyboardWillShow"
        : "keyboardDidShow";

    const hideEvent =
      Platform.OS === "ios"
        ? "keyboardWillHide"
        : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(
      showEvent,
      () => setKeyboardVisible(true)
    );

    const hideSubscription = Keyboard.addListener(
      hideEvent,
      () => setKeyboardVisible(false)
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // Socket.IO connection and live messages.
  useEffect(() => {
    let socket;
    let isMounted = true;

    const connectSocket = async () => {
      try {
        const token = await SecureStore.getItemAsync("token");

        if (!isMounted) return;

        if (!token) {
          console.log(
            "Messaging socket: Authentication token not found."
          );
          return;
        }

        if (!SOCKET_URL) {
          console.log(
            "Messaging socket: Socket URL is missing."
          );
          return;
        }

        console.log(
          "Connecting to messaging socket:",
          SOCKET_URL
        );

        socket = io(SOCKET_URL, {
          auth: { token },

          transports: ["polling", "websocket"],
          upgrade: true,
          rememberUpgrade: false,

          reconnection: true,
          reconnectionAttempts: Infinity,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,

          timeout: 20000,
          autoConnect: true,
        });

        socketRef.current = socket;

        socket.on("connect", () => {
          console.log(
            "Messaging socket connected:",
            socket.id
          );

          if (isMounted) {
            setSocketConnected(true);
          }
        });

        socket.on("messaging:authenticated", (payload) => {
          console.log(
            "Messaging authentication:",
            payload?.success
          );
        });

        socket.on("disconnect", (reason) => {
          console.log(
            "Messaging socket disconnected:",
            reason
          );

          if (isMounted) {
            setSocketConnected(false);
          }
        });

        socket.on("connect_error", (err) => {
          console.log(
            "========== MESSAGING SOCKET ERROR =========="
          );

          console.log("Message:", err.message);
          console.log("Description:", err.description);
          console.log("Context:", err.context);
          console.log(
            "Transport:",
            socket.io.engine?.transport?.name
          );
          console.log("Socket URL:", SOCKET_URL);

          console.log(
            "============================================"
          );

          if (isMounted) {
            setSocketConnected(false);
          }
        });

        socket.on("message:new", async (payload) => {
          if (
            getId(payload?.conversationId) !==
            getId(conversationId)
          ) {
            return;
          }

          const incomingMessage = payload?.message;

          if (!incomingMessage?._id || !isMounted) return;

          addMessage(incomingMessage);

          if (
            getId(incomingMessage.sender) !== currentUserId
          ) {
            try {
              await markConversationRead(conversationId);
            } catch (err) {
              console.log(
                "Unable to update read status:",
                err.message
              );
            }
          }
        });
      } catch (err) {
        console.log(
          "Messaging socket initialization failed:",
          err.message
        );
      }
    };

    connectSocket();

    return () => {
      isMounted = false;

      if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
      }

      socketRef.current = null;
      setSocketConnected(false);
    };
  }, [conversationId, currentUserId, addMessage]);

  // Send message.
  const handleSendMessage = async () => {
    const content = messageText.trim();

    if (!content || sending) return;

    setSending(true);
    setError("");

    try {
      const response = await sendMessage(
        conversationId,
        content
      );

      if (!response?.success || !response?.data) {
        throw new Error(
          response?.message || "Unable to send message."
        );
      }

      addMessage(response.data);
      setMessageText("");

      setTimeout(() => {
        listRef.current?.scrollToEnd({
          animated: true,
        });
      }, 100);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  // Format message time.
  const formatMessageTime = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleTimeString("en-KE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Render individual messages.
  const renderMessage = ({ item }) => {
    const isMine =
      getId(item.sender) === currentUserId;

    return (
      <View
        style={[
          styles.messageRow,
          isMine
            ? styles.myMessageRow
            : styles.theirMessageRow,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isMine
              ? styles.myMessageBubble
              : styles.theirMessageBubble,
          ]}
        >
          <Text
            style={[
              styles.messageContent,
              isMine && styles.myMessageContent,
            ]}
          >
            {item.content}
          </Text>

          <View style={styles.messageFooter}>
            <Text
              style={[
                styles.messageTime,
                isMine && styles.myMessageTime,
              ]}
            >
              {formatMessageTime(item.createdAt)}
            </Text>

            {isMine && (
              <Ionicons
                name="checkmark-done"
                size={15}
                color="#DCEFE3"
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  const memberInitial =
    member?.firstName?.charAt(0)?.toUpperCase() || "J";

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom"]}
    >
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        {/* Conversation header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            hitSlop={10}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={COLORS.text}
            />
          </Pressable>

          <View style={styles.avatarWrapper}>
            {typeof member?.profilePhoto === "string" &&
            member.profilePhoto.trim() ? (
              <Image
                source={{ uri: member.profilePhoto }}
                style={styles.headerAvatar}
              />
            ) : (
              <View style={styles.headerAvatarPlaceholder}>
                <Text style={styles.headerAvatarInitial}>
                  {memberInitial}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.headerDetails}>
            <Text
              style={styles.headerName}
              numberOfLines={1}
            >
              {getFullName(member)}
            </Text>

            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusDot,
                  socketConnected &&
                    styles.statusDotConnected,
                ]}
              />

              <Text style={styles.connectionStatus}>
                {socketConnected
                  ? "Connected"
                  : "Private conversation"}
              </Text>
            </View>
          </View>

          <View style={styles.secureBadge}>
            <Ionicons
              name="lock-closed"
              size={16}
              color={COLORS.primary}
            />
          </View>
        </View>

        {/* Error message */}
        {error ? (
          <Pressable
            style={styles.errorContainer}
            onPress={() => setError("")}
          >
            <Ionicons
              name="alert-circle-outline"
              size={17}
              color={COLORS.danger}
            />

            <Text style={styles.errorText}>
              {error}
            </Text>

            <Ionicons
              name="close"
              size={17}
              color={COLORS.danger}
            />
          </Pressable>
        ) : null}

        
{/* Messages area */}
{loading ? (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={COLORS.primary} />
    <Text style={styles.loadingText}>Loading messages...</Text>
  </View>
) : (
  <View style={styles.messagesBackground}>
    <Image
      source={CHAT_BACKGROUND}
      style={styles.backgroundImage}
      resizeMode="cover"
      pointerEvents="none"
    />

    <View
      pointerEvents="none"
      style={styles.backgroundOverlay}
    />

    <FlatList
      ref={listRef}
      data={messages}
      keyExtractor={(item, index) =>
        getId(item._id) || `message-${index}`
      }
      renderItem={renderMessage}
      contentContainerStyle={styles.messagesList}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      onContentSizeChange={() =>
        listRef.current?.scrollToEnd({ animated: true })
      }
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="chatbubbles-outline"
              size={32}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.emptyTitle}>
            Start a conversation
          </Text>

          <Text style={styles.emptyText}>
            Send a message to {member?.firstName || "this member"}.
            Your conversation starts here.
          </Text>
        </View>
      }
    />
  </View>
)}


        {/* Message composer */}
        <View
          style={[
            styles.composer,
            keyboardVisible &&
              styles.composerKeyboardOpen,
          ]}
        >
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.messageInput}
              placeholder="Write a message..."
              placeholderTextColor={COLORS.textSecondary}
              value={messageText}
              onChangeText={setMessageText}
              multiline
              maxLength={2000}
              editable={!sending}
              textAlignVertical="center"
              returnKeyType="default"
            />
          </View>

          <Pressable
            style={[
              styles.sendButton,
              (!messageText.trim() || sending) &&
                styles.sendButtonDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={!messageText.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator
                color={COLORS.white}
                size="small"
              />
            ) : (
              <Ionicons
                name="send"
                size={19}
                color={COLORS.white}
              />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardContainer: {
    flex: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.md,
    paddingTop: 13,
    paddingBottom: 15,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 11,
  },

  backButton: {
    width: 36,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: COLORS.surface,
  },

  avatarWrapper: {
    position: "relative",
  },

  headerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.surface,
  },

  headerAvatarPlaceholder: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  headerAvatarInitial: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "800",
  },

  headerDetails: {
    flex: 1,
  },

  headerName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.textSecondary,
  },

  statusDotConnected: {
    backgroundColor: "#16A34A",
  },

  connectionStatus: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "600",
  },

  secureBadge: {
    width: 37,
    height: 37,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  messagesBackground: {
  flex: 1,
  position: "relative",
  backgroundColor: "#EDF3F1",
  overflow: "hidden",
},

  messageList: {
    flex: 1,
    zIndex: 1,
  },

  backgroundImage: {
  ...StyleSheet.absoluteFillObject,
  width: undefined,
  height: undefined,
  opacity: 0.19,
},

  backgroundOverlay: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: "rgba(255,255,255,0.73)",
},

  messagesList: {
    paddingHorizontal: SIZES.md,
    paddingTop: 20,
    paddingBottom: 24,
    flexGrow: 1,
  },

  messageRow: {
    width: "100%",
    marginBottom: 12,
    flexDirection: "row",
  },

  myMessageRow: {
    justifyContent: "flex-end",
  },

  theirMessageRow: {
    justifyContent: "flex-start",
  },

  messageBubble: {
    maxWidth: "84%",
    minWidth: 90,
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 9,
    borderRadius: 19,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },

  myMessageBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 5,
  },

  theirMessageBubble: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
    borderBottomLeftRadius: 5,
  },

  messageContent: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
  },

  myMessageContent: {
    color: COLORS.white,
  },

  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 7,
  },

  messageTime: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "500",
  },

  myMessageTime: {
    color: "#DCEFE3",
  },

  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: SIZES.md,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 12 : 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
    gap: 10,
  },

  composerKeyboardOpen: {
    paddingBottom: 8,
  },

  inputWrapper: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
  },

  messageInput: {
    minHeight: 48,
    maxHeight: 115,
    paddingHorizontal: 18,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
  },

  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 5,
  },

  sendButtonDisabled: {
    opacity: 0.45,
    elevation: 0,
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: SIZES.sm,
    color: COLORS.textSecondary,
    fontSize: 13,
  },

  emptyContainer: {
    flex: 1,
    minHeight: 300,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SIZES.xl,
  },

  emptyIcon: {
    width: 70,
    height: 70,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    marginTop: 17,
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  emptyText: {
    marginTop: 8,
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },

  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SIZES.md,
    paddingVertical: 10,
    backgroundColor: "#FCEBEC",
    gap: 8,
  },

  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 12,
  },
});
