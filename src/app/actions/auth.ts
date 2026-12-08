"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getAuthCallbackUrl, getPasswordResetRedirectUrl } from "@/lib/app-url";

export type AuthResult = { error?: string; success?: boolean; message?: string };

/**
 * Profile rows are created by the database trigger on auth.users insert,
 * using signup user_metadata (full_name, country_code, region, city).
 * We do NOT update profiles immediately after signUp — email confirmation
 * often means there is no session yet, so RLS would block the update.
 */
export async function signUp(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("name") ?? "").trim();
  const countryCode = String(formData.get("country") ?? "").trim();
  const region = String(formData.get("region") ?? "").trim() || null;
  const city = String(formData.get("city") ?? "").trim() || null;

  if (!email || !email.includes("@")) return { error: "A valid email is required." };
  if (!password || password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }
  if (!fullName) return { error: "Full name is required." };
  if (!countryCode) return { error: "Country is required." };

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: getAuthCallbackUrl("/account"),
      data: {
        full_name: fullName,
        country_code: countryCode,
        region,
        city,
        // role must never be set from client metadata for privilege escalation;
        // trigger/defaults assign donor (or creator as product requires).
      },
    },
  });

  if (error) {
    // Generic message — avoid leaking whether email exists when possible
    return { error: error.message || "Could not create account." };
  }

  return {
    success: true,
    message:
      "Check your email to verify your account before signing in. Your profile is created automatically after signup.",
  };
}

export async function signIn(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Email and password are required." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Invalid email or password." };

  revalidatePath("/", "layout");
  return { success: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordReset(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Email is required." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: getPasswordResetRedirectUrl(),
  });
  if (error) return { error: "Could not send reset email. Try again later." };
  return {
    success: true,
    message: "If that email exists, a reset link has been sent.",
  };
}

export async function updatePassword(formData: FormData): Promise<AuthResult> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords do not match." };

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        error:
          "Your reset session is missing or has expired. Request a new password-reset email and open the link again.",
      };
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      console.error("updatePassword server action", error.message);
      return { error: "Could not update password. Please try again or request a new reset link." };
    }
    revalidatePath("/", "layout");
    return { success: true, message: "Password updated successfully." };
  } catch (e) {
    console.error("updatePassword unexpected", e);
    return { error: "Something went wrong while updating your password." };
  }
}

/** Authenticated profile field updates only — never accepts role */
export async function updateProfile(formData: FormData): Promise<AuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in." };

  const fullName = String(formData.get("name") ?? "").trim() || null;
  const countryCode = String(formData.get("country") ?? "").trim() || null;
  const region = String(formData.get("region") ?? "").trim() || null;
  const city = String(formData.get("city") ?? "").trim() || null;
  const street = String(formData.get("street") ?? "").trim() || null;
  const postal = String(formData.get("postal") ?? "").trim() || null;

  // Explicit allow-list — role is never included
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      country_code: countryCode,
      region,
      city,
      street_address: street,
      postal_code: postal,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) return { error: "Could not update profile." };
  revalidatePath("/account");
  return { success: true };
}
