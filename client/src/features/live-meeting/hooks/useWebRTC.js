
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  sendWebRTCAnswer,
  sendWebRTCIceCandidate,
  sendWebRTCOffer,
  sendWebRTCRenegotiation,
} from "../../../services/socket.service";

import { useLiveMeeting } from "../LiveMeetingContext";
import rtcConfiguration from "../config/webrtc.config";

/* ==========================================================
   DEFAULT CONFIGURATION
========================================================== */

const DEFAULT_RTC_CONFIGURATION = rtcConfiguration;

/* ==========================================================
   HELPERS
========================================================== */

const normalizeSocketId = (value) =>
  String(value || "").trim();

const isPeerConnectionUsable = (pc) =>
  Boolean(
    pc &&
    pc.signalingState !== "closed" &&
    pc.connectionState !== "closed"
  );

const safelyClosePeerConnection = (pc) => {
  if (!pc) return;

  try {
    pc.onicecandidate = null;
    pc.ontrack = null;
    pc.onconnectionstatechange = null;
    pc.oniceconnectionstatechange = null;
    pc.onsignalingstatechange = null;
    pc.onnegotiationneeded = null;
    pc.close();
  } catch {
    // The connection may already be closed.
  }
};

const createRemoteMediaStream = () => new MediaStream();

const serializeSignal = (signal) => {
  if (!signal) return signal;

  if (typeof signal.toJSON === "function") {
    return signal.toJSON();
  }

  return signal;
};

const normalizeWebRTCError = (error) => {
  const name = error?.name || "";

  switch (name) {
    case "InvalidStateError":
      return {
        code: "WEBRTC_INVALID_STATE",
        message:
          "The WebRTC connection is not in a valid state for this action.",
      };

    case "OperationError":
      return {
        code: "WEBRTC_OPERATION_FAILED",
        message:
          "The browser could not complete the WebRTC operation.",
      };

    case "TypeError":
      return {
        code: "WEBRTC_INVALID_SIGNAL",
        message: "The received WebRTC signal is invalid.",
      };

    case "NotSupportedError":
      return {
        code: "WEBRTC_NOT_SUPPORTED",
        message:
          "This browser does not support the requested WebRTC operation.",
      };

    default:
      return {
        code: "WEBRTC_ERROR",
        message:
          error?.message ||
          "An unexpected WebRTC error occurred.",
      };
  }
};

const getSenderForKind = (pc, kind) => {
  if (!pc) return null;

  const transceiver = pc
    .getTransceivers?.()
    .find(
      (item) =>
        item.receiver?.track?.kind === kind ||
        item.sender?.track?.kind === kind
    );

  if (transceiver?.sender) {
    return transceiver.sender;
  }

  return (
    pc.getSenders?.().find(
      (sender) => sender.track?.kind === kind
    ) || null
  );
};

const getTransceiverForKind = (pc, kind) =>
  pc
    ?.getTransceivers?.()
    .find(
      (item) =>
        item.receiver?.track?.kind === kind ||
        item.sender?.track?.kind === kind
    ) || null;

const getStreamSignature = (localStream, screenStream) => {
  const describe = (stream, source) => {
    if (!stream) return `${source}:none`;

    return stream
      .getTracks()
      .map((track) =>
        [
          source,
          track.id,
          track.kind,
          track.readyState,
          track.enabled,
          track.muted,
        ].join(":")
      )
      .sort()
      .join("|");
  };

  return [
    describe(localStream, "local"),
    describe(screenStream, "screen"),
  ].join("||");
};

/* ==========================================================
   HOOK
========================================================== */

const useWebRTC = ({
  rtcConfiguration: rtcConfig = DEFAULT_RTC_CONFIGURATION,
  autoCreateOffers = true,
  politeStrategy = "socket-id",
  onRemoteStreamAdded,
  onRemoteStreamRemoved,
  onPeerStateChanged,
  onError,
} = {}) => {
  const {
    meetingId,
    socket,
    socketId,
    isJoined,
    isAdmitted,
    connectedParticipants,
    localStreamRef,
    screenStreamRef,
    peerConnectionsRef,
    remoteStreamsRef,
    pendingIceCandidatesRef,
    setPeerConnection,
    removePeerConnection,
    setRemoteStream,
    getRemoteStream,
    subscribeToWebRTC,
  } = useLiveMeeting();

  const [peerStates, setPeerStates] = useState({});
  const [webRTCError, setWebRTCError] = useState(null);
  const [remoteStreamVersion, setRemoteStreamVersion] =
    useState(0);
  const [peerVersion, setPeerVersion] = useState(0);

  const makingOfferRef = useRef(new Map());
  const ignoreOfferRef = useRef(new Map());
  const settingRemoteAnswerRef = useRef(new Map());
  const negotiationLocksRef = useRef(new Map());
  const peerMetadataRef = useRef(new Map());
  const mountedRef = useRef(true);

  /* ========================================================
     ERROR HANDLING
  ======================================================== */

  const handleWebRTCError = useCallback(
    (error, metadata = {}) => {
      const normalized = normalizeWebRTCError(error);

      const payload = {
        ...normalized,
        originalError: error,
        metadata,
      };

      if (mountedRef.current) {
        setWebRTCError(payload);
      }

      onError?.(payload);

      return payload;
    },
    [onError]
  );

  const clearWebRTCError = useCallback(() => {
    setWebRTCError(null);
  }, []);

  /* ========================================================
     PEER STATE
  ======================================================== */

  const updatePeerState = useCallback(
    (targetSocketId, updates) => {
      const id = normalizeSocketId(targetSocketId);

      if (!id) return;

      setPeerStates((current) => {
        const nextState = {
          ...(current[id] || {}),
          ...updates,
          socketId: id,
          updatedAt: new Date().toISOString(),
        };

        onPeerStateChanged?.(id, nextState);

        return {
          ...current,
          [id]: nextState,
        };
      });
    },
    [onPeerStateChanged]
  );

  const removePeerState = useCallback((targetSocketId) => {
    const id = normalizeSocketId(targetSocketId);

    setPeerStates((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }, []);

  /* ========================================================
     PERFECT NEGOTIATION
  ======================================================== */

  const isPolitePeer = useCallback(
    (targetSocketId) => {
      if (politeStrategy === "always") return true;
      if (politeStrategy === "never") return false;

      const localId = normalizeSocketId(
        socketId || socket?.id
      );

      const remoteId = normalizeSocketId(targetSocketId);

      if (!localId || !remoteId) return true;

      return localId.localeCompare(remoteId) > 0;
    },
    [politeStrategy, socketId, socket]
  );

  /* ========================================================
     ICE CANDIDATE QUEUE
  ======================================================== */

  const queueIceCandidate = useCallback(
    (targetSocketId, candidate) => {
      const id = normalizeSocketId(targetSocketId);

      if (!id || !candidate) return;

      const candidates =
        pendingIceCandidatesRef.current.get(id) || [];

      candidates.push(candidate);

      pendingIceCandidatesRef.current.set(id, candidates);
    },
    [pendingIceCandidatesRef]
  );

  const flushPendingIceCandidates = useCallback(
    async (targetSocketId, pc) => {
      const id = normalizeSocketId(targetSocketId);

      if (!isPeerConnectionUsable(pc)) return;
      if (!pc.remoteDescription) return;

      const candidates =
        pendingIceCandidatesRef.current.get(id) || [];

      if (!candidates.length) return;

      const remaining = [];

      for (const candidate of candidates) {
        if (!isPeerConnectionUsable(pc)) {
          remaining.push(candidate);
          continue;
        }

        try {
          await pc.addIceCandidate(candidate);
        } catch (error) {
          /*
           * Candidates belonging to an ignored offer should
           * not be allowed to break the active negotiation.
           */
          if (!ignoreOfferRef.current.get(id)) {
            handleWebRTCError(error, {
              action: "flush-ice-candidate",
              targetSocketId: id,
            });
          }
        }
      }

      if (remaining.length) {
        pendingIceCandidatesRef.current.set(id, remaining);
      } else {
        pendingIceCandidatesRef.current.delete(id);
      }
    },
    [pendingIceCandidatesRef, handleWebRTCError]
  );

  /* ========================================================
     LOCAL TRACKS
  ======================================================== */

  const getCurrentOutgoingTracks = useCallback(() => {
    const localStream = localStreamRef.current;
    const screenStream = screenStreamRef.current;

    const audioTrack =
      localStream?.getAudioTracks?.()[0] || null;

    const screenVideoTrack =
      screenStream?.getVideoTracks?.()[0] || null;

    const cameraVideoTrack =
      localStream?.getVideoTracks?.()[0] || null;

    return {
      audioTrack,
      videoTrack: screenVideoTrack || cameraVideoTrack,
      cameraVideoTrack,
      screenVideoTrack,
      audioStream: audioTrack ? localStream : null,
      videoStream: screenVideoTrack
        ? screenStream
        : cameraVideoTrack
          ? localStream
          : null,
    };
  }, [localStreamRef, screenStreamRef]);

  /* ========================================================
     ADD OR REPLACE TRACK
  ======================================================== */

  const addOrReplaceTrack = useCallback(
    async ({ peerConnection: pc, kind, track, stream }) => {
      if (!isPeerConnectionUsable(pc)) return;

      let sender = getSenderForKind(pc, kind);

      if (sender) {
        if (sender.track !== track) {
          await sender.replaceTrack(track || null);
        }

        const transceiver = pc
          .getTransceivers()
          .find((item) => item.sender === sender);

        if (transceiver) {
          if (
            track &&
            transceiver.direction !== "sendrecv"
          ) {
            transceiver.direction = "sendrecv";
          } else if (
            !track &&
            transceiver.direction !== "recvonly" &&
            transceiver.direction !== "inactive"
          ) {
            transceiver.direction = "recvonly";
          }
        }

        return;
      }

      const transceiver = getTransceiverForKind(pc, kind);

      if (transceiver?.sender) {
        await transceiver.sender.replaceTrack(track || null);

        if (
          track &&
          transceiver.direction !== "sendrecv"
        ) {
          transceiver.direction = "sendrecv";
        } else if (
          !track &&
          transceiver.direction !== "recvonly" &&
          transceiver.direction !== "inactive"
        ) {
          transceiver.direction = "recvonly";
        }

        return;
      }

      if (track) {
        pc.addTrack(
          track,
          stream || new MediaStream([track])
        );

        return;
      }

      pc.addTransceiver(kind, {
        direction: "recvonly",
      });
    },
    []
  );

  /* ========================================================
     SYNCHRONIZE PEER TRACKS
  ======================================================== */

  const synchronizePeerTracks = useCallback(
    async (pc) => {
      if (!isPeerConnectionUsable(pc)) return;

      const {
        audioTrack,
        videoTrack,
        audioStream,
        videoStream,
      } = getCurrentOutgoingTracks();

      await addOrReplaceTrack({
        peerConnection: pc,
        kind: "audio",
        track: audioTrack,
        stream: audioStream,
      });

      await addOrReplaceTrack({
        peerConnection: pc,
        kind: "video",
        track: videoTrack,
        stream: videoStream,
      });
    },
    [addOrReplaceTrack, getCurrentOutgoingTracks]
  );

  const synchronizeAllPeerTracks = useCallback(async () => {
    const entries = Array.from(
      peerConnectionsRef.current.entries()
    );

    await Promise.allSettled(
      entries.map(async ([targetSocketId, pc]) => {
        if (!isPeerConnectionUsable(pc)) return;

        try {
          await synchronizePeerTracks(pc);

          updatePeerState(targetSocketId, {
            tracksSynchronized: true,
          });
        } catch (error) {
          handleWebRTCError(error, {
            action: "synchronize-peer-tracks",
            targetSocketId,
          });
        }
      })
    );
  }, [
    peerConnectionsRef,
    synchronizePeerTracks,
    updatePeerState,
    handleWebRTCError,
  ]);

  /* ========================================================
     REPLACE TRACK FOR ALL PEERS
  ======================================================== */

  const replaceTrackForAllPeers = useCallback(
    async (kind, replacementTrack, stream = null) => {
      const entries = Array.from(
        peerConnectionsRef.current.entries()
      );

      await Promise.allSettled(
        entries.map(async ([targetSocketId, pc]) => {
          if (!isPeerConnectionUsable(pc)) return;

          try {
            await addOrReplaceTrack({
              peerConnection: pc,
              kind,
              track: replacementTrack,
              stream:
                stream ||
                (
                  replacementTrack
                    ? new MediaStream([replacementTrack])
                    : null
                ),
            });

            updatePeerState(targetSocketId, {
              [`${kind}TrackAvailable`]:
                Boolean(replacementTrack),
            });
          } catch (error) {
            handleWebRTCError(error, {
              action: "replace-track",
              targetSocketId,
              kind,
            });
          }
        })
      );
    },
    [
      peerConnectionsRef,
      addOrReplaceTrack,
      updatePeerState,
      handleWebRTCError,
    ]
  );

  /* ========================================================
     REMOTE STREAMS
  ======================================================== */

  const ensureRemoteStream = useCallback(
    (targetSocketId) => {
      const id = normalizeSocketId(targetSocketId);

      let stream = getRemoteStream(id);

      if (!stream) {
        stream = createRemoteMediaStream();

        setRemoteStream(id, stream);

        setRemoteStreamVersion(
          (version) => version + 1
        );

        onRemoteStreamAdded?.(id, stream);
      }

      return stream;
    },
    [
      getRemoteStream,
      setRemoteStream,
      onRemoteStreamAdded,
    ]
  );

  const removeRemoteStream = useCallback(
    (targetSocketId) => {
      const id = normalizeSocketId(targetSocketId);

      if (!id) return;

      const stream =
        remoteStreamsRef.current.get(id);

      if (stream) {
        stream.getTracks().forEach((track) => {
          try {
            track.stop();
            stream.removeTrack(track);
          } catch {
            // Track may already have ended.
          }
        });
      }

      remoteStreamsRef.current.delete(id);

      setRemoteStreamVersion(
        (version) => version + 1
      );

      onRemoteStreamRemoved?.(id);
    },
    [
      remoteStreamsRef,
      onRemoteStreamRemoved,
    ]
  );

  /* ========================================================
     CREATE AND SEND OFFER
  ======================================================== */

  const createAndSendOffer = useCallback(
    async (
      targetSocketId,
      {
        iceRestart = false,
        metadata = null,
      } = {}
    ) => {
      const id = normalizeSocketId(targetSocketId);

      if (!id) {
        throw new Error("Target socket ID is required.");
      }

      const pc = peerConnectionsRef.current.get(id);

      if (!isPeerConnectionUsable(pc)) {
        throw new Error(
          "Peer connection is not available."
        );
      }

      /*
       * Do not create competing offers for the same peer.
       */
      if (negotiationLocksRef.current.get(id)) {
        return null;
      }

      /*
       * An offer must only be created from a stable
       * signalling state.
       */
      if (pc.signalingState !== "stable") {
        return null;
      }

      negotiationLocksRef.current.set(id, true);
      makingOfferRef.current.set(id, true);

      try {
        await synchronizePeerTracks(pc);

        if (!isPeerConnectionUsable(pc)) return null;

        if (pc.signalingState !== "stable") {
          return null;
        }

        const offer = await pc.createOffer({
          iceRestart,
        });

        if (!isPeerConnectionUsable(pc)) return null;

        if (pc.signalingState !== "stable") {
          return null;
        }

        await pc.setLocalDescription(offer);

        await sendWebRTCOffer(
          meetingId,
          id,
          serializeSignal(pc.localDescription),
          {
            iceRestart,
            ...metadata,
          }
        );

        updatePeerState(id, {
          offerSent: true,
          signalingState: pc.signalingState,
          iceRestart,
        });

        return pc.localDescription;
      } catch (error) {
        handleWebRTCError(error, {
          action: "create-offer",
          targetSocketId: id,
        });

        throw error;
      } finally {
        makingOfferRef.current.set(id, false);
        negotiationLocksRef.current.delete(id);
      }
    },
    [
      peerConnectionsRef,
      meetingId,
      synchronizePeerTracks,
      updatePeerState,
      handleWebRTCError,
    ]
  );

  /* ========================================================
     CREATE PEER CONNECTION
  ======================================================== */

  const createPeerConnection = useCallback(
    async (targetSocketId, metadata = {}) => {
      const id = normalizeSocketId(targetSocketId);

      if (!id) {
        throw new Error("Target socket ID is required.");
      }

      const existing =
        peerConnectionsRef.current.get(id);

      if (isPeerConnectionUsable(existing)) {
        return existing;
      }

      if (existing) {
        safelyClosePeerConnection(existing);
        peerConnectionsRef.current.delete(id);
      }

      const pc = new RTCPeerConnection(rtcConfig);

      peerMetadataRef.current.set(id, metadata);

      setPeerConnection(id, pc);

      /* ------------------------------------------
         ICE CANDIDATES
      ------------------------------------------ */

      pc.onicecandidate = (event) => {
        if (!event.candidate) return;

        sendWebRTCIceCandidate(
          meetingId,
          id,
          serializeSignal(event.candidate)
        ).catch((error) => {
          handleWebRTCError(error, {
            action: "send-ice-candidate",
            targetSocketId: id,
          });
        });
      };

      /* ------------------------------------------
         REMOTE TRACKS
      ------------------------------------------ */

      pc.ontrack = (event) => {
        const remoteStream = ensureRemoteStream(id);

        const incomingTracks =
          event.streams?.length
            ? event.streams.flatMap((stream) =>
                stream.getTracks()
              )
            : event.track
              ? [event.track]
              : [];

        incomingTracks.forEach((incomingTrack) => {
          const alreadyAdded = remoteStream
            .getTracks()
            .some(
              (track) => track.id === incomingTrack.id
            );

          if (!alreadyAdded) {
            remoteStream.addTrack(incomingTrack);
          }

          incomingTrack.onended = () => {
            try {
              remoteStream.removeTrack(incomingTrack);
            } catch {
              // Already removed.
            }

            setRemoteStreamVersion(
              (version) => version + 1
            );

            updatePeerState(id, {
              remoteAudioTracks:
                remoteStream.getAudioTracks().length,
              remoteVideoTracks:
                remoteStream.getVideoTracks().length,
            });
          };

          incomingTrack.onmute = () => {
            setRemoteStreamVersion(
              (version) => version + 1
            );
          };

          incomingTrack.onunmute = () => {
            setRemoteStreamVersion(
              (version) => version + 1
            );
          };
        });

        setRemoteStreamVersion(
          (version) => version + 1
        );

        updatePeerState(id, {
          remoteTrackReceived: true,
          remoteAudioTracks:
            remoteStream.getAudioTracks().length,
          remoteVideoTracks:
            remoteStream.getVideoTracks().length,
        });
      };

      /* ------------------------------------------
         CONNECTION STATE
      ------------------------------------------ */

      pc.onconnectionstatechange = () => {
        const state = pc.connectionState;

        updatePeerState(id, {
          connectionState: state,
        });

        if (state === "connected") {
          clearWebRTCError();

          updatePeerState(id, {
            connectionState: "connected",
            connectedAt: new Date().toISOString(),
          });
        }

        if (state === "failed" || state === "closed") {
          removeRemoteStream(id);
        }

        /*
         * Failed connections receive one controlled ICE
         * restart attempt. Avoid repeatedly generating
         * offers from multiple state-change callbacks.
         */
        if (
          state === "failed" &&
          pc.signalingState === "stable"
        ) {
          createAndSendOffer(id, {
            iceRestart: true,
            metadata: {
              reason: "connection-failed",
            },
          }).catch(() => {
            // The error is already reported.
          });
        }
      };

      /* ------------------------------------------
         ICE CONNECTION STATE
      ------------------------------------------ */

      pc.oniceconnectionstatechange = () => {
        updatePeerState(id, {
          iceConnectionState: pc.iceConnectionState,
        });

        if (pc.iceConnectionState === "connected" ||
            pc.iceConnectionState === "completed") {
          updatePeerState(id, {
            iceConnectedAt: new Date().toISOString(),
          });
        }
      };

      /* ------------------------------------------
         SIGNALLING STATE
      ------------------------------------------ */

      pc.onsignalingstatechange = () => {
        updatePeerState(id, {
          signalingState: pc.signalingState,
        });
      };

      /* ------------------------------------------
         NEGOTIATION NEEDED
      ------------------------------------------ */

      pc.onnegotiationneeded = async () => {
        if (!autoCreateOffers) return;

        if (negotiationLocksRef.current.get(id)) {
          return;
        }

        if (pc.signalingState !== "stable") {
          return;
        }

        try {
          await createAndSendOffer(id, {
            metadata: {
              reason: "negotiation-needed",
            },
          });
        } catch {
          // Error already handled.
        }
      };

      /* ------------------------------------------
         INITIAL TRACK SYNCHRONIZATION
      ------------------------------------------ */

      try {
        await synchronizePeerTracks(pc);
      } catch (error) {
        handleWebRTCError(error, {
          action: "initial-peer-track-sync",
          targetSocketId: id,
        });
      }

      updatePeerState(id, {
        created: true,
        connectionState: pc.connectionState,
        iceConnectionState: pc.iceConnectionState,
        signalingState: pc.signalingState,
        metadata,
      });

      setPeerVersion((version) => version + 1);

      return pc;
    },
    [
      peerConnectionsRef,
      rtcConfig,
      setPeerConnection,
      synchronizePeerTracks,
      meetingId,
      ensureRemoteStream,
      removeRemoteStream,
      updatePeerState,
      createAndSendOffer,
      autoCreateOffers,
      handleWebRTCError,
      clearWebRTCError,
    ]
  );

  /* ========================================================
     HANDLE INCOMING OFFER
  ======================================================== */

  const handleIncomingOffer = useCallback(
    async (payload) => {
      const senderSocketId = normalizeSocketId(
        payload?.senderSocketId
      );

      const offer = payload?.signal;

      if (!senderSocketId || !offer) return;

      try {
        const pc = await createPeerConnection(
          senderSocketId,
          {
            participant: payload?.sender || null,
          }
        );

        const polite = isPolitePeer(senderSocketId);

        const readyForOffer =
          !makingOfferRef.current.get(senderSocketId) &&
          (
            pc.signalingState === "stable" ||
            settingRemoteAnswerRef.current.get(
              senderSocketId
            )
          );

        const offerCollision = !readyForOffer;

        const ignoreOffer =
          !polite && offerCollision;

        ignoreOfferRef.current.set(
          senderSocketId,
          ignoreOffer
        );

        if (ignoreOffer) {
          updatePeerState(senderSocketId, {
            offerIgnored: true,
          });

          return;
        }

        /*
         * Roll back only when our own local offer is pending.
         */
        if (
          offerCollision &&
          polite &&
          pc.signalingState === "have-local-offer"
        ) {
          await pc.setLocalDescription({
            type: "rollback",
          });
        }

        await pc.setRemoteDescription(offer);

        await flushPendingIceCandidates(
          senderSocketId,
          pc
        );

        await synchronizePeerTracks(pc);

        const answer = await pc.createAnswer();

        await pc.setLocalDescription(answer);

        await sendWebRTCAnswer(
          meetingId,
          senderSocketId,
          serializeSignal(pc.localDescription)
        );

        updatePeerState(senderSocketId, {
          offerReceived: true,
          answerSent: true,
          offerIgnored: false,
          signalingState: pc.signalingState,
        });
      } catch (error) {
        handleWebRTCError(error, {
          action: "handle-offer",
          senderSocketId,
        });
      }
    },
    [
      createPeerConnection,
      isPolitePeer,
      updatePeerState,
      flushPendingIceCandidates,
      synchronizePeerTracks,
      meetingId,
      handleWebRTCError,
    ]
  );

  /* ========================================================
     HANDLE INCOMING ANSWER
  ======================================================== */

  const handleIncomingAnswer = useCallback(
    async (payload) => {
      const senderSocketId = normalizeSocketId(
        payload?.senderSocketId
      );

      const answer = payload?.signal;

      if (!senderSocketId || !answer) return;

      const pc =
        peerConnectionsRef.current.get(senderSocketId);

      if (!isPeerConnectionUsable(pc)) return;

      if (pc.signalingState !== "have-local-offer") {
        return;
      }

      try {
        settingRemoteAnswerRef.current.set(
          senderSocketId,
          true
        );

        await pc.setRemoteDescription(answer);

        await flushPendingIceCandidates(
          senderSocketId,
          pc
        );

        updatePeerState(senderSocketId, {
          answerReceived: true,
          signalingState: pc.signalingState,
        });
      } catch (error) {
        handleWebRTCError(error, {
          action: "handle-answer",
          senderSocketId,
        });
      } finally {
        settingRemoteAnswerRef.current.set(
          senderSocketId,
          false
        );
      }
    },
    [
      peerConnectionsRef,
      flushPendingIceCandidates,
      updatePeerState,
      handleWebRTCError,
    ]
  );

  /* ========================================================
     HANDLE INCOMING ICE CANDIDATE
  ======================================================== */

  const handleIncomingIceCandidate = useCallback(
    async (payload) => {
      const senderSocketId = normalizeSocketId(
        payload?.senderSocketId
      );

      const candidate = payload?.signal;

      if (!senderSocketId || !candidate) return;

      try {
        const pc = await createPeerConnection(
          senderSocketId,
          {
            participant: payload?.sender || null,
          }
        );

        if (ignoreOfferRef.current.get(senderSocketId)) {
          return;
        }

        if (!pc.remoteDescription) {
          queueIceCandidate(
            senderSocketId,
            candidate
          );

          return;
        }

        await pc.addIceCandidate(candidate);

        updatePeerState(senderSocketId, {
          iceCandidateReceived: true,
        });
      } catch (error) {
        if (!ignoreOfferRef.current.get(senderSocketId)) {
          handleWebRTCError(error, {
            action: "handle-ice-candidate",
            senderSocketId,
          });
        }
      }
    },
    [
      createPeerConnection,
      queueIceCandidate,
      updatePeerState,
      handleWebRTCError,
    ]
  );

  /* ========================================================
     HANDLE RENEGOTIATION
  ======================================================== */

  const handleIncomingRenegotiation = useCallback(
    async (payload) => {
      const senderSocketId = normalizeSocketId(
        payload?.senderSocketId
      );

      if (!senderSocketId) return;

      try {
        if (payload?.signal?.type === "offer") {
          await handleIncomingOffer(payload);
          return;
        }

        const pc = await createPeerConnection(
          senderSocketId,
          {
            participant: payload?.sender || null,
          }
        );

        await synchronizePeerTracks(pc);

        if (
          autoCreateOffers &&
          pc.signalingState === "stable"
        ) {
          await createAndSendOffer(senderSocketId, {
            metadata: {
              reason: "remote-renegotiation-request",
            },
          });
        }
      } catch (error) {
        handleWebRTCError(error, {
          action: "handle-renegotiation",
          senderSocketId,
        });
      }
    },
    [
      createPeerConnection,
      synchronizePeerTracks,
      handleIncomingOffer,
      autoCreateOffers,
      createAndSendOffer,
      handleWebRTCError,
    ]
  );

  /* ========================================================
     REQUEST RENEGOTIATION
  ======================================================== */

  const requestRenegotiation = useCallback(
    async (targetSocketId, metadata = null) => {
      const id = normalizeSocketId(targetSocketId);

      if (!id) {
        throw new Error("Target socket ID is required.");
      }

      return sendWebRTCRenegotiation(
        meetingId,
        id,
        null,
        metadata
      );
    },
    [meetingId]
  );

  const requestRenegotiationForAllPeers = useCallback(
    async (metadata = null) => {
      const ids = Array.from(
        peerConnectionsRef.current.keys()
      );

      return Promise.allSettled(
        ids.map((id) =>
          requestRenegotiation(id, metadata)
        )
      );
    },
    [peerConnectionsRef, requestRenegotiation]
  );

  /* ========================================================
     CONNECT TO PEER
  ======================================================== */

  const connectToPeer = useCallback(
    async (targetSocketId, metadata = {}) => {
      const id = normalizeSocketId(targetSocketId);

      const localId = normalizeSocketId(
        socketId || socket?.id
      );

      if (!id || id === localId) return null;

      const pc = await createPeerConnection(
        id,
        metadata
      );

      if (
        autoCreateOffers &&
        pc.signalingState === "stable"
      ) {
        await createAndSendOffer(id, {
          metadata: {
            reason: "peer-connected",
          },
        });
      }

      return pc;
    },
    [
      socketId,
      socket,
      createPeerConnection,
      autoCreateOffers,
      createAndSendOffer,
    ]
  );

  /* ========================================================
     REMOVE PEER
  ======================================================== */

  const disconnectPeer = useCallback(
    (targetSocketId) => {
      const id = normalizeSocketId(targetSocketId);

      if (!id) return;

      const pc =
        peerConnectionsRef.current.get(id);

      safelyClosePeerConnection(pc);

      peerConnectionsRef.current.delete(id);

      removeRemoteStream(id);

      pendingIceCandidatesRef.current.delete(id);
      makingOfferRef.current.delete(id);
      ignoreOfferRef.current.delete(id);
      settingRemoteAnswerRef.current.delete(id);
      negotiationLocksRef.current.delete(id);
      peerMetadataRef.current.delete(id);

      removePeerState(id);
      removePeerConnection(id);

      setPeerVersion((version) => version + 1);
    },
    [
      peerConnectionsRef,
      pendingIceCandidatesRef,
      removeRemoteStream,
      removePeerState,
      removePeerConnection,
    ]
  );

  const disconnectAllPeers = useCallback(() => {
    const ids = Array.from(
      peerConnectionsRef.current.keys()
    );

    ids.forEach(disconnectPeer);

    setPeerStates({});
  }, [peerConnectionsRef, disconnectPeer]);

  /* ========================================================
     PEER LOOKUP
  ======================================================== */

  const getPeerConnection = useCallback(
    (targetSocketId) =>
      peerConnectionsRef.current.get(
        normalizeSocketId(targetSocketId)
      ) || null,
    [peerConnectionsRef]
  );

  const getPeerRemoteStream = useCallback(
    (targetSocketId) =>
      remoteStreamsRef.current.get(
        normalizeSocketId(targetSocketId)
      ) || null,
    [remoteStreamsRef]
  );

  /* ========================================================
     ICE RESTART
  ======================================================== */

  const restartPeerIce = useCallback(
    async (targetSocketId) => {
      const id = normalizeSocketId(targetSocketId);

      const pc =
        peerConnectionsRef.current.get(id);

      if (!isPeerConnectionUsable(pc)) {
        throw new Error(
          "Peer connection is not available."
        );
      }

      if (pc.signalingState !== "stable") {
        throw new Error(
          "The connection must be stable before restarting ICE."
        );
      }

      pc.restartIce?.();

      return createAndSendOffer(id, {
        iceRestart: true,
        metadata: {
          reason: "manual-ice-restart",
        },
      });
    },
    [peerConnectionsRef, createAndSendOffer]
  );

  /* ========================================================
     PEER STATISTICS
  ======================================================== */

  const getPeerStats = useCallback(
    async (targetSocketId) => {
      const pc = getPeerConnection(targetSocketId);

      if (!isPeerConnectionUsable(pc)) return null;

      const report = await pc.getStats();

      const stats = {
        inboundAudio: [],
        inboundVideo: [],
        outboundAudio: [],
        outboundVideo: [],
        candidatePairs: [],
        codecs: [],
      };

      report.forEach((entry) => {
        const kind = entry.kind || entry.mediaType;

        if (entry.type === "inbound-rtp") {
          if (kind === "audio") {
            stats.inboundAudio.push(entry);
          }

          if (kind === "video") {
            stats.inboundVideo.push(entry);
          }
        }

        if (entry.type === "outbound-rtp") {
          if (kind === "audio") {
            stats.outboundAudio.push(entry);
          }

          if (kind === "video") {
            stats.outboundVideo.push(entry);
          }
        }

        if (entry.type === "candidate-pair") {
          stats.candidatePairs.push(entry);
        }

        if (entry.type === "codec") {
          stats.codecs.push(entry);
        }
      });

      return stats;
    },
    [getPeerConnection]
  );

  /* ========================================================
     SOCKET EVENT SUBSCRIPTIONS
  ======================================================== */

  useEffect(() => {
    const unsubscribe = subscribeToWebRTC({
      onOffer: handleIncomingOffer,
      onAnswer: handleIncomingAnswer,
      onIceCandidate: handleIncomingIceCandidate,
      onRenegotiation: handleIncomingRenegotiation,
    });

    return unsubscribe;
  }, [
    subscribeToWebRTC,
    handleIncomingOffer,
    handleIncomingAnswer,
    handleIncomingIceCandidate,
    handleIncomingRenegotiation,
  ]);

  /* ========================================================
     AUTOMATIC PEER CREATION
  ======================================================== */

  useEffect(() => {
    if (!isJoined || !isAdmitted) return;

    const localId = normalizeSocketId(
      socketId || socket?.id
    );

    connectedParticipants.forEach((participant) => {
      const ids = Array.from(
        new Set(
          [
            ...(participant?.socketIds || []),
            participant?.socketId,
          ]
            .filter(Boolean)
            .map(normalizeSocketId)
        )
      );

      ids.forEach((id) => {
        if (!id || id === localId) return;

        if (peerConnectionsRef.current.has(id)) {
          return;
        }

        connectToPeer(id, { participant }).catch(() => {
          // Error already handled.
        });
      });
    });
  }, [
    isJoined,
    isAdmitted,
    connectedParticipants,
    socketId,
    socket,
    peerConnectionsRef,
    connectToPeer,
  ]);

  /* ========================================================
     REMOVE DISCONNECTED PEERS
  ======================================================== */

  useEffect(() => {
    if (!isJoined || !isAdmitted) return;

    const activeSocketIds = new Set(
      connectedParticipants
        .flatMap((participant) => [
          ...(participant?.socketIds || []),
          participant?.socketId,
        ])
        .filter(Boolean)
        .map(normalizeSocketId)
    );

    const localId = normalizeSocketId(
      socketId || socket?.id
    );

    if (activeSocketIds.size === 0) return;

    Array.from(
      peerConnectionsRef.current.entries()
    ).forEach(([targetSocketId, pc]) => {
      const id = normalizeSocketId(targetSocketId);

      if (id === localId) return;

      if (
        !activeSocketIds.has(id) &&
        ["closed", "failed"].includes(
          pc.connectionState
        )
      ) {
        disconnectPeer(id);
      }
    });
  }, [
    isJoined,
    isAdmitted,
    connectedParticipants,
    socketId,
    socket,
    peerConnectionsRef,
    disconnectPeer,
  ]);

  /* ========================================================
     LOCAL TRACK SYNCHRONIZATION
  ======================================================== */

  useEffect(() => {
    if (!isJoined || !isAdmitted) {
      return undefined;
    }

    let previousSignature = getStreamSignature(
      localStreamRef.current,
      screenStreamRef.current
    );

    const synchronizeIfChanged = () => {
      const nextSignature = getStreamSignature(
        localStreamRef.current,
        screenStreamRef.current
      );

      if (nextSignature === previousSignature) {
        return;
      }

      previousSignature = nextSignature;

      synchronizeAllPeerTracks().catch((error) => {
        handleWebRTCError(error, {
          action: "automatic-track-sync",
        });
      });
    };

    synchronizeAllPeerTracks().catch((error) => {
      handleWebRTCError(error, {
        action: "initial-automatic-track-sync",
      });
    });

    const intervalId = window.setInterval(
      synchronizeIfChanged,
      750
    );

    return () => {
      window.clearInterval(intervalId);
    };
  }, [
    isJoined,
    isAdmitted,
    localStreamRef,
    screenStreamRef,
    synchronizeAllPeerTracks,
    handleWebRTCError,
  ]);

  /* ========================================================
     CLEAN CLOSED PEERS
  ======================================================== */

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const entries = Array.from(
        peerConnectionsRef.current.entries()
      );

      entries.forEach(([id, pc]) => {
        if (
          ["closed", "failed"].includes(
            pc.connectionState
          )
        ) {
          disconnectPeer(id);
        }
      });
    }, 15000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [peerConnectionsRef, disconnectPeer]);

  /* ========================================================
     UNMOUNT CLEANUP
  ======================================================== */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      disconnectAllPeers();
    };
  }, [disconnectAllPeers]);

  /* ========================================================
     DERIVED DATA
  ======================================================== */

  const peers = useMemo(
    () =>
      Array.from(
        peerConnectionsRef.current.entries()
      ).map(([targetSocketId, pc]) => ({
        socketId: targetSocketId,
        peerConnection: pc,
        remoteStream:
          remoteStreamsRef.current.get(targetSocketId) ||
          null,
        state: peerStates[targetSocketId] || null,
        metadata:
          peerMetadataRef.current.get(targetSocketId) ||
          null,
      })),
    [
      peerConnectionsRef,
      remoteStreamsRef,
      peerStates,
      peerVersion,
      remoteStreamVersion,
    ]
  );

  const connectedPeers = useMemo(
    () =>
      peers.filter(
        ({ peerConnection }) =>
          peerConnection.connectionState === "connected"
      ),
    [peers]
  );

  const connectingPeers = useMemo(
    () =>
      peers.filter(({ peerConnection }) =>
        ["new", "connecting"].includes(
          peerConnection.connectionState
        )
      ),
    [peers]
  );

  const failedPeers = useMemo(
    () =>
      peers.filter(({ peerConnection }) =>
        ["failed", "disconnected"].includes(
          peerConnection.connectionState
        )
      ),
    [peers]
  );

  /* ========================================================
     RETURN
  ======================================================== */

  return {
    rtcConfiguration: rtcConfig,

    webRTCError,
    clearWebRTCError,

    peers,
    peerStates,

    connectedPeers,
    connectingPeers,
    failedPeers,

    peerCount: peers.length,
    connectedPeerCount: connectedPeers.length,

    remoteStreamVersion,

    createPeerConnection,
    connectToPeer,
    disconnectPeer,
    disconnectAllPeers,

    createAndSendOffer,

    requestRenegotiation,
    requestRenegotiationForAllPeers,

    synchronizePeerTracks,
    synchronizeAllPeerTracks,

    replaceTrackForAllPeers,

    getPeerConnection,
    getPeerRemoteStream,

    restartPeerIce,
    getPeerStats,

    handleIncomingOffer,
    handleIncomingAnswer,
    handleIncomingIceCandidate,
    handleIncomingRenegotiation,
  };
};

export {
  DEFAULT_RTC_CONFIGURATION,
  normalizeWebRTCError,
  isPeerConnectionUsable,
  safelyClosePeerConnection,
  getSenderForKind,
  getTransceiverForKind,
};

export default useWebRTC;
