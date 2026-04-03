import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Swords, Calendar, Trophy, Check, X } from "lucide-react";
import { format } from "date-fns";
import type { ChallengeWithTeams } from "@/services/teamService";
import { acceptChallenge, rejectChallenge, recordMatchResult } from "@/services/teamService";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ChallengeCardProps {
  challenge: ChallengeWithTeams;
  onUpdate?: () => void;
}

export const ChallengeCard = ({ challenge, onUpdate }: ChallengeCardProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const handleAccept = async () => {
    setIsLoading(true);
    const result = await acceptChallenge(challenge.id);
    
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

  const handleReject = async () => {
    setIsLoading(true);
    const result = await rejectChallenge(challenge.id);
    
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

  const handleRecordWinner = async (winnerTeamId: string) => {
    setIsLoading(true);
    const result = await recordMatchResult(challenge.id, winnerTeamId);
    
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

  const getStatusBadge = () => {
    switch (challenge.status) {
      case "pending":
        return (
          <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-400">
            Pending
          </Badge>
        );
      case "accepted":
        return (
          <Badge variant="outline" className="border-green-500/30 bg-green-500/10 text-green-400">
            Accepted
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="border-red-500/30 bg-red-500/10 text-red-400">
            Rejected
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="outline" className="border-purple-500/30 bg-purple-500/10 text-purple-400">
            <Trophy className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      default:
        return null;
    }
  };

  const isChallengedTeamCaptain =
    user &&
    challenge.challenged_team &&
    challenge.challenged_team.captain_id === user.id;

  const isChallengerTeamCaptain =
    user &&
    challenge.challenger_team &&
    challenge.challenger_team.captain_id === user.id;

  const canRecordResult =
    challenge.status === "accepted" &&
    (isChallengedTeamCaptain || isChallengerTeamCaptain);

  return (
    <Card className="p-4 bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Swords className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold">Team Challenge</h3>
          </div>
          {getStatusBadge()}
        </div>

        <div className="flex items-center justify-center gap-3 py-2">
          <div className="text-center">
            <p className="font-semibold text-lg">{challenge.challenger_team?.name}</p>
            <p className="text-xs text-zinc-500">Challenger</p>
          </div>
          <div className="text-orange-500 font-bold text-xl">VS</div>
          <div className="text-center">
            <p className="font-semibold text-lg">{challenge.challenged_team?.name}</p>
            <p className="text-xs text-zinc-500">Challenged</p>
          </div>
        </div>

        {challenge.match_date && (
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <Calendar className="w-4 h-4" />
            <span>{format(new Date(challenge.match_date), "PPP 'at' p")}</span>
          </div>
        )}

        {challenge.status === "completed" && challenge.winner_team && (
          <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-lg p-3">
            <div className="flex items-center gap-2 justify-center">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-semibold text-yellow-500">
                Winner: {challenge.winner_team.name}
              </span>
            </div>
          </div>
        )}

        {challenge.status === "pending" && isChallengedTeamCaptain && (
          <div className="flex gap-2">
            <Button
              onClick={handleAccept}
              disabled={isLoading}
              className="flex-1 bg-green-600 hover:bg-green-700"
              size="sm"
            >
              <Check className="w-4 h-4 mr-2" />
              Accept
            </Button>
            <Button
              onClick={handleReject}
              disabled={isLoading}
              variant="destructive"
              className="flex-1"
              size="sm"
            >
              <X className="w-4 h-4 mr-2" />
              Reject
            </Button>
          </div>
        )}

        {canRecordResult && (
          <div className="space-y-2">
            <p className="text-sm text-zinc-400 text-center">Record Match Result</p>
            <div className="flex gap-2">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex-1 border-green-500/30 hover:bg-green-500/10"
                    size="sm"
                  >
                    {challenge.challenger_team?.name} Won
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Match Result</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure {challenge.challenger_team?.name} won this match?
                      This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleRecordWinner(challenge.challenger_team_id)}
                    >
                      Confirm
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex-1 border-green-500/30 hover:bg-green-500/10"
                    size="sm"
                  >
                    {challenge.challenged_team?.name} Won
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Match Result</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure {challenge.challenged_team?.name} won this match?
                      This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleRecordWinner(challenge.challenged_team_id)}
                    >
                      Confirm
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};