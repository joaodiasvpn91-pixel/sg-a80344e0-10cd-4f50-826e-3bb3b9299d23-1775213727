import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TeamCard } from "@/components/TeamCard";
import { ChallengeCard } from "@/components/ChallengeCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getTeams,
  getChallenges,
  createTeam,
  subscribeToNewChallenges,
  type TeamWithMembers,
  type ChallengeWithTeams,
} from "@/services/teamService";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const Groups = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState<TeamWithMembers[]>([]);
  const [challenges, setChallenges] = useState<ChallengeWithTeams[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamDescription, setNewTeamDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [teamsData, challengesData] = await Promise.all([
        getTeams(),
        getChallenges(),
      ]);
      setTeams(teamsData);
      setChallenges(challengesData);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Subscribe to new challenges if user is logged in
    if (user) {
      const unsubscribe = subscribeToNewChallenges(user.id, (challenge) => {
        toast({
          title: "⚔️ New Challenge Received!",
          description: `${challenge.challenger_team?.name} has challenged your team!`,
          variant: "default",
        });
        // Reload challenges to show the new one
        loadData();
      });

      return () => {
        unsubscribe();
      };
    }
  }, [user]);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) {
      toast({
        title: "Error",
        description: "Team name is required",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    const result = await createTeam(newTeamName, newTeamDescription);

    toast({
      title: result.success ? "Success" : "Error",
      description: result.message,
      variant: result.success ? "default" : "destructive",
    });

    if (result.success) {
      setNewTeamName("");
      setNewTeamDescription("");
      setIsCreateDialogOpen(false);
      loadData();
    }
    setIsCreating(false);
  };

  return (
    <div className="pb-20">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-white">Teams & Challenges</h1>
          {user && (
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Team
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Team</DialogTitle>
                  <DialogDescription>
                    Start your own team and invite players to join
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateTeam} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Team Name
                    </label>
                    <Input
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="Enter team name"
                      className="bg-zinc-900 border-zinc-800"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Description (Optional)
                    </label>
                    <Textarea
                      value={newTeamDescription}
                      onChange={(e) => setNewTeamDescription(e.target.value)}
                      placeholder="Tell others about your team"
                      className="bg-zinc-900 border-zinc-800 min-h-[100px]"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isCreating}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    {isCreating ? "Creating..." : "Create Team"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <Tabs defaultValue="teams" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-zinc-900 mb-4">
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
        </TabsList>

        <TabsContent value="teams" className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8 text-zinc-400">Loading teams...</div>
          ) : teams.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-zinc-400 mb-4">No teams yet</p>
              {user && (
                <Button
                  onClick={() => setIsCreateDialogOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Create First Team
                </Button>
              )}
            </div>
          ) : (
            teams.map((team) => (
              <TeamCard key={team.id} team={team} onUpdate={loadData} />
            ))
          )}
        </TabsContent>

        <TabsContent value="challenges" className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8 text-zinc-400">
              Loading challenges...
            </div>
          ) : challenges.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-zinc-400">No active challenges</p>
            </div>
          ) : (
            challenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                onUpdate={loadData}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Groups;
