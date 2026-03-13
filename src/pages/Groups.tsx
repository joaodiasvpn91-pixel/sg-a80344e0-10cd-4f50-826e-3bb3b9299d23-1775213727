import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import GroupCard from "@/components/GroupCard";
import { groups } from "@/lib/mockData";
import { motion } from "framer-motion";

const Groups = () => {
  return (
    <div className="min-h-screen pb-20">
      <div className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-lg px-4 pb-3 pt-6">
        <h1 className="font-display text-xl text-foreground">Grupos</h1>
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Procurar grupos..."
            className="pl-9 bg-muted border-0"
          />
        </div>
      </div>

      <div className="space-y-3 px-4 pt-4">
        {groups.map((group, i) => (
          <motion.div
            key={group.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <GroupCard group={group} />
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

export default Groups;
