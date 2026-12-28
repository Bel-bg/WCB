"use client";

import { useEffect, useState } from "react";
import type { PublicRoomState } from "@/lib/shared/types";

export interface TurnClock {
  remainingMs: number;
  ratio: number;
  frozen: boolean;
  running: boolean;
}

export function useTurnClock(state: PublicRoomState, serverNow: () => number): TurnClock {
  const [now, setNow] = useState<number>(() => serverNow());

  useEffect(() => {
    setNow(serverNow());
    const id = window.setInterval(() => setNow(serverNow()), 100);
    return () => window.clearInterval(id);
  }, [serverNow, state.turnStartedAt]);

  if (!state.turnStartedAt || state.reserveMs <= 0) {
    return { remainingMs: state.reserveMs, ratio: 1, frozen: false, running: false };
  }

  const billingStart = state.turnFrozenUntil ?? state.turnStartedAt;
  const frozen = state.turnFrozenUntil !== null && now < state.turnFrozenUntil;
  const elapsed = Math.max(0, now - billingStart);
  const remainingMs = frozen ? state.reserveMs : Math.max(0, state.reserveMs - elapsed);
  const ratio = state.reserveMs > 0 ? remainingMs / state.reserveMs : 0;

  return { remainingMs, ratio, frozen, running: true };
}
