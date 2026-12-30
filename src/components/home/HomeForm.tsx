"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MAX_NICKNAME_LENGTH, MIN_NICKNAME_LENGTH } from "@/lib/shared/constants";
import { getStoredNickname, storeNickname } from "@/lib/session";
import { useConnection } from "@/hooks/use-connection";
import { AlertCircle } from "@/components/ui/icons";

export function HomeForm() {
  const router = useRouter();
  const connected = useConnection();
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredNickname();
    if (stored) setNickname(stored);
  }, []);

  const trimmed = nickname.trim();
  const valid = trimmed.length >= MIN_NICKNAME_LENGTH && trimmed.length <= MAX_NICKNAME_LENGTH;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid) {
      setError(`Use ${MIN_NICKNAME_LENGTH} to ${MAX_NICKNAME_LENGTH} characters.`);
      return;
    }
    storeNickname(trimmed);
    router.push("/play");
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md">
      <label htmlFor="nickname" className="eyebrow block">
        Your name
      </label>
      <div className="mt-2 flex items-center gap-2 rounded-2xl border border-line bg-card p-1.5 pl-4 transition-colors focus-within:border-accent">
        <input
          id="nickname"
          name="nickname"
          value={nickname}
          onChange={(event) => {
            setNickname(event.target.value);
            setError(null);
          }}
          maxLength={MAX_NICKNAME_LENGTH}
          autoComplete="off"
          autoFocus
          spellCheck={false}
          placeholder="e.g. Robin"
          className="field min-w-0 flex-1 py-2 text-base"
          aria-describedby="nickname-help"
        />
        <button
          type="submit"
          className="btn-primary shrink-0 px-6 py-3 text-sm"
          disabled={!valid}
        >
          Play
        </button>
      </div>
      <p id="nickname-help" className="mt-2.5 text-sm text-ink-soft">
        No account. Your name only lives in this match.
      </p>
      {error ? (
        <p className="mt-2 flex items-center gap-1.5 text-sm text-danger" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </p>
      ) : null}
      <p className="mt-4 flex items-center gap-2 text-xs text-ink-soft">
        <span
          className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-success" : "bg-warning"}`}
          aria-hidden="true"
        />
        {connected ? "Server connected" : "Connecting to the server"}
      </p>
    </form>
  );
}
