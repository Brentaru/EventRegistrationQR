import { z } from "zod";

export const signInSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, "Enter your username."),
  // Not trimmed: spaces can be part of a password.
  password: z.string().min(1, "Enter your password.").max(200, "Password is too long."),
});

export type SignInField = keyof z.infer<typeof signInSchema>;
