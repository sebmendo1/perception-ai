-- Perception AI Database Schema
-- Execute this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Projects table: Core entity for each developer's project
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  perception_api_key UUID UNIQUE NOT NULL DEFAULT uuid_generate_v4(),
  anonymous_token TEXT UNIQUE,
  is_claimed BOOLEAN DEFAULT false,
  save_email TEXT,
  draft_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Provider Keys: Store API keys for different LLM providers
CREATE TABLE IF NOT EXISTS provider_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  provider_name TEXT NOT NULL, -- 'openai', 'anthropic', etc.
  api_key TEXT NOT NULL, -- Plain text for now, encryption deferred
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, provider_name)
);

-- Configurations: System prompts and guardrail settings
CREATE TABLE IF NOT EXISTS configurations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  system_prompt TEXT DEFAULT 'You are a helpful AI assistant.',
  guardrails JSONB DEFAULT '{"block_injections": true, "block_competitors": false, "redact_pii": false}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Telemetry Logs: Request logs for analytics and monitoring
CREATE TABLE IF NOT EXISTS telemetry_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  session_id TEXT,
  latency_ms INTEGER,
  total_tokens INTEGER,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  cost_usd DECIMAL(10, 6),
  status TEXT NOT NULL, -- 'success', 'blocked', 'error'
  flag_reason TEXT, -- Reason for blocking if status is 'blocked'
  model TEXT, -- Which model was used
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Generation Usage: Track API usage for abuse prevention
CREATE TABLE IF NOT EXISTS generation_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  identifier TEXT NOT NULL,
  generation_type TEXT NOT NULL,
  cost_estimate DECIMAL(10, 4),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_api_key ON projects(perception_api_key);
CREATE INDEX IF NOT EXISTS idx_projects_anonymous_token ON projects(anonymous_token) WHERE anonymous_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_projects_unclaimed ON projects(is_claimed, draft_expires_at) WHERE is_claimed = false;
CREATE INDEX IF NOT EXISTS idx_provider_keys_project_id ON provider_keys(project_id);
CREATE INDEX IF NOT EXISTS idx_configurations_project_id ON configurations(project_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_logs_project_id ON telemetry_logs(project_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_logs_timestamp ON telemetry_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_generation_usage_identifier ON generation_usage(identifier, created_at);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry_logs ENABLE ROW LEVEL SECURITY;

-- Projects: Users can only see their own projects
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id OR (anonymous_token IS NOT NULL AND user_id IS NULL));

CREATE POLICY "Users can insert their own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id OR (anonymous_token IS NOT NULL AND user_id IS NULL));

CREATE POLICY "Users can update their own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);

-- Provider Keys: Users can manage keys for their own projects
CREATE POLICY "Users can view their own provider keys"
  ON provider_keys FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = provider_keys.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own provider keys"
  ON provider_keys FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = provider_keys.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own provider keys"
  ON provider_keys FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = provider_keys.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own provider keys"
  ON provider_keys FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = provider_keys.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Configurations: Users can manage configs for their own projects
CREATE POLICY "Users can view their own configurations"
  ON configurations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = configurations.project_id
      AND (projects.user_id = auth.uid() OR projects.anonymous_token IS NOT NULL)
    )
  );

CREATE POLICY "Users can insert their own configurations"
  ON configurations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = configurations.project_id
      AND (projects.user_id = auth.uid() OR projects.anonymous_token IS NOT NULL)
    )
  );

CREATE POLICY "Users can update their own configurations"
  ON configurations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = configurations.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own configurations"
  ON configurations FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = configurations.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Telemetry Logs: Users can view logs for their own projects
CREATE POLICY "Users can view their own telemetry logs"
  ON telemetry_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = telemetry_logs.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own telemetry logs"
  ON telemetry_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = telemetry_logs.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Service role bypass: Allow API gateway to access all tables
-- (Service role automatically bypasses RLS)

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_provider_keys_updated_at
  BEFORE UPDATE ON provider_keys
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_configurations_updated_at
  BEFORE UPDATE ON configurations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert a default configuration when a project is created
CREATE OR REPLACE FUNCTION create_default_configuration()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO configurations (project_id, system_prompt, guardrails)
  VALUES (
    NEW.id,
    'You are a helpful AI assistant.',
    '{"block_injections": true, "block_competitors": false, "redact_pii": false}'::jsonb
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_project_configuration
  AFTER INSERT ON projects
  FOR EACH ROW
  EXECUTE FUNCTION create_default_configuration();

-- Cleanup function for expired draft projects
CREATE OR REPLACE FUNCTION cleanup_expired_drafts()
RETURNS void AS $$
BEGIN
  DELETE FROM projects
  WHERE is_claimed = false
    AND draft_expires_at IS NOT NULL
    AND draft_expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Perception AI schema created successfully!';
END $$;
