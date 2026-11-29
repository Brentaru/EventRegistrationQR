"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/shared/db/supabase";
import { createSession, deleteSession } from "./session";
import { signInSchema, type SignInField } from "./schema";

export type SignInState = {
  message?: string;
  fieldErrors?: Partial<Record<SignInField, string>>;
  username?: string; // kept after an error; the password never is
};

// A real bcrypt hash of a random string. When the username doesn't exist we still compare
// against it, so a wrong username takes as long as a wrong password and can't be told apart.
const DUMMY_HASH = "$2b$12$7UqJPASPr0a4zsVvJ0y57OIWP3Whq5t1jQtgyLAE5bmsqdP8LfYc6";

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = signInSchema.safeParse({
    username: String(formData.get("username") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  const username = String(formData.get("username") ?? "");

  if (!parsed.success) {
    const fieldErrors: SignInState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as SignInField] ??= issue.message;
    }
    return { fieldErrors, username };
  }

  const { data: staff, error } = await db
    .from("staff_users")
    .select("id, role, password_hash")
    .eq("username", parsed.data.username)
    .maybeSingle();

  if (error) {
    console.error("sign-in lookup failed:", error.message);
    return { message: "Something went wrong. Please try again.", username };
  }

  const passwordOk = await bcrypt.compare(parsed.data.password, staff?.password_hash ?? DUMMY_HASH);
  if (!staff || !passwordOk) {
    // Same message either way: don't reveal which usernames exist.
    return { message: "Incorrect username or password.", username };
  }

  await createSession({ staffId: staff.id, role: staff.role });
  redirect("/staff");
}

export async function signOut() {
  await deleteSession();
  redirect("/staff/login");
}
