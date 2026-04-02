import { useEffect, useState } from "react";
import { GameCard } from "@/components/GameCard";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import { fetchGames, type GameWithPlayers } from "@/services/gameService";
import { toast } from "@/hooks/use-toast";

const Games = () => {
  const [games, setGames] = useState<GameWithPlayers[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadGames = async () => {
    setIsLoading(true);
    try {
      const data = await fetchGames();
      setGames(data);
    } catch (error) {
      console.error("Error loading games:", error);
      toast({
        title: "Error",
        description: "Failed to load games",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadGames();
  }, []);

  return (
    <div className="pb-20">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Available Games</h1>
          <p className="text-sm text-zinc-400 mt-1">
            {games.length} game{games.length !== 1 ? "s" : ""} available
          </p>
        </div>
        <Button
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
        </div>
      ) : games.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-400 mb-4">No games available yet</p>
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="w-4 h-4 mr-2" />
            Create First Game
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {games.map((game) => (
            <GameCard
              key={game.id}
              id={game.id}
              sport_type={game.sport_type}
              location={game.location}
              date_time={game.date_time}
              current_player_count={game.current_player_count}
              max_players={game.max_players}
              price_per_person={game.price_per_person}
              whatsapp_link={game.whatsapp_link}
              onUpdate={loadGames}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Games;