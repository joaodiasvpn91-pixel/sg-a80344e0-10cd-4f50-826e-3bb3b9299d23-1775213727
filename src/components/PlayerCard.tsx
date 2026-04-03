import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Trophy, Target, Award } from "lucide-react";
import type { PlayerWithStats } from "@/services/playerService";

interface PlayerCardProps {
  player: PlayerWithStats;
}

export const PlayerCard = ({ player }: PlayerCardProps) => {
  const stats = player.player_stats;
  const initials = player.full_name
    ? player.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : player.email?.slice(0, 2).toUpperCase() || "??";

  return (
    <Card className="p-4 bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
      <div className="flex items-start gap-4">
        <Avatar className="h-16 w-16 border-2 border-zinc-800">
          <AvatarImage src={player.avatar_url || undefined} alt={player.full_name || "Player"} />
          <AvatarFallback className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white text-lg font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-lg truncate">
              {player.full_name || player.email}
            </h3>
            {stats && stats.karma_score >= 150 && (
              <Badge variant="outline" className="border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-xs">
                <Award className="w-3 h-3 mr-1" />
                Pro
              </Badge>
            )}
          </div>

          {stats && (
            <div className="grid grid-cols-3 gap-3 mt-3">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Trophy className="w-3 h-3 text-emerald-500" />
                  <span className="text-xs text-zinc-400">Karma</span>
                </div>
                <p className="text-lg font-semibold text-emerald-400">
                  {stats.karma_score}
                </p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Target className="w-3 h-3 text-blue-500" />
                  <span className="text-xs text-zinc-400">Goals</span>
                </div>
                <p className="text-lg font-semibold text-blue-400">
                  {stats.football_goals}
                </p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Award className="w-3 h-3 text-purple-500" />
                  <span className="text-xs text-zinc-400">MVP</span>
                </div>
                <p className="text-lg font-semibold text-purple-400">
                  {stats.football_mvp}
                </p>
              </div>
            </div>
          )}

          {!stats && (
            <div className="flex items-center gap-2 mt-2 text-sm text-zinc-500">
              <User className="w-4 h-4" />
              <span>New player</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};