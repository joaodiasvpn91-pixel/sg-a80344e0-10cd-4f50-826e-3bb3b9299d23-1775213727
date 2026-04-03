import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type GameMessage = Database["public"]["Tables"]["game_messages"]["Row"];
type GameMessageInsert = Database["public"]["Tables"]["game_messages"]["Insert"];

export interface ChatMessage {
  id: string;
  game_id: string;
  player_id: string;
  player_name: string;
  content: string;
  created_at: string;
}

/**
 * Send a message to a game chat
 */
export const sendMessage = async (
  gameId: string,
  content: string
): Promise<{ success: boolean; message?: string; error?: string }> => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "You must be logged in to send messages" };
    }

    if (!content.trim()) {
      return { success: false, error: "Message cannot be empty" };
    }

    // Get user profile for player name
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.error("Error fetching profile:", profileError);
      return { success: false, error: "Failed to fetch user profile" };
    }

    const playerName = profile?.full_name || profile?.email || "Anonymous";

    // Insert the message
    const messageData: GameMessageInsert = {
      game_id: gameId,
      player_id: user.id,
      player_name: playerName,
      content: content.trim(),
    };

    const { error } = await supabase.from("game_messages").insert(messageData);

    if (error) {
      console.error("Error sending message:", error);
      return { success: false, error: "Failed to send message" };
    }

    return { success: true, message: "Message sent successfully" };
  } catch (error) {
    console.error("Unexpected error sending message:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
};

/**
 * Fetch messages for a specific game
 */
export const getGameMessages = async (
  gameId: string
): Promise<{ messages: ChatMessage[]; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from("game_messages")
      .select("*")
      .eq("game_id", gameId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching messages:", error);
      return { messages: [], error: "Failed to fetch messages" };
    }

    const messages: ChatMessage[] = (data || []).map((msg: GameMessage) => ({
      id: msg.id,
      game_id: msg.game_id,
      player_id: msg.player_id,
      player_name: msg.player_name,
      content: msg.content,
      created_at: msg.created_at,
    }));

    return { messages };
  } catch (error) {
    console.error("Unexpected error fetching messages:", error);
    return { messages: [], error: "An unexpected error occurred" };
  }
};

/**
 * Subscribe to real-time updates for game messages
 */
export const subscribeToGameMessages = (
  gameId: string,
  callback: (message: ChatMessage) => void
) => {
  const channel = supabase
    .channel(`game_messages:${gameId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "game_messages",
        filter: `game_id=eq.${gameId}`,
      },
      (payload) => {
        const newMessage = payload.new as GameMessage;
        callback({
          id: newMessage.id,
          game_id: newMessage.game_id,
          player_id: newMessage.player_id,
          player_name: newMessage.player_name,
          content: newMessage.content,
          created_at: newMessage.created_at,
        });
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};