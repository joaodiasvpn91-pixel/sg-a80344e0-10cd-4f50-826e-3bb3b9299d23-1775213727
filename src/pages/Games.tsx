import { Plus, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import GameCard from "@/components/GameCard";
import { games } from "@/lib/mockData";
import { motion } from "framer-motion";
import { useState } from "react";

type StatusFilter = "all" | "open" | "full" | "completed";

const Games = () => {
  const [filter, setFilter] = useState<StatusFilter>("all");

  const filters: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "Todas" },
    { key: "open", label: "Abertas" },
    { key: "full", label: "Completas" },
  ];

  const filtered = filter === "all" ? games : games.filter((g) => g.status === filter);

  return (
    <div className="min-h-screen pb-20">
      <div className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-lg px-4 pb-3 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-xl text-foreground">Partidas</h1>
          <Button size="icon" variant="ghost">
            <Filter className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
        <div className="mt-3 flex gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                filter === f.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 px-4 pt-4">
        {filtered.map((game, i) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <GameCard game={game} />
          </motion.div>
        ))}
      </div>

      <div className="fixed bottom-20 right-4 z-40">
        <Button size="icon" className="h-14 w-14 rounded-full gradient-sporty shadow-xl border-0 text-primary-foreground">
          <Plus className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
};

export default Games;
