import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Team = Database["public"]["Tables"]["teams"]["Row"];
type TeamInsert = Database["public"]["Tables"]["teams"]["Insert"];
type Challenge = Database["public"]["Tables"]["challenges"]["Row"];
type ChallengeInsert = Database["public"]["Tables"]["challenges"]["Insert"];

export interface TeamWithMembers extends Team {
  member_count?: number;
  is_member?: boolean;
}

export interface ChallengeWithTeams extends Challenge {
  challenger_team?: Team;
  challenged_team?: Team;
  winner_team?: Team | null;
}

// Team Management
export const createTeam = async (
  name: string,
  description?: string
): Promise<{ success: boolean; message: string; team?: Team }> => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, message: "You must be logged in to create a team" };
    }

    const { data, error } = await supabase
      .from("teams")
      .insert({
        name,
        description,
        captain_id: user.id,
        member_ids: [user.id], // Captain is automatically a member
      })
      .select()
      .single();

    if (error) {
      console.error("Create team error:", error);
      return { success: false, message: error.message };
    }

    return { success: true, message: "Team created successfully!", team: data };
  } catch (error) {
    console.error("Create team error:", error);
    return { success: false, message: "Failed to create team" };
  }
};

export const getTeams = async (): Promise<TeamWithMembers[]> => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("teams")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get teams error:", error);
      return [];
    }

    // Add member count and check if current user is a member
    return (data || []).map((team) => ({
      ...team,
      member_count: Array.isArray(team.member_ids) ? team.member_ids.length : 0,
      is_member: user ? Array.isArray(team.member_ids) && team.member_ids.includes(user.id) : false,
    }));
  } catch (error) {
    console.error("Get teams error:", error);
    return [];
  }
};

export const getUserTeams = async (): Promise<TeamWithMembers[]> => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return [];

    const { data, error } = await supabase
      .from("teams")
      .select("*")
      .contains("member_ids", [user.id])
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get user teams error:", error);
      return [];
    }

    return (data || []).map((team) => ({
      ...team,
      member_count: Array.isArray(team.member_ids) ? team.member_ids.length : 0,
      is_member: true,
    }));
  } catch (error) {
    console.error("Get user teams error:", error);
    return [];
  }
};

export const joinTeam = async (
  teamId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, message: "You must be logged in to join a team" };
    }

    // Get current team data
    const { data: team, error: fetchError } = await supabase
      .from("teams")
      .select("member_ids")
      .eq("id", teamId)
      .single();

    if (fetchError) {
      console.error("Fetch team error:", fetchError);
      return { success: false, message: "Team not found" };
    }

    // Check if already a member
    if (Array.isArray(team.member_ids) && team.member_ids.includes(user.id)) {
      return { success: false, message: "You are already a member of this team" };
    }

    // Add user to member_ids
    const updatedMembers = [...(Array.isArray(team.member_ids) ? team.member_ids : []), user.id];

    const { error: updateError } = await supabase
      .from("teams")
      .update({ member_ids: updatedMembers })
      .eq("id", teamId);

    if (updateError) {
      console.error("Join team error:", updateError);
      return { success: false, message: updateError.message };
    }

    return { success: true, message: "Successfully joined the team!" };
  } catch (error) {
    console.error("Join team error:", error);
    return { success: false, message: "Failed to join team" };
  }
};

export const leaveTeam = async (
  teamId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, message: "You must be logged in" };
    }

    // Get current team data
    const { data: team, error: fetchError } = await supabase
      .from("teams")
      .select("member_ids, captain_id")
      .eq("id", teamId)
      .single();

    if (fetchError) {
      console.error("Fetch team error:", fetchError);
      return { success: false, message: "Team not found" };
    }

    // Don't allow captain to leave
    if (team.captain_id === user.id) {
      return { success: false, message: "Team captain cannot leave. Transfer captaincy first." };
    }

    // Remove user from member_ids
    const updatedMembers = (Array.isArray(team.member_ids) ? team.member_ids : []).filter(
      (id) => id !== user.id
    );

    const { error: updateError } = await supabase
      .from("teams")
      .update({ member_ids: updatedMembers })
      .eq("id", teamId);

    if (updateError) {
      console.error("Leave team error:", updateError);
      return { success: false, message: updateError.message };
    }

    return { success: true, message: "Successfully left the team!" };
  } catch (error) {
    console.error("Leave team error:", error);
    return { success: false, message: "Failed to leave team" };
  }
};

// Challenge Management
export const createChallenge = async (
  challengerTeamId: string,
  challengedTeamId: string,
  matchDate: string
): Promise<{ success: boolean; message: string; challenge?: Challenge }> => {
  try {
    const { data, error } = await supabase
      .from("challenges")
      .insert({
        challenger_team_id: challengerTeamId,
        challenged_team_id: challengedTeamId,
        match_date: matchDate,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Create challenge error:", error);
      return { success: false, message: error.message };
    }

    return { success: true, message: "Challenge sent successfully!", challenge: data };
  } catch (error) {
    console.error("Create challenge error:", error);
    return { success: false, message: "Failed to create challenge" };
  }
};

export const getChallenges = async (): Promise<ChallengeWithTeams[]> => {
  try {
    const { data, error } = await supabase
      .from("challenges")
      .select(
        `
        *,
        challenger_team:teams!challenges_challenger_team_id_fkey(*),
        challenged_team:teams!challenges_challenged_team_id_fkey(*),
        winner_team:teams!challenges_winner_team_id_fkey(*)
      `
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get challenges error:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Get challenges error:", error);
    return [];
  }
};

export const acceptChallenge = async (
  challengeId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from("challenges")
      .update({ status: "accepted" })
      .eq("id", challengeId);

    if (error) {
      console.error("Accept challenge error:", error);
      return { success: false, message: error.message };
    }

    return { success: true, message: "Challenge accepted!" };
  } catch (error) {
    console.error("Accept challenge error:", error);
    return { success: false, message: "Failed to accept challenge" };
  }
};

export const rejectChallenge = async (
  challengeId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from("challenges")
      .update({ status: "rejected" })
      .eq("id", challengeId);

    if (error) {
      console.error("Reject challenge error:", error);
      return { success: false, message: error.message };
    }

    return { success: true, message: "Challenge rejected" };
  } catch (error) {
    console.error("Reject challenge error:", error);
    return { success: false, message: "Failed to reject challenge" };
  }
};

export const recordMatchResult = async (
  challengeId: string,
  winnerTeamId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from("challenges")
      .update({
        status: "completed",
        winner_team_id: winnerTeamId,
      })
      .eq("id", challengeId);

    if (error) {
      console.error("Record match result error:", error);
      return { success: false, message: error.message };
    }

    return { success: true, message: "Match result recorded!" };
  } catch (error) {
    console.error("Record match result error:", error);
    return { success: false, message: "Failed to record match result" };
  }
};

// Real-time subscription for new challenges
export const subscribeToNewChallenges = (
  userId: string,
  onNewChallenge: (challenge: ChallengeWithTeams) => void
) => {
  const channel = supabase
    .channel("new_challenges")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "challenges",
      },
      async (payload) => {
        console.log("New challenge received:", payload);
        
        // Fetch the full challenge with team details
        const { data, error } = await supabase
          .from("challenges")
          .select(
            `
            *,
            challenger_team:teams!challenges_challenger_team_id_fkey(*),
            challenged_team:teams!challenges_challenged_team_id_fkey(*),
            winner_team:teams!challenges_winner_team_id_fkey(*)
          `
          )
          .eq("id", payload.new.id)
          .single();

        if (error) {
          console.error("Error fetching challenge details:", error);
          return;
        }

        // Check if current user is the captain of the challenged team
        if (data.challenged_team?.captain_id === userId) {
          onNewChallenge(data);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};