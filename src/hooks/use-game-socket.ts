"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EVENT_NAMES } from "@/lib/shared/constants";
import type { PublicRoomState, WordAck } from "@/lib/shared/types";
import { getSocket } from "@/lib/socket/client";
import { getSessionId, getStoredNickname } from "@/lib/session";

interface JoinAck {
  ok: boolean;
  playerId?: string;
  roomId?: string;
  message?: string;
}

export interface RejectFeedback {
  code: string;
  message: string;
  at: number;
}

export function useGameSocket() {
  const [state, setState] = useState<PublicRoomState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reject, setReject] = useState<RejectFeedback | null>(null);
  const [pendingWord, setPendingWord] = useState(false);
  const offsetRef = useRef(0);
  const joinedRef = useRef(false);

  const join = useCallback((nickname: string) => {
    const socket = getSocket();
    setJoining(true);
    setError(null);
    socket.emit(
      EVENT_NAMES.joinQueue,
      { sessionId: getSessionId(), nickname },
      (ack: JoinAck) => {
        setJoining(false);
        if (!ack?.ok) {
          setError(ack?.message ?? "Could not join a match.");
          return;
        }
        joinedRef.current = true;
        setPlayerId(ack.playerId ?? null);
      },
    );
  }, []);

  useEffect(() => {
    const socket = getSocket();
    const onRoomUpdated = (next: PublicRoomState) => {
      offsetRef.current = next.serverTime - Date.now();
      setState(next);
    };
    const onConnect = () => {
      setConnected(true);
      const nickname = getStoredNickname();
      if (nickname && joinedRef.current) join(nickname);
    };
    const onDisconnect = () => {
      setConnected(false);
    };
    const onQueueLeft = () => {
      joinedRef.current = false;
      setPlayerId(null);
      setState(null);
    };
    const onError = (payload: { message?: string }) => {
      setError(payload?.message ?? "Server error.");
    };

    socket.on(EVENT_NAMES.roomUpdated, onRoomUpdated);
    socket.on(EVENT_NAMES.queueLeft, onQueueLeft);
    socket.on(EVENT_NAMES.serverError, onError);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    if (!socket.connected) socket.connect();
    else onConnect();

    return () => {
      socket.off(EVENT_NAMES.roomUpdated, onRoomUpdated);
      socket.off(EVENT_NAMES.queueLeft, onQueueLeft);
      socket.off(EVENT_NAMES.serverError, onError);
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [join]);

  const submit = useCallback((word: string) => {
    const socket = getSocket();
    setPendingWord(true);
    socket.emit(EVENT_NAMES.submitWord, { word }, (ack: WordAck) => {
      setPendingWord(false);
      if (!ack?.ok) {
        setReject({
          code: ack?.code ?? "NOT_IN_TURN",
          message: ack?.message ?? "Word rejected.",
          at: Date.now(),
        });
      } else {
        setReject(null);
      }
    });
  }, []);

  const leave = useCallback(() => {
    getSocket().emit(EVENT_NAMES.leaveRoom);
  }, []);

  const startMatch = useCallback(() => {
    getSocket().emit(EVENT_NAMES.startMatch, (ack?: { ok?: boolean; message?: string }) => {
      if (!ack?.ok) {
        setError(ack?.message ?? "Could not start the match.");
      }
    });
  }, []);

  const playAgain = useCallback(
    (nickname: string) => {
      const socket = getSocket();
      socket.emit(EVENT_NAMES.leaveRoom);
      setState(null);
      setPlayerId(null);
      window.setTimeout(() => join(nickname), 120);
    },
    [join],
  );

  const serverNow = useCallback(() => Date.now() + offsetRef.current, []);

  return {
    state,
    playerId,
    connected,
    joining,
    error,
    reject,
    pendingWord,
    join,
    submit,
    startMatch,
    leave,
    playAgain,
    serverNow,
    clearReject: () => setReject(null),
  };
}
