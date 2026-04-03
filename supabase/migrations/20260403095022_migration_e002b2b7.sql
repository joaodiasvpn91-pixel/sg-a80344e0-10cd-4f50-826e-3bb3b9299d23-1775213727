-- Drop old tables and recreate with proper structure for team management
DROP TABLE IF EXISTS challenges CASCADE;
DROP TABLE IF EXISTS teams CASCADE;

-- Create standalone teams table
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  captain_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  member_ids UUID[] DEFAULT '{}',
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create challenges table for team-vs-team matches
CREATE TABLE challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  challenged_team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  match_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'completed')),
  winner_team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;

-- Teams RLS Policies
CREATE POLICY "public_read_teams" ON teams FOR SELECT USING (true);
CREATE POLICY "auth_insert_teams" ON teams FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "captain_update_teams" ON teams FOR UPDATE USING (auth.uid() = captain_id);
CREATE POLICY "captain_delete_teams" ON teams FOR DELETE USING (auth.uid() = captain_id);

-- Challenges RLS Policies
CREATE POLICY "public_read_challenges" ON challenges FOR SELECT USING (true);
CREATE POLICY "auth_insert_challenges" ON challenges FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "team_captains_update_challenges" ON challenges FOR UPDATE USING (
  auth.uid() IN (
    SELECT captain_id FROM teams WHERE id IN (challenger_team_id, challenged_team_id)
  )
);

-- Indexes for performance
CREATE INDEX idx_teams_captain_id ON teams(captain_id);
CREATE INDEX idx_challenges_status ON challenges(status);
CREATE INDEX idx_challenges_teams ON challenges(challenger_team_id, challenged_team_id);