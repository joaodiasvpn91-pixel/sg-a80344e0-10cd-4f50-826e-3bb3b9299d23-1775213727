import { Star, CalendarCheck, ShieldCheck, MapPin } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import type { Player } from "@/lib/mockData";

interface PlayerCardProps {
  player: Player;
}

const getBehaviorLabel = (val: number) => {
  if (val >= 4) return { label: "Exemplar", className: "text-success" };
  if (val >= 3) return { label: "Bom", className: "text-primary" };
  return { label: "Regular", className: "text-warning" };
};

const getAttendanceColor = (val: number) => {
  if (val >= 80) return "text-success";
  if (val >= 50) return "text-warning";
  return "text-destructive";
};

const PlayerCard = ({ player }: PlayerCardProps) => {
  const behavior = getBehaviorLabel(player.behavior);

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
        </div>
        {player.zone && (
          <div className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
            <MapPin className="h-3 w-3" /> {player.zone}
          </div>
        )}
        <div className="mt-1 flex items-center gap-3 text-[10px]">
          <span className={`flex items-center gap-0.5 ${getAttendanceColor(player.attendance)}`}>
            <CalendarCheck className="h-3 w-3" /> {player.attendance}%
          </span>
          <span className={`flex items-center gap-0.5 ${behavior.className}`}>
            <ShieldCheck className="h-3 w-3" /> {behavior.label}
          </span>
          <span className="text-muted-foreground">{player.gamesPlayed} jogos</span>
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
