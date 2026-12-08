"use server";

import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type ContactResult = { error?: string; success?: boolean };

export async function submitContactMessage(formData: FormData): Promise<ContactResult> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!name || name.length > 200) return { error: "Please enter your name." };
  if (!email || !email.includes("@") || email.length > 320) {
    return { error: "Please enter a valid email address." };
  }
  if (!message || message.length < 10) {
    return { error: "Please enter a message (at least 10 characters)." };
  }
  if (message.length > 5000) return { error: "Message is too long." };

  // Basic honeypot
  const honey = String(formData.get("company") ?? "");
  if (honey) return { success: true }; // bot: pretend ok without storing

  if (!hasSupabaseEnv()) {
    return {
      error:
        "Contact storage is unavailable. Please email fundus@outlook.in directly.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      message,
    });
    if (error) {
      console.error("contact_messages insert", error.message);
      return {
        error:
          "Could not save your message. Please email fundus@outlook.in instead.",
      };
    }
    return { success: true };
  } catch (e) {
    console.error(e);
    return {
      error: "Could not send your message. Please email fundus@outlook.in instead.",
    };
  }
}
