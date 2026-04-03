import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  MapPin,
  Calendar,
  Users,
  DollarSign,
  MessageCircle,
  UserPlus,
  UserMinus,
  Clock,
} from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { joinGame, leaveGame, checkUserGameStatus } from "@/services/gameService";
import { toast } from "@/hooks/use-toast";
import { GameChat } from "./GameChat";

interface GameCardProps {
  id: string;
  sport_type: string;
  location: string;
  date_time: string;
  current_player_count: number;
  max_players: number;
  price_per_person: number;
  whatsapp_link?: string | null;
  onUpdate?: () => void;
}

export const GameCard = ({
  id,
  sport_type,
  location,
  date_time,
  current_player_count,
  max_players,
  price_per_person,
  whatsapp_link,
  onUpdate,
}: GameCardProps) => {
  const { user } = useAuth();
  const [isInGame, setIsInGame] = useState(false);
  const [isOnWaitingList, setIsOnWaitingList] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isFull = current_player_count >= max_players;
  const spotsLeft = max_players - current_player_count;

  // Load user status on mount
  useState(() => {
    if (user) {
      checkUserGameStatus(id, user.id).then((status) => {
        setIsInGame(status.isInGame);
        setIsOnWaitingList(status.isOnWaitingList);
      });
    }
  });

  const handleJoin = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to join a game",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const result = await joinGame(id, user.id);
    setIsLoading(false);

    if (result.success) {
      toast({
        title: "Success!",
        description: result.message,
      });
      setIsInGame(!result.isWaitingList);
      setIsOnWaitingList(result.isWaitingList);
      onUpdate?.();
    } else {
      toast({
        title: "Error",
        description: result.message,
        variant: "destructive",
      });
    }
  };

  const handleLeave = async () => {
    if (!user) return;

    setIsLoading(true);
    const result = await leaveGame(id, user.id);
    setIsLoading(false);

    if (result.success) {
      toast({
        title: "Success!",
        description: result.message,
      });
      setIsInGame(false);
      setIsOnWaitingList(false);
      onUpdate?.();
    } else {
      toast({
        title: "Error",
        description: result.message,
        variant: "destructive",
      });
    }
  };

  const getSportIcon = () => {
    switch (sport_type.toLowerCase()) {
      case "football":
      case "soccer":
        return "⚽";
      case "basketball":
        return "🏀";
      case "volleyball":
        return "🏐";
      default:
        return "🎯";
    }
  };

  return (
    <Card className="p-4 bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getSportIcon()}</span>
          <div>
            <h3 className="font-semibold text-white capitalize">{sport_type}</h3>
            <div className="flex items-center gap-1 text-xs text-zinc-400">
              <Clock className="w-3 h-3" />
              {format(new Date(date_time), "MMM dd, HH:mm")}
            </div>
          </div>
        </div>
        {isFull && !isInGame ? (
          <Badge variant="destructive" className="text-xs">
            Full
          </Badge>
        ) : (
          <Badge variant="secondary" className="text-xs bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
            {spotsLeft} spot{spotsLeft !== 1 ? "s" : ""} left
          </Badge>
        )}
      </div>

      <div className="space-y-2 mb-4 text-sm text-zinc-300">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-zinc-500" />
          <span>{location}</span>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-zinc-500" />
          <span>{format(new Date(date_time), "EEEE, MMMM dd, yyyy")}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-zinc-500" />
            <span>
              {current_player_count}/{max_players} players
            </span>
          </div>

          <div className="flex items-center gap-2 font-semibold text-emerald-400">
            <DollarSign className="w-4 h-4" />
            <span>{price_per_person}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {isInGame ? (
          <Button
            onClick={handleLeave}
            disabled={isLoading}
            variant="destructive"
            className="flex-1"
            size="sm"
          >
            <UserMinus className="w-4 h-4 mr-2" />
            Leave Game
          </Button>
        ) : isOnWaitingList ? (
          <Button disabled className="flex-1 bg-amber-600/20 text-amber-400 border-amber-600/30" size="sm">
            <Clock className="w-4 h-4 mr-2" />
            On Waiting List
          </Button>
        ) : (
          <Button
            onClick={handleJoin}
            disabled={isLoading}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            size="sm"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            {isFull ? "Join Waiting List" : "Join Game"}
          </Button>
        )}

        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="border-zinc-700 hover:bg-zinc-800"
            >
              <MessageCircle className="w-4 h-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg h-[600px] flex flex-col p-0">
            <DialogHeader className="px-4 pt-4 pb-2">
              <DialogTitle>Game Chat</DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-hidden">
              <GameChat gameId={id} gameName={sport_type} />
            </div>
          </DialogContent>
        </Dialog>

        {whatsapp_link && (
          <Button
            variant="outline"
            size="sm"
            className="border-zinc-700 hover:bg-zinc-800"
            asChild
          >
            <a href={whatsapp_link} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="w-4 h-4" />
            </a>
          </Button>
        )}
      </div>
    </Card>
  );
};