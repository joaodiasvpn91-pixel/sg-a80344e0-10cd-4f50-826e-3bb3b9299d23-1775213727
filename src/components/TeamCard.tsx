import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, UserPlus, UserMinus } from "lucide-react";
import type { TeamWithMembers } from "@/services/teamService";
import { joinTeam, leaveTeam } from "@/services/teamService";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";

interface TeamCardProps {
  team: TeamWithMembers;
  onUpdate?: () => void;
}

export const TeamCard = ({ team, onUpdate }: TeamCardProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleJoin = async () => {
    setIsLoading(true);
    const result = await joinTeam(team.id);
    
    toast({
      title: result.success ? "Success" : "Error",
      description: result.message,
      variant: result.success ? "default" : "destructive",
    });

    if (result.success && onUpdate) {
      onUpdate();
    }
    setIsLoading(false);
  };

  const handleLeave = async () => {
    setIsLoading(true);
    const result = await leaveTeam(team.id);
    
    toast({
      title: result.success ? "Success" : "Error",
      description: result.message,
      variant: result.success ? "default" : "destructive",
    });

    if (result.success && onUpdate) {
      onUpdate();
    }
    setIsLoading(false);
  };

  return (
    <Card className="p-4 bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-lg">{team.name}</h3>
              <Badge variant="outline" className="border-blue-500/30 bg-blue-500/10 text-blue-400">
                <Shield className="w-3 h-3 mr-1" />
                Team
              </Badge>
            </div>
            {team.description && (
              <p className="text-sm text-zinc-400 mt-1">{team.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-zinc-400">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{team.member_count || 0} members</span>
          </div>
        </div>

        <div className="flex gap-2">
          {team.is_member ? (
            <Button
              onClick={handleLeave}
              disabled={isLoading}
              variant="destructive"
              className="flex-1"
              size="sm"
            >
              <UserMinus className="w-4 h-4 mr-2" />
              Leave Team
            </Button>
          ) : (
            <Button
              onClick={handleJoin}
              disabled={isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              size="sm"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Join Team
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};