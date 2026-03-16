import { Settings, Edit, Trophy, Target, Gamepad2, Star, MessageCircle, LogOut, MapPin } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";

const Profile = () => {
  const { user, signOut } = useAuth();
  const displayName = user?.user_metadata?.display_name || user?.email?.split("@")[0] || "Jogador";
  const initials = displayName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  const stats = [
    { icon: Gamepad2, label: "Partidas", value: 0 },
    { icon: Target, label: "Golos", value: 0 },
    { icon: Star, label: "Rating", value: 3.0 },
    { icon: Trophy, label: "Vitórias", value: 0 },
  ];

  return (
    <div className="min-h-screen pb-20">
      <div className="gradient-sporty px-4 pb-10 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-lg text-primary-foreground">Perfil</h1>
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
              <Settings className="h-5 w-5" />
            </Button>
            <Button size="icon" variant="ghost" onClick={signOut} className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-8">
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-3 border-primary/20">
              <AvatarFallback className="bg-primary/10 text-xl font-bold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="font-display text-lg text-card-foreground">{displayName}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline">Sem posição</Badge>
                <div className="h-2.5 w-2.5 rounded-full bg-success" />
                <span className="text-xs text-muted-foreground">Disponível</span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button size="sm" className="flex-1 gap-1.5">
              <Edit className="h-3.5 w-3.5" /> Editar Perfil
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5">
              <MessageCircle className="h-3.5 w-3.5" />
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-5 px-4">
        <h3 className="font-display text-sm text-foreground mb-3">Estatísticas</h3>
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold text-card-foreground">{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-5 px-4">
        <Card className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-card-foreground">Disponibilidade</h3>
              <p className="text-xs text-muted-foreground">Aparecer como disponível para jogar</p>
            </div>
            <div className="h-7 w-12 rounded-full bg-primary p-0.5">
              <div className="h-6 w-6 translate-x-5 rounded-full bg-primary-foreground shadow-sm transition-transform" />
            </div>
          </div>
          <div className="border-t border-border pt-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium text-card-foreground">Zona de jogo</span>
            </div>
            <p className="text-xs text-muted-foreground">Define a tua zona para que outros jogadores te encontrem mais facilmente.</p>
            <Button size="sm" variant="outline" className="mt-2 gap-1.5 text-xs">
              <MapPin className="h-3.5 w-3.5" /> Definir zona
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-5 px-4">
        <h3 className="font-display text-sm text-foreground mb-3">Conquistas</h3>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {["🏆 Artilheiro", "⭐ MVP", "🎯 Hat-trick", "🔥 Sequência", "👑 Capitão"].map((badge) => (
            <div
              key={badge}
              className="flex-shrink-0 rounded-xl border border-border bg-card px-4 py-3 text-center"
            >
              <p className="text-2xl">{badge.split(" ")[0]}</p>
              <p className="mt-1 text-[10px] font-medium text-muted-foreground">{badge.split(" ")[1]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
