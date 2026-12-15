import "server-only";

import { requireSession } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { ProfileSettings } from "@/lib/profile-types";

const defaultSettings: ProfileSettings = {
  initial_balance: 0,
  display_name: "",
};

export async function getProfileSettings(): Promise<ProfileSettings> {
  await requireSession();

  const { data, error } = await supabaseAdmin
    .from("settings")
    .select("initial_balance, display_name")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.error("Failed to load profile settings.", error);
    throw new Error("Pengaturan profil gagal dimuat dari database.");
  }

  return data ?? defaultSettings;
}
