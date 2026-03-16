import { MapPin, Clock, Users, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import type { Game } from "@/lib/mockData";

interface GameCardProps {
  game: Game;
  compact?: boolean;
}

const GameCard = ({ game, compact }: GameCardProps) => {
  const statusConfig = {
    open: { label: "Aberto", className: "bg-primary text-primary-foreground" },
    full: { label: "Completo", className: "bg-secondary text-secondary-foreground" },
    completed: { label: "Terminado", className: "bg-muted text-muted-foreground" },
  };
  const status = statusConfig[game.status];

  const dateObj = new Date(game.date);
  const dayName = dateObj.toLocaleDateString("pt-PT", { weekday: "short" });
  const dayNum = dateObj.getDate();

  if (compact) {
    return (
      <motion.div whileTap={{ scale: 0.98 }}>
        <Card className="flex items-center gap-3 p-3">
          <div className="flex h-12 w-12 flex-col items-center justify-center rounded-lg bg-primary/10">
            <span className="text-[10px] font-semibold uppercase text-primary">{dayName}</span>
            <span className="text-lg font-bold leading-tight text-primary">{dayNum}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate font-semibold text-card-foreground">{game.title}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" /> {game.time}
              <MapPin className="h-3 w-3 ml-1" /> {game.location}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">{game.format}</Badge>
            <Badge className={status.className}>{status.label}</Badge>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div whileTap={{ scale: 0.98 }}>
      <Card className="overflow-hidden">
        <div className="gradient-sporty p-4 text-primary-foreground">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-display text-lg font-bold">{game.title}</h3>
              <div className="mt-1 flex items-center gap-2 text-sm opacity-90">
                <Clock className="h-3.5 w-3.5" /> {dayName}, {dayNum} · {game.time}
              </div>
            </div>
            <Badge className={`${status.className} border-0`}>{status.label}</Badge>
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" /> {game.location}
            </div>
            <div className="flex items-center gap-1.5">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 font-semibold">{game.format}</Badge>
              <span className="text-[10px] text-muted-foreground capitalize">{game.venueType}</span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-primary" />
              <span className="font-medium text-card-foreground">
                {game.playersConfirmed}/{game.maxPlayers}
              </span>
              {game.playersNeeded > 0 && (
                <span className="text-energy font-semibold">
                  · Faltam {game.playersNeeded}!
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">por {game.organizer.name}</span>
          </div>
          {game.status === "open" && (
            <div className="mt-3">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${(game.playersConfirmed / game.maxPlayers) * 100}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export default GameCard;
