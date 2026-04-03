import { useState } from "react";
import { MapPin, Settings, Save, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface UserProfile {
  display_name: string | null;
  position: string | null;
  zone: string | null;
  karma_score: number;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name, position, zone, karma_score")
        .eq("id", user.id)
        .single();
      if (error) throw error;
      return data as UserProfile;
    },
    enabled: !!user,
  });

  const updateMutation = useMutation({
    mutationFn: async (newData: Partial<UserProfile>) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("profiles")
        .update(newData)
        .eq("id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
      setIsEditOpen(false);
      toast({ title: "✅ Perfil atualizado com sucesso!" });
    },
    onError: () => {
      toast({ title: "❌ Erro ao atualizar perfil", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="animate-spin text-[#CCFF00]" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 pb-24 relative">
      {/* BOTÃO SETTINGS FLUTUANTE */}
      <button 
        onClick={() => setIsEditOpen(true)} 
        className="fixed top-6 right-6 p-3 bg-zinc-800 rounded-full text-[#CCFF00] hover:scale-110 transition-all z-10"
      >
        <Settings size={22} />
      </button>

      {/* CARTÃO FIFA ULTIMATE TEAM */}
      <div className="p-6 rounded-[2.5rem] bg-zinc-900 border-4 border-[#CCFF00] w-80 shadow-[0_0_30px_rgba(204,255,0,0.2)] relative overflow-hidden">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-6xl font-black text-[#CCFF00] italic leading-none">
              {profile?.karma_score || 92}
            </h2>
            <p className="text-[10px] font-bold uppercase opacity-70 tracking-[0.2em]">
              {profile?.position || "JOGADOR"}
            </p>
          </div>
          <div className="w-24 h-24 bg-zinc-800 rounded-full border-2 border-zinc-700 overflow-hidden shadow-inner">
            <img 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.display_name || 'player'}`} 
              alt="Avatar" 
            />
          </div>
        </div>
        
        <div className="text-center border-t border-white/10 pt-6">
          <h3 className="text-3xl font-black uppercase italic tracking-tighter mb-2">
            {profile?.display_name || "Sem Nome"}
          </h3>
          <div className="flex items-center justify-center gap-1 text-[#CCFF00]">
            <MapPin size={14} />
            <span className="text-xs font-bold uppercase tracking-widest">
              {profile?.zone || "Portugal"}
            </span>
          </div>
        </div>
      </div>

      {/* MODAL DE EDIÇÃO */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 p-8 rounded-[2.5rem] w-full max-w-xs shadow-2xl">
            <h2 className="text-[#CCFF00] font-black uppercase italic mb-8 text-center text-xl">
              Editar Perfil
            </h2>
            <div className="space-y-4">
              <label className="text-[10px] text-zinc-500 font-black uppercase tracking-widest ml-1">
                Nome de Atleta
              </label>
              <input 
                id="name-field"
                defaultValue={profile?.display_name || ""}
                className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-[#CCFF00] font-bold"
              />
              
              <label className="text-[10px] text-zinc-500 font-black uppercase tracking-widest ml-1">
                Posição
              </label>
              <input 
                id="position-field"
                defaultValue={profile?.position || ""}
                className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-[#CCFF00] font-bold"
              />
              
              <button 
                onClick={() => {
                  const name = (document.getElementById('name-field') as HTMLInputElement).value;
                  const position = (document.getElementById('position-field') as HTMLInputElement).value;
                  updateMutation.mutate({ display_name: name, position });
                }}
                className="w-full bg-[#CCFF00] text-black font-black py-5 rounded-2xl flex items-center justify-center gap-2 mt-4 hover:brightness-110 active:scale-95 transition-all"
              >
                {updateMutation.isPending ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                {updateMutation.isPending ? "A GUARDAR..." : "CONFIRMAR"}
              </button>
              
              <button 
                onClick={() => setIsEditOpen(false)} 
                className="w-full text-zinc-500 font-bold py-2 text-sm uppercase"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}