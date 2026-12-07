"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type AuthResult = { error?: string; success?: boolean };

export async function signUp(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("name") ?? "").trim();
  const countryCode = String(formData.get("country") ?? "").trim();
  const region = String(formData.get("region") ?? "").trim() || null;
  const city = String(formData.get("city") ?? "").trim() || null;

  if (!email || !password || password.length < 8) {
    return { error: "Valid email and password (min 8 characters) are required." };
  }
  if (!fullName || !countryCode) {
    return { error: "Full name and country are required." };
  }

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/account`,
      data: {
        full_name: fullName,
        country_code: countryCode,
        region,
        city,
      },
    },
  });

  if (error) return { error: error.message };

  // Profile is expected to be created by DB trigger; best-effort patch of fields
  if (data.user) {
    await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        email,
        country_code: countryCode,
        region,
        city,
      })
      .eq("id", data.user.id);
  }

  return { success: true };
}

export async function signIn(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Email and password are required." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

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
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: error.message };
  return { success: true };
}

export async function updatePassword(formData: FormData): Promise<AuthResult> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords do not match." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  return { success: true };
}

export async function updateProfile(formData: FormData): Promise<AuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in." };

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: String(formData.get("name") ?? "").trim() || null,
      country_code: String(formData.get("country") ?? "").trim() || null,
      region: String(formData.get("region") ?? "").trim() || null,
      city: String(formData.get("city") ?? "").trim() || null,
      street_address: String(formData.get("street") ?? "").trim() || null,
      postal_code: String(formData.get("postal") ?? "").trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/account");
  return { success: true };
}
