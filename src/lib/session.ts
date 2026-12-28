const SESSION_KEY = "wcb.session";
const NICKNAME_KEY = "wcb.nickname";

export function getSessionId(): string {
  if (typeof window === "undefined") return "";
  const stored = window.localStorage.getItem(SESSION_KEY);
  if (stored) return stored;
  const created = window.crypto.randomUUID();
  window.localStorage.setItem(SESSION_KEY, created);
  return created;
}

export function getStoredNickname(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(NICKNAME_KEY) ?? "";
}

export function storeNickname(nickname: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(NICKNAME_KEY, nickname);
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}
