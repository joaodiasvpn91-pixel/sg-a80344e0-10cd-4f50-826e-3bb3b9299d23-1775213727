import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PlayerCard } from "@/components/PlayerCard";
import { searchPlayers, getAllPlayers, type PlayerWithStats } from "@/services/playerService";

const Players = () => {
  const [players, setPlayers] = useState<PlayerWithStats[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPlayers();
  }, []);

  const loadPlayers = async () => {
    setIsLoading(true);
    const data = await getAllPlayers();
    setPlayers(data);
    setIsLoading(false);
  };

  const handleSearch = async (value: string) => {
    setSearchTerm(value);
    if (value.trim()) {
      const results = await searchPlayers(value.trim());
      setPlayers(results);
    } else {
      loadPlayers();
    }
  };

  return (
    <div className="pb-20">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-4">Players</h1>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input
            type="text"
            placeholder="Search players by name..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 bg-zinc-900 border-zinc-800 focus:border-emerald-600"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-zinc-400">
          Loading players...
        </div>
      ) : players.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-zinc-400">
            {searchTerm ? "No players found" : "No players yet"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {players.map((player) => (
            <PlayerCard key={player.id} player={player} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Players;