import { Plus, Bell, Search, Filter } from "lucide-react";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import GameCard from "@/components/GameCard";
import PlayerCard from "@/components/PlayerCard";
import { games, players } from "@/lib/mockData";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";

const Index = () => {
  const [zoneFilter, setZoneFilter] = useState<string>("all");
  const { user } = useAuth();
  const upcomingGames = games.filter((g) => g.status === "open").slice(0, 2);
  const allAvailable = players.filter((p) => p.available);
  const zones = useMemo(() => [...new Set(allAvailable.map((p) => p.zone).filter(Boolean))], []);
  const availablePlayers = zoneFilter === "all"
    ? allAvailable.slice(0, 6)
    : allAvailable.filter((p) => p.zone === zoneFilter);
  const displayName = user?.user_metadata?.display_name || user?.email?.split("@")[0] || "Jogador";

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="gradient-sporty px-4 pb-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-primary-foreground/80">Olá,</p>
            <h1 className="font-display text-xl text-primary-foreground">{displayName}! ⚽</h1>
          </div>
          <div className="flex gap-2">
            <Button size="icon" variant="ghost" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
              <Search className="h-5 w-5" />
            </Button>
            <Button size="icon" variant="ghost" className="relative text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-secondary" />
            </Button>
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            { label: "Partidas", value: "0" },
            { label: "Golos", value: "0" },
            { label: "Rating", value: "3.0⭐" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl bg-primary-foreground/10 px-3 py-2.5 text-center backdrop-blur-sm"
            >
              <p className="text-lg font-bold text-primary-foreground">{stat.value}</p>
              <p className="text-[10px] text-primary-foreground/70">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="px-4">
        {/* Upcoming games */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base text-foreground">Próximas Partidas</h2>
            <Button variant="ghost" size="sm" className="text-xs text-primary">
              Ver todas
            </Button>
          </div>
          <div className="mt-2 space-y-3">
            {upcomingGames.map((game, i) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <GameCard game={game} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-5"
        >
          <Button className="w-full gap-2 gradient-sporty border-0 text-primary-foreground shadow-lg" size="lg">
            <Plus className="h-5 w-5" />
            Criar Nova Partida
          </Button>
        </motion.div>

        {/* Available players */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base text-foreground">Jogadores Disponíveis</h2>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {availablePlayers.length} online
            </span>
          </div>
          <div className="mt-2">
            <Select value={zoneFilter} onValueChange={setZoneFilter}>
              <SelectTrigger className="h-8 text-xs">
                <Filter className="mr-1.5 h-3 w-3 text-muted-foreground" />
                <SelectValue placeholder="Filtrar por zona" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as zonas</SelectItem>
                {zones.map((zone) => (
                  <SelectItem key={zone} value={zone!}>{zone}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-2 space-y-2">
            {availablePlayers.map((player, i) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
              >
                <PlayerCard player={player} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
