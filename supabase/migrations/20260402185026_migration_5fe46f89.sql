-- Create games table
CREATE TABLE IF NOT EXISTS games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sport_type TEXT NOT NULL DEFAULT 'football',
  location TEXT NOT NULL,
  date_time TIMESTAMP WITH TIME ZONE NOT NULL,
  max_players INTEGER NOT NULL DEFAULT 10,
  current_players UUID[] DEFAULT '{}',
  price_per_person DECIMAL(10,2) DEFAULT 0,
  whatsapp_link TEXT,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'full', 'cancelled', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create player_stats table
CREATE TABLE IF NOT EXISTS player_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  karma_score INTEGER DEFAULT 100,
  football_goals INTEGER DEFAULT 0,
  football_mvp INTEGER DEFAULT 0,
  games_played INTEGER DEFAULT 0,
  games_created INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create waiting_lists table
CREATE TABLE IF NOT EXISTS waiting_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(game_id, user_id)
);

-- Create teams table
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  players UUID[] DEFAULT '{}',
  color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create challenges table
CREATE TABLE IF NOT EXISTS challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  challenged_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  game_id UUID REFERENCES games(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'completed')),
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create game_messages table
CREATE TABLE IF NOT EXISTS game_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE waiting_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for games (T2: Public read, authenticated write)
CREATE POLICY "public_read_games" ON games FOR SELECT USING (true);
CREATE POLICY "auth_insert_games" ON games FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "auth_update_games" ON games FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "auth_delete_games" ON games FOR DELETE USING (auth.uid() = creator_id);

-- RLS Policies for player_stats (T1: Private user data)
CREATE POLICY "select_own_stats" ON player_stats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert_own_stats" ON player_stats FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_stats" ON player_stats FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for waiting_lists (T2: Public read, authenticated write)
CREATE POLICY "public_read_waiting" ON waiting_lists FOR SELECT USING (true);
CREATE POLICY "auth_insert_waiting" ON waiting_lists FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "auth_delete_waiting" ON waiting_lists FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for teams (T2: Public read, authenticated write)
CREATE POLICY "public_read_teams" ON teams FOR SELECT USING (true);
CREATE POLICY "auth_insert_teams" ON teams FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "auth_update_teams" ON teams FOR UPDATE USING (auth.uid() IS NOT NULL);

-- RLS Policies for challenges (T2: Public read, authenticated write)
CREATE POLICY "public_read_challenges" ON challenges FOR SELECT USING (true);
CREATE POLICY "auth_insert_challenges" ON challenges FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "auth_update_challenges" ON challenges FOR UPDATE USING (auth.uid() IS NOT NULL);

-- RLS Policies for game_messages (T2: Public read, authenticated write)
CREATE POLICY "public_read_messages" ON game_messages FOR SELECT USING (true);
CREATE POLICY "auth_insert_messages" ON game_messages FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "auth_delete_messages" ON game_messages FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_games_date_time ON games(date_time);
CREATE INDEX idx_games_status ON games(status);
CREATE INDEX idx_waiting_lists_game_id ON waiting_lists(game_id);
CREATE INDEX idx_game_messages_game_id ON game_messages(game_id);