import { z } from "zod";

// Registration rules. Used by the server action (the real check) and its messages are shown
// next to each field. The database repeats the key rules as constraints (email lower-case,
// mobile format, one active registration per email per event) as a last safety net.

export const registrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Enter your full name.")
    .max(100, "Name is too long (100 characters max)."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address.")
    .pipe(z.email("Enter a valid email address, like juan@example.com.")),
  mobile: z
    .string()
    // People often type "0917 123 4567" or "0917-123-4567"; accept those and store digits only.
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(
      z
        .string()
        .min(1, "Enter your mobile number.")
        .regex(/^09\d{9}$/, "Enter an 11-digit mobile number starting with 09, like 09171234567."),
    ),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type RegistrationField = keyof RegistrationInput;
