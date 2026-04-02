import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Game = Database["public"]["Tables"]["games"]["Row"];
type WaitingList = Database["public"]["Tables"]["waiting_lists"]["Insert"];

export interface JoinGameResult {
  success: boolean;
  message: string;
  isWaitingList: boolean;
}

export interface GameWithPlayers extends Game {
  current_player_count: number;
}

/**
 * Fetch all available games with player counts
 */
export const fetchGames = async (): Promise<GameWithPlayers[]> => {
  const { data, error } = await supabase
    .from("games")
    .select("*")
    .order("date_time", { ascending: true });

  if (error) {
    console.error("Error fetching games:", error);
    throw error;
  }

  // Add current player count to each game
  return (data || []).map((game) => ({
    ...game,
    current_player_count: Array.isArray(game.current_players)
      ? game.current_players.length
      : 0,
  }));
};

/**
 * Join a game - handles both regular join and waiting list
 */
export const joinGame = async (
  gameId: string,
  userId: string
): Promise<JoinGameResult> => {
  try {
    // Fetch the game
    const { data: game, error: fetchError } = await supabase
      .from("games")
      .select("*")
      .eq("id", gameId)
      .single();

    if (fetchError || !game) {
      return {
        success: false,
        message: "Game not found",
        isWaitingList: false,
      };
    }

    const currentPlayers = Array.isArray(game.current_players)
      ? game.current_players
      : [];

    // Check if user is already in the game
    if (currentPlayers.includes(userId)) {
      return {
        success: false,
        message: "You are already in this game",
        isWaitingList: false,
      };
    }

    // Check if user is already on waiting list
    const { data: existingWait } = await supabase
      .from("waiting_lists")
      .select("id")
      .eq("game_id", gameId)
      .eq("user_id", userId)
      .maybeSingle();

    if (existingWait) {
      return {
        success: false,
        message: "You are already on the waiting list",
        isWaitingList: true,
      };
    }

    // Check if game is full
    if (currentPlayers.length >= game.max_players) {
      // Add to waiting list
      const waitingList: WaitingList = {
        game_id: gameId,
        user_id: userId,
      };

      const { error: waitError } = await supabase
        .from("waiting_lists")
        .insert(waitingList);

      if (waitError) {
        console.error("Error adding to waiting list:", waitError);
        return {
          success: false,
          message: "Failed to join waiting list",
          isWaitingList: false,
        };
      }

      return {
        success: true,
        message: "Game is full. You've been added to the waiting list",
        isWaitingList: true,
      };
    }

    // Add user to current_players
    const updatedPlayers = [...currentPlayers, userId];

    const { error: updateError } = await supabase
      .from("games")
      .update({ current_players: updatedPlayers })
      .eq("id", gameId);

    if (updateError) {
      console.error("Error joining game:", updateError);
      return {
        success: false,
        message: "Failed to join game",
        isWaitingList: false,
      };
    }

    return {
      success: true,
      message: "Successfully joined the game!",
      isWaitingList: false,
    };
  } catch (error) {
    console.error("Unexpected error in joinGame:", error);
    return {
      success: false,
      message: "An unexpected error occurred",
      isWaitingList: false,
    };
  }
};

/**
 * Leave a game - removes user from current_players and promotes from waiting list
 */
export const leaveGame = async (
  gameId: string,
  userId: string
): Promise<JoinGameResult> => {
  try {
    // Fetch the game
    const { data: game, error: fetchError } = await supabase
      .from("games")
      .select("*")
      .eq("id", gameId)
      .single();

    if (fetchError || !game) {
      return {
        success: false,
        message: "Game not found",
        isWaitingList: false,
      };
    }

    const currentPlayers = Array.isArray(game.current_players)
      ? game.current_players
      : [];

    // Check if user is in the game
    if (!currentPlayers.includes(userId)) {
      return {
        success: false,
        message: "You are not in this game",
        isWaitingList: false,
      };
    }

    // Remove user from current_players
    const updatedPlayers = currentPlayers.filter((id) => id !== userId);

    const { error: updateError } = await supabase
      .from("games")
      .update({ current_players: updatedPlayers })
      .eq("id", gameId);

    if (updateError) {
      console.error("Error leaving game:", updateError);
      return {
        success: false,
        message: "Failed to leave game",
        isWaitingList: false,
      };
    }

    // Check if there's anyone on the waiting list
    const { data: waitingList, error: waitError } = await supabase
      .from("waiting_lists")
      .select("*")
      .eq("game_id", gameId)
      .order("created_at", { ascending: true })
      .limit(1);

    if (waitError) {
      console.error("Error checking waiting list:", waitError);
    }

    // If there's someone waiting, add them to the game
    if (waitingList && waitingList.length > 0) {
      const nextPlayer = waitingList[0];
      const playersWithNext = [...updatedPlayers, nextPlayer.user_id];

      await supabase
        .from("games")
        .update({ current_players: playersWithNext })
        .eq("id", gameId);

      // Remove them from waiting list
      await supabase
        .from("waiting_lists")
        .delete()
        .eq("id", nextPlayer.id);
    }

    return {
      success: true,
      message: "Successfully left the game",
      isWaitingList: false,
    };
  } catch (error) {
    console.error("Unexpected error in leaveGame:", error);
    return {
      success: false,
      message: "An unexpected error occurred",
      isWaitingList: false,
    };
  }
};

/**
 * Create a new game
 */
export const createGame = async (
  gameData: Database["public"]["Tables"]["games"]["Insert"]
): Promise<{ success: boolean; message: string; gameId?: string }> => {
  try {
    const { data, error } = await supabase
      .from("games")
      .insert(gameData)
      .select()
      .single();

    if (error) {
      console.error("Error creating game:", error);
      return {
        success: false,
        message: "Failed to create game",
      };
    }

    return {
      success: true,
      message: "Game created successfully!",
      gameId: data.id,
    };
  } catch (error) {
    console.error("Unexpected error in createGame:", error);
    return {
      success: false,
      message: "An unexpected error occurred",
    };
  }
};

/**
 * Check if user is in a game or on waiting list
 */
export const checkUserGameStatus = async (
  gameId: string,
  userId: string
): Promise<{
  isInGame: boolean;
  isOnWaitingList: boolean;
}> => {
  try {
    // Check if in game
    const { data: game } = await supabase
      .from("games")
      .select("current_players")
      .eq("id", gameId)
      .single();

    const isInGame =
      game && Array.isArray(game.current_players)
        ? game.current_players.includes(userId)
        : false;

    // Check waiting list
    const { data: waitingList } = await supabase
      .from("waiting_lists")
      .select("id")
      .eq("game_id", gameId)
      .eq("user_id", userId)
      .maybeSingle();

    return {
      isInGame,
      isOnWaitingList: !!waitingList,
    };
  } catch (error) {
    console.error("Error checking user game status:", error);
    return {
      isInGame: false,
      isOnWaitingList: false,
    };
  }
};