import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, Save, MapPin, Loader2, Trophy, Target, Star, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  display_name: string | null;
  position: string | null;
  zone: string | null;
  karma_score: number;
}

const Profile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPosition, setEditPosition] = useState("");

  // Fetch profile data
  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      if (error) throw error;
      return data as Profile;
    },
    enabled: !!user,
  });

  // Update profile mutation
  const updateMutation = useMutation({
    mutationFn: async (updates: { display_name?: string; position?: string }) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", user.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
      toast({ title: "✅ Perfil atualizado com sucesso!" });
      setIsModalOpen(false);
    },
    onError: () => {
      toast({ title: "❌ Erro ao atualizar perfil", variant: "destructive" });
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      display_name: editName.trim() || undefined,
      position: editPosition.trim() || undefined,
    });
  };

  const openModal = () => {
    setEditName(profile?.display_name || "");
    setEditPosition(profile?.position || "");
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-[#CCFF00]" />
      </div>
    );
  }

  const displayName = profile?.display_name || user?.email?.split("@")[0] || "Jogador";
  const position = profile?.position || "Sem Posição";
  const karmaScore = profile?.karma_score || 0;
  const zone = profile?.zone || "Portugal";

  // Karma color based on score
  const getKarmaColor = (score: number) => {
    if (score >= 90) return "#CCFF00";
    if (score >= 70) return "#FFD700";
    return "#FF4444";
  };

  const karmaColor = getKarmaColor(karmaScore);

  return (
    <div className="min-h-screen bg-black pb-20 px-4 pt-8">
      {/* Settings Button */}
      <div className="flex justify-end mb-6">
        <button
          onClick={openModal}
          className="p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors border-2 border-[#CCFF00]/30 hover:border-[#CCFF00] group"
        >
          <Settings className="w-6 h-6 text-[#CCFF00] group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>

      {/* FIFA Ultimate Team Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto max-w-md"
      >
        {/* Card Container */}
        <div
          className="relative bg-[#18181b] rounded-[2.5rem] p-8 border-4 overflow-hidden"
          style={{
            borderColor: "#CCFF00",
            boxShadow: `0 0 40px rgba(204, 255, 0, 0.4), 0 0 80px rgba(204, 255, 0, 0.2), inset 0 0 60px rgba(204, 255, 0, 0.05)`,
          }}
        >
          {/* Background Glow Effect */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              background: `radial-gradient(circle at 50% 0%, #CCFF00 0%, transparent 70%)`,
            }}
          />

          {/* Content */}
          <div className="relative z-10">
            {/* Top Section: Karma Score + Avatar */}
            <div className="flex items-start justify-between mb-8">
              {/* Karma Score - HUGE */}
              <div className="flex flex-col">
                <div
                  className="text-[120px] leading-none font-black italic"
                  style={{ color: karmaColor, textShadow: `0 0 20px ${karmaColor}` }}
                >
                  {karmaScore}
                </div>
                <div className="text-[#CCFF00] font-bold text-sm uppercase tracking-widest mt-2">
                  Karma Score
                </div>
              </div>

              {/* Avatar */}
              <div
                className="w-32 h-32 rounded-full overflow-hidden border-4 shadow-2xl"
                style={{
                  borderColor: karmaColor,
                  boxShadow: `0 0 30px ${karmaColor}`,
                }}
              >
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}&backgroundColor=18181b`}
                  alt={displayName}
                  className="w-full h-full"
                />
              </div>
            </div>

            {/* Position Badge */}
            <div className="mb-6">
              <div
                className="inline-block px-6 py-3 rounded-full font-black text-xl italic uppercase border-2"
                style={{
                  backgroundColor: "rgba(204, 255, 0, 0.1)",
                  borderColor: "#CCFF00",
                  color: "#CCFF00",
                  boxShadow: "0 0 20px rgba(204, 255, 0, 0.3)",
                }}
              >
                {position}
              </div>
            </div>

            {/* Player Name - UPPERCASE ITALIC */}
            <h1
              className="text-5xl font-black italic uppercase mb-4 tracking-tight"
              style={{
                color: "#FFFFFF",
                textShadow: "0 4px 20px rgba(0, 0, 0, 0.8)",
              }}
            >
              {displayName}
            </h1>

            {/* Location */}
            <div className="flex items-center gap-2 text-[#CCFF00] mb-8">
              <MapPin className="w-5 h-5" />
              <span className="font-bold text-lg">{zone}</span>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
              <StatBox icon={Trophy} label="Vitórias" value="0" />
              <StatBox icon={Target} label="Golos" value="0" />
              <StatBox icon={Star} label="MVP" value="0" />
            </div>
          </div>

          {/* Card Shine Effect */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `linear-gradient(135deg, transparent 0%, rgba(204, 255, 0, 0.05) 50%, transparent 100%)`,
            }}
          />
        </div>

        {/* Neon Accent Lines */}
        <div className="absolute -top-2 -left-2 w-20 h-20 border-t-4 border-l-4 border-[#CCFF00] rounded-tl-[2rem] opacity-60" />
        <div className="absolute -bottom-2 -right-2 w-20 h-20 border-b-4 border-r-4 border-[#CCFF00] rounded-br-[2rem] opacity-60" />
      </motion.div>

      {/* Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              style={{ backdropFilter: "blur(12px)", backgroundColor: "rgba(0, 0, 0, 0.8)" }}
              onClick={() => setIsModalOpen(false)}
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-md mx-auto"
            >
              <div
                className="bg-[#18181b] rounded-[2rem] p-8 border-4"
                style={{
                  borderColor: "#CCFF00",
                  boxShadow: "0 0 60px rgba(204, 255, 0, 0.4)",
                }}
              >
                <h2 className="text-3xl font-black italic uppercase text-[#CCFF00] mb-6">
                  Editar Perfil
                </h2>

                <form onSubmit={handleSave} className="space-y-6">
                  {/* Name Input */}
                  <div>
                    <label className="block text-sm font-bold text-[#CCFF00] mb-2 uppercase tracking-wide">
                      Nome do Atleta
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-black border-2 border-zinc-700 rounded-xl px-4 py-3 text-white font-semibold focus:border-[#CCFF00] focus:outline-none transition-colors"
                      placeholder="Ex: Cristiano Ronaldo"
                    />
                  </div>

                  {/* Position Input */}
                  <div>
                    <label className="block text-sm font-bold text-[#CCFF00] mb-2 uppercase tracking-wide">
                      Posição
                    </label>
                    <input
                      type="text"
                      value={editPosition}
                      onChange={(e) => setEditPosition(e.target.value)}
                      className="w-full bg-black border-2 border-zinc-700 rounded-xl px-4 py-3 text-white font-semibold focus:border-[#CCFF00] focus:outline-none transition-colors"
                      placeholder="Ex: Avançado, Médio, Defesa"
                    />
                  </div>

                  {/* Save Button */}
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="w-full bg-[#CCFF00] text-black font-black text-lg uppercase py-4 rounded-xl hover:bg-[#CCFF00]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ boxShadow: "0 0 30px rgba(204, 255, 0, 0.5)" }}
                  >
                    {updateMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        A Guardar...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        Guardar
                      </>
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

// StatBox Component
const StatBox = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) => (
  <div
    className="bg-black/50 rounded-2xl p-4 border-2 border-[#CCFF00]/30 text-center"
    style={{ boxShadow: "0 0 15px rgba(204, 255, 0, 0.1)" }}
  >
    <Icon className="w-8 h-8 text-[#CCFF00] mx-auto mb-2" />
    <div className="text-3xl font-black text-white mb-1">{value}</div>
    <div className="text-xs font-bold text-[#CCFF00]/80 uppercase">{label}</div>
  </div>
);

export default Profile;