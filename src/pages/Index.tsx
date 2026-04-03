import { Button } from "@/components/ui/button";
import { GameCard } from "@/components/GameCard";
import { ChallengeCard } from "@/components/ChallengeCard";
import { Calendar, TrendingUp, Users, Award } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchGames, type GameWithPlayers } from "@/services/gameService";
import { getChallenges, type ChallengeWithTeams } from "@/services/teamService";

const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featuredGames, setFeaturedGames] = useState<GameWithPlayers[]>([]);
  const [activeChallenges, setActiveChallenges] = useState<ChallengeWithTeams[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadFeaturedGames = async () => {
      try {
        const [games, challenges] = await Promise.all([
          fetchGames(),
          getChallenges(),
        ]);
        // Show only next 3 upcoming games
        setFeaturedGames(games.slice(0, 3));
        // Show only pending/accepted challenges
        setActiveChallenges(
          challenges.filter((c) => c.status === "pending" || c.status === "accepted").slice(0, 3)
        );
      } catch (error) {
        console.error("Error loading featured games:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFeaturedGames();
  }, []);

  const stats = [
    { icon: Calendar, label: "Games This Week", value: "12" },
    { icon: Users, label: "Active Players", value: "248" },
    { icon: TrendingUp, label: "Avg Attendance", value: "92%" },
    { icon: Award, label: "Top Scorer", value: "João S." },
  ];

  const reloadData = async () => {
    const [games, challenges] = await Promise.all([
      fetchGames(),
      getChallenges(),
    ]);
    setFeaturedGames(games.slice(0, 3));
    setActiveChallenges(
      challenges.filter((c) => c.status === "pending" || c.status === "accepted").slice(0, 3)
    );
  };

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Conexão
        </h1>
        <p className="text-zinc-400 mb-6">
          Connect with players and join the game
        </p>
        {!user && (
          <Button
            onClick={() => navigate("/auth")}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            Get Started
          </Button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-4"
          >
            <stat.icon className="w-6 h-6 text-emerald-500 mb-2" />
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-xs text-zinc-400">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Active Challenges */}
      {activeChallenges.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Active Challenges</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/groups")}
              className="text-orange-400 hover:text-orange-300"
            >
              View All
            </Button>
          </div>
          <div className="space-y-4">
            {activeChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                onUpdate={reloadData}
              />
            ))}
          </div>
        </div>
      )}

      {/* Featured Games */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Upcoming Games</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/games")}
            className="text-emerald-400 hover:text-emerald-300"
          >
            View All
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-zinc-400">
            Loading games...
          </div>
        ) : featuredGames.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-zinc-400 mb-4">No upcoming games</p>
            <Button
              onClick={() => navigate("/games")}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Create First Game
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {featuredGames.map((game) => (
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
                onUpdate={reloadData}
              />
            ))}
          </div>
        )}
      </div>

      {/* CTA Section */}
      {user && (
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-lg p-6 text-center">
          <h3 className="text-xl font-bold text-white mb-2">
            Ready to Play?
          </h3>
          <p className="text-emerald-100 mb-4">
            Find your next game and connect with players
          </p>
          <Button
            onClick={() => navigate("/games")}
            variant="secondary"
            className="bg-white text-emerald-600 hover:bg-zinc-100"
          >
            Browse All Games
          </Button>
        </div>
      )}
    </div>
  );
};

export default Index;