import type { ZodError } from "zod";
import { errorMessage } from "./api";

export const unauthorized = () => ({ ok: false as const, message: "Please login first", unauthorized: true });

export const failure = (error: unknown) => ({ ok: false as const, message: errorMessage(error) });

export const invalid = (error: ZodError) => ({
  ok: false as const,
  message: error.issues[0]?.message ?? "Invalid data",
});
