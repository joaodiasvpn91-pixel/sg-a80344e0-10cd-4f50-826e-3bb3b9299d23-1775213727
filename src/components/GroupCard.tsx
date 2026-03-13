import { Users, Calendar, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import type { Group } from "@/lib/mockData";

interface GroupCardProps {
  group: Group;
}

const GroupCard = ({ group }: GroupCardProps) => {
  return (
    <motion.div whileTap={{ scale: 0.98 }}>
      <Card className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-2xl">
            {group.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-card-foreground">{group.name}</h3>
            <p className="text-xs text-muted-foreground">{group.description}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> {group.memberCount} membros
          </span>
          {group.nextGame && (
            <span className="flex items-center gap-1 text-primary font-medium">
              <Calendar className="h-3.5 w-3.5" /> {group.nextGame}
            </span>
          )}
        </div>
        <div className="mt-3">
          <Button
            size="sm"
            variant="outline"
            className="w-full gap-2 border-success/30 text-success hover:bg-success/10 hover:text-success"
            onClick={() => window.open(group.whatsappLink, "_blank")}
          >
            <MessageCircle className="h-4 w-4" />
            Abrir WhatsApp
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};

export default GroupCard;
