-- Learners
CREATE TABLE IF NOT EXISTS learners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  github_id TEXT UNIQUE NOT NULL,
  profile JSONB NOT NULL,
  current_pathway JSONB,
  memory JSONB[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

-- NSQF Qualifications
CREATE TABLE IF NOT EXISTS nsqf_qualifications (
  id SERIAL PRIMARY KEY,
  sector TEXT NOT NULL,
  level INTEGER CHECK (level BETWEEN 2 AND 6),
  title TEXT,
  skills JSONB[],
  outcomes TEXT[]
);

-- Skill Demonstrations
CREATE TABLE IF NOT EXISTS skill_demos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learner_id UUID REFERENCES learners(id),
  skill_name TEXT,
  file_url TEXT,
  score INTEGER CHECK (score BETWEEN 0 AND 100),
  verified BOOLEAN DEFAULT false,
  feedback TEXT
);

-- Update skill_demos with new fields for Project System
ALTER TABLE skill_demos ADD COLUMN IF NOT EXISTS nsqf_level INTEGER;
ALTER TABLE skill_demos ADD COLUMN IF NOT EXISTS project_title TEXT;
ALTER TABLE skill_demos ADD COLUMN IF NOT EXISTS expected_outcomes JSONB;
ALTER TABLE skill_demos ADD COLUMN IF NOT EXISTS ai_feedback TEXT;

-- Opportunities
CREATE TABLE IF NOT EXISTS opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  source TEXT,  -- 'unstop', 'jsearch', 'internshala'
  fit_score INTEGER CHECK (fit_score BETWEEN 0 AND 100),
  url TEXT,
  expires DATE,
  keywords JSONB
);

-- ATS Resumes
CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learner_id UUID REFERENCES learners(id),
  target_job TEXT,
  ats_score INTEGER CHECK (ats_score BETWEEN 0 AND 100),
  keywords JSONB,
  pdf_url TEXT,
  json_resume JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
