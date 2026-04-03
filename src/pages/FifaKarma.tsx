import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, Save, MapPin, Loader2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

// TypeScript Interfaces
interface Profile {
  id: string;
  display_name: string | null;
  position: string | null;
  zone: string | null;
  karma_score: number;
}

const FifaKarma = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [position, setPosition] = useState("");

  // Fetch Profile Data
  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user) return null;
      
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

  // Update Profile Mutation
  const updateProfile = useMutation({
    mutationFn: async (updates: { display_name: string; position: string }) => {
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
      setIsModalOpen(false);
    },
  });

  const handleOpenModal = () => {
    setDisplayName(profile?.display_name || "");
    setPosition(profile?.position || "");
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate({ display_name: displayName, position: position });
  };

  const getAvatarUrl = (name: string) => {
    const seed = name || "default";
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=18181b`;
  };

  const getKarmaColor = (score: number) => {
    if (score >= 90) return "#CCFF00"; // Neon Lime
    if (score >= 80) return "#22c55e"; // Green
    if (score >= 70) return "#eab308"; // Yellow
    return "#ef4444"; // Red
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-[#CCFF00]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <p>Profile not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 pb-24">
      {/* Settings Button */}
      <motion.button
        onClick={handleOpenModal}
        className="absolute top-6 right-6 p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <Settings className="w-6 h-6 text-[#CCFF00]" />
      </motion.button>

      {/* FIFA Player Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        {/* Card Container */}
        <div className="relative bg-[#18181b] rounded-[2.5rem] p-8 shadow-[0_0_60px_rgba(204,255,0,0.3)]">
          {/* Karma Score Badge */}
          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="relative"
            >
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(204,255,0,0.6)]"
                style={{ backgroundColor: getKarmaColor(profile.karma_score) }}
              >
                <span className="text-5xl font-black italic text-black">
                  {profile.karma_score}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Card Content */}
          <div className="mt-16 space-y-6">
            {/* Avatar */}
            <div className="flex justify-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4 }}
                className="w-40 h-40 rounded-full overflow-hidden border-4 border-[#CCFF00] shadow-[0_0_30px_rgba(204,255,0,0.4)]"
              >
                <img
                  src={getAvatarUrl(profile.display_name || "Player")}
                  alt="Avatar"
                  className="w-full h-full object-cover bg-[#18181b]"
                />
              </motion.div>
            </div>

            {/* Player Name */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center"
            >
              <h1 className="text-4xl font-black italic text-[#CCFF00] uppercase tracking-wider">
                {profile.display_name || "Unknown Player"}
              </h1>
            </motion.div>

            {/* Position */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-center"
            >
              <div className="inline-block px-6 py-2 bg-black/50 rounded-full border-2 border-[#CCFF00]/30">
                <p className="text-xl font-bold text-white uppercase tracking-wider">
                  {profile.position || "Posição"}
                </p>
              </div>
            </motion.div>

            {/* Location */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="flex items-center justify-center gap-2 text-zinc-400"
            >
              <MapPin className="w-5 h-5" />
              <p className="text-sm font-semibold">
                {profile.zone || "Zone"} / Portugal
              </p>
            </motion.div>
          </div>

          {/* Decorative Lines */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#CCFF00] to-transparent opacity-50" />
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#CCFF00] to-transparent opacity-50" />
        </div>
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
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-40"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-[#18181b] rounded-[2.5rem] p-8 w-full max-w-md shadow-[0_0_60px_rgba(204,255,0,0.4)] relative">
                {/* Close Button */}
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-6 right-6 p-2 rounded-full hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-6 h-6 text-zinc-400" />
                </button>

                {/* Modal Header */}
                <h2 className="text-3xl font-black italic text-[#CCFF00] mb-8 uppercase tracking-wider">
                  Editar Perfil
                </h2>

                {/* Form */}
                <form onSubmit={handleSave} className="space-y-6">
                  {/* Display Name Input */}
                  <div>
                    <label className="block text-sm font-bold text-zinc-400 mb-2 uppercase tracking-wide">
                      Nome do Atleta
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-black/50 border-2 border-zinc-700 focus:border-[#CCFF00] rounded-2xl px-4 py-3 text-white font-semibold italic transition-colors outline-none"
                      placeholder="Insira o seu nome"
                    />
                  </div>

                  {/* Position Input */}
                  <div>
                    <label className="block text-sm font-bold text-zinc-400 mb-2 uppercase tracking-wide">
                      Posição
                    </label>
                    <select
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      className="w-full bg-black/50 border-2 border-zinc-700 focus:border-[#CCFF00] rounded-2xl px-4 py-3 text-white font-semibold italic transition-colors outline-none"
                    >
                      <option value="">Selecione a posição</option>
                      <option value="Guarda-Redes">Guarda-Redes</option>
                      <option value="Defesa">Defesa</option>
                      <option value="Médio">Médio</option>
                      <option value="Avançado">Avançado</option>
                    </select>
                  </div>

                  {/* Save Button */}
                  <motion.button
                    type="submit"
                    disabled={updateProfile.isPending}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-[#CCFF00] hover:bg-[#b8e600] text-black font-black italic py-4 rounded-2xl uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(204,255,0,0.4)] flex items-center justify-center gap-2"
                  >
                    {updateProfile.isPending ? (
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
                  </motion.button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FifaKarma;