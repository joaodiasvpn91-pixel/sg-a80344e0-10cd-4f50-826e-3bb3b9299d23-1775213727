import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type PlayerStats = Database["public"]["Tables"]["player_stats"]["Row"];

export interface PlayerWithStats extends Profile {
  player_stats: PlayerStats | null;
}

export const searchPlayers = async (searchTerm: string): Promise<PlayerWithStats[]> => {
  try {
    let query = supabase
      .from("profiles")
      .select(`
        *,
        player_stats(*)
      `)
      .order("created_at", { ascending: false });

    if (searchTerm) {
      query = query.or(`full_name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%`);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error searching players:", error);
      return [];
    }

    // Transform the data to match our interface
    return (data || []).map((profile) => ({
      ...profile,
      player_stats: Array.isArray(profile.player_stats) && profile.player_stats.length > 0
        ? profile.player_stats[0]
        : null,
    }));
  } catch (error) {
    console.error("Error in searchPlayers:", error);
    return [];
  }
};

export const getAllPlayers = async (): Promise<PlayerWithStats[]> => {
  return searchPlayers("");
};