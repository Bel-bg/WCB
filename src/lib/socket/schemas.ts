import { z } from "zod";
import { MAX_NICKNAME_LENGTH, MIN_NICKNAME_LENGTH } from "@/lib/shared/constants";

export const joinSchema = z.object({
  sessionId: z.string().uuid(),
  nickname: z
    .string()
    .transform((value) => value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim())
    .refine(
      (value) => value.length >= MIN_NICKNAME_LENGTH && value.length <= MAX_NICKNAME_LENGTH,
      `Nickname must be ${MIN_NICKNAME_LENGTH} to ${MAX_NICKNAME_LENGTH} characters.`,
    ),
});

export const submitWordSchema = z.object({
  word: z.string().max(64),
});

export const requestStateSchema = z.object({}).optional();

export type JoinPayload = z.infer<typeof joinSchema>;
