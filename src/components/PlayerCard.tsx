import { Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import type { Player } from "@/lib/mockData";

interface PlayerCardProps {
  player: Player;
}

const PlayerCard = ({ player }: PlayerCardProps) => {
  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
    >
      <Avatar className="h-11 w-11 border-2 border-primary/20">
        <AvatarFallback className="bg-primary/10 font-semibold text-primary">
          {player.avatar}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold text-card-foreground">{player.name}</p>
          <div className={`h-2 w-2 rounded-full ${player.available ? "bg-success" : "bg-muted-foreground/40"}`} />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="h-5 px-1.5 text-[10px]">{player.position}</Badge>
          <span className="flex items-center gap-0.5">
            <Star className="h-3 w-3 fill-warning text-warning" /> {player.rating}
          </span>
          <span>{player.gamesPlayed} jogos</span>
        </div>
      </div>
      <div className="text-right">
        <p className="text-lg font-bold text-primary">{player.goals}</p>
        <p className="text-[10px] text-muted-foreground">golos</p>
      </div>
    </motion.div>
  );
};

export default PlayerCard;
