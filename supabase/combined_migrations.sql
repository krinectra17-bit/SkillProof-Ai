-- =====================================================================
-- SkillProof AI: Complete Database Setup Script
-- Tables, Triggers, Row Level Security, and Seed Data
-- Run this in your Supabase Dashboard: SQL Editor -> New Query -> Run
-- =====================================================================

-- =====================================================================
-- SECTION 1: EXTENSIONS & TABLES
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL DEFAULT '',
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- 2. SKILLS TABLE
CREATE TABLE IF NOT EXISTS public.skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    badge TEXT NOT NULL DEFAULT 'Active Track',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_skills_slug ON public.skills(slug);
CREATE INDEX IF NOT EXISTS idx_skills_is_active ON public.skills(is_active);

-- 3. CHALLENGES TABLE
CREATE TABLE IF NOT EXISTS public.challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    instructions TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    estimated_minutes INTEGER NOT NULL CHECK (estimated_minutes > 0),
    required_deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
    rubric JSONB NOT NULL DEFAULT '{}'::jsonb,
    maximum_score INTEGER NOT NULL DEFAULT 100 CHECK (maximum_score > 0),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_challenges_skill_id ON public.challenges(skill_id);
CREATE INDEX IF NOT EXISTS idx_challenges_slug ON public.challenges(slug);
CREATE INDEX IF NOT EXISTS idx_challenges_is_active ON public.challenges(is_active);

-- 4. SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
    content TEXT NOT NULL CHECK (length(trim(content)) >= 20),
    status TEXT NOT NULL DEFAULT 'pending_evaluation' CHECK (status IN ('pending_evaluation', 'evaluating', 'evaluated', 'evaluation_failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_submissions_user_id ON public.submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_challenge_id ON public.submissions(challenge_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON public.submissions(created_at DESC);

-- 5. ASSESSMENT RESULTS TABLE
CREATE TABLE IF NOT EXISTS public.assessment_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL UNIQUE REFERENCES public.submissions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    overall_score NUMERIC(5,2) NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
    criteria_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
    strengths TEXT[] NOT NULL DEFAULT '{}',
    weaknesses TEXT[] NOT NULL DEFAULT '{}',
    improvement_suggestions TEXT[] NOT NULL DEFAULT '{}',
    next_practice_tasks TEXT[] NOT NULL DEFAULT '{}',
    evaluation_summary TEXT NOT NULL,
    model_identifier TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_assessment_results_user_id ON public.assessment_results(user_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results_submission_id ON public.assessment_results(submission_id);

-- 6. PORTFOLIO PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.portfolio_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES public.skills(id) ON DELETE SET NULL,
    challenge_id UUID REFERENCES public.challenges(id) ON DELETE SET NULL,
    submission_id UUID REFERENCES public.submissions(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    project_url TEXT,
    visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('public', 'private')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_projects_user_id ON public.portfolio_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_visibility ON public.portfolio_projects(visibility);

-- 7. TIMESTAMPS TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_challenges_updated_at ON public.challenges;
CREATE TRIGGER set_challenges_updated_at
    BEFORE UPDATE ON public.challenges
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_submissions_updated_at ON public.submissions;
CREATE TRIGGER set_submissions_updated_at
    BEFORE UPDATE ON public.submissions
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_portfolio_projects_updated_at ON public.portfolio_projects;
CREATE TRIGGER set_portfolio_projects_updated_at
    BEFORE UPDATE ON public.portfolio_projects
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 8. AUTH TRIGGER FUNCTION (NEW USER PROFILE PROVISIONING)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, display_name, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
        'student'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- =====================================================================
-- SECTION 2: ROW LEVEL SECURITY POLICIES
-- =====================================================================

-- PROFILES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT TO authenticated
    USING (id = auth.uid());

DROP POLICY IF EXISTS "Public can view profile of public portfolio authors" ON public.profiles;
CREATE POLICY "Public can view profile of public portfolio authors"
    ON public.profiles FOR SELECT TO anon, authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.portfolio_projects
            WHERE portfolio_projects.user_id = profiles.id
            AND portfolio_projects.visibility = 'public'
        )
    );

DROP POLICY IF EXISTS "Users can update own profile fields" ON public.profiles;
CREATE POLICY "Users can update own profile fields"
    ON public.profiles FOR UPDATE TO authenticated
    USING (id = auth.uid())
    WITH CHECK (
        id = auth.uid()
        AND (role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()))
    );

CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.role <> OLD.role THEN
        IF NOT EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        ) AND auth.uid() IS NOT NULL THEN
            RAISE EXCEPTION 'Unauthorized: Users cannot modify their own system role.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS check_profile_role_modification ON public.profiles;
CREATE TRIGGER check_profile_role_modification
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- SKILLS
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active skills" ON public.skills;
CREATE POLICY "Anyone can read active skills"
    ON public.skills FOR SELECT TO anon, authenticated
    USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage skills" ON public.skills;
CREATE POLICY "Admins can manage skills"
    ON public.skills FOR ALL TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    )
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );

-- CHALLENGES
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active challenges" ON public.challenges;
CREATE POLICY "Anyone can read active challenges"
    ON public.challenges FOR SELECT TO anon, authenticated
    USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage challenges" ON public.challenges;
CREATE POLICY "Admins can manage challenges"
    ON public.challenges FOR ALL TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    )
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );

-- SUBMISSIONS
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own submissions" ON public.submissions;
CREATE POLICY "Users can read own submissions"
    ON public.submissions FOR SELECT TO authenticated
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can insert own submissions" ON public.submissions;
CREATE POLICY "Users can insert own submissions"
    ON public.submissions FOR INSERT TO authenticated
    WITH CHECK (
        user_id = auth.uid()
        AND status = 'pending_evaluation'
    );

DROP POLICY IF EXISTS "Admins and service role can update submissions" ON public.submissions;
CREATE POLICY "Admins and service role can update submissions"
    ON public.submissions FOR UPDATE TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );

-- ASSESSMENT RESULTS
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own assessment results" ON public.assessment_results;
CREATE POLICY "Users can read own assessment results"
    ON public.assessment_results FOR SELECT TO authenticated
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins can manage assessment results" ON public.assessment_results;
CREATE POLICY "Admins can manage assessment results"
    ON public.assessment_results FOR ALL TO authenticated
    USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );

-- PORTFOLIO PROJECTS
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own or public portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Users view own or public portfolio projects"
    ON public.portfolio_projects FOR SELECT TO anon, authenticated
    USING (user_id = auth.uid() OR visibility = 'public');

DROP POLICY IF EXISTS "Users can insert own portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Users can insert own portfolio projects"
    ON public.portfolio_projects FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Users can update own portfolio projects"
    ON public.portfolio_projects FOR UPDATE TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can delete own portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Users can delete own portfolio projects"
    ON public.portfolio_projects FOR DELETE TO authenticated
    USING (user_id = auth.uid());


-- =====================================================================
-- SECTION 3: REPEATABLE SEED DATA
-- =====================================================================

INSERT INTO public.skills (name, slug, description, badge, is_active)
VALUES
    ('Digital Marketing', 'digital-marketing', 'Solve realistic performance marketing, audience targeting, ad copywriting, and budget allocation challenges.', 'Active Track', true),
    ('Excel & Data Analysis', 'excel-analytics', 'Work with real-world business datasets to build analytical models, executive summaries, and KPI reporting dashboards.', 'Coming Soon', false),
    ('Web Development', 'web-development', 'Demonstrate frontend architectural decisions, responsive user interfaces, state management, and API data handling.', 'Coming Soon', false),
    ('Graphic Design', 'graphic-design', 'Apply brand identity guidelines, visual hierarchy, typography systems, and high-impact digital marketing assets.', 'Coming Soon', false)
ON CONFLICT (slug) DO UPDATE
SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    badge = EXCLUDED.badge,
    is_active = EXCLUDED.is_active;

DO $$
DECLARE
    dm_skill_id UUID;
BEGIN
    SELECT id INTO dm_skill_id FROM public.skills WHERE slug = 'digital-marketing';

    -- Challenge 1
    INSERT INTO public.challenges (
        skill_id, title, slug, description, instructions, difficulty, estimated_minutes,
        required_deliverables, rubric, maximum_score, is_active
    )
    VALUES (
        dm_skill_id,
        'B2B SaaS Lead Generation Campaign Plan',
        'b2b-saas-lead-generation',
        'A B2B SaaS startup with an $8,000 monthly ad budget needs to generate qualified demo requests for its team collaboration software.',
        'Develop a cohesive performance campaign strategy. Define target audience criteria (industry, seniority, company size), select appropriate ad channels (e.g. LinkedIn Ads vs Google Search), craft two compelling ad copy variations, and detail projected acquisition metrics (CPA, conversion rate).',
        'Intermediate',
        45,
        '["Audience persona definition and ICP exclusions", "Channel allocation breakdown (budget split and rationale)", "Primary value proposition and two ad copy variants", "Projected CPA and key conversion funnel metrics"]'::jsonb,
        '{"criteria": [{"name": "Audience Targeting & ICP Precision", "max_points": 25, "description": "Clarity of company size, job titles, and logical negative exclusions."}, {"name": "Channel Strategy & Budget Realism", "max_points": 25, "description": "Sound distribution of the $8,000 budget."}, {"name": "Messaging & Ad Copy Quality", "max_points": 25, "description": "Compelling hooks, clear problem/solution positioning."}, {"name": "Funnel Measurement & CPA Metrics", "max_points": 25, "description": "Realistic CPA expectations and tracking recommendations."}]}'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title, description = EXCLUDED.description, instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty, estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables, rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score, is_active = EXCLUDED.is_active;

    -- Challenge 2
    INSERT INTO public.challenges (
        skill_id, title, slug, description, instructions, difficulty, estimated_minutes,
        required_deliverables, rubric, maximum_score, is_active
    )
    VALUES (
        dm_skill_id,
        'E-commerce Summer Sale High-CTR Ad Copywriting',
        'ecommerce-summer-sale-copywriting',
        'An eco-friendly apparel brand is launching a 5-day flash sale. Write high-converting Meta and Instagram ad copy targeting warm remarketing and cold lookalike audiences.',
        'Compose persuasive advertising copy tailored to Meta feed and short-form video placements. Emphasize urgency without sounding spammy, maintain the sustainable brand identity, and outline a clear A/B testing hypothesis.',
        'Beginner',
        30,
        '["Hook, body copy, and CTA for Meta Feed carousel ad", "Copy variant for Instagram Story / Reel short format", "A/B testing hypothesis defining the primary variable tested"]'::jsonb,
        '{"criteria": [{"name": "Persuasive Copywriting & Urgency", "max_points": 35, "description": "Compelling hook, clear discount offer."}, {"name": "Brand Voice Alignment", "max_points": 25, "description": "Consistency with eco-conscious, sustainable positioning."}, {"name": "Format Optimization", "max_points": 20, "description": "Appropriate character length for Feed vs Story/Reel format."}, {"name": "A/B Testing Hypothesis", "max_points": 20, "description": "Logical hypothesis with an isolated test variable."}]}'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title, description = EXCLUDED.description, instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty, estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables, rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score, is_active = EXCLUDED.is_active;

    -- Challenge 3
    INSERT INTO public.challenges (
        skill_id, title, slug, description, instructions, difficulty, estimated_minutes,
        required_deliverables, rubric, maximum_score, is_active
    )
    VALUES (
        dm_skill_id,
        'Quarterly Paid Search Budget & ROAS Allocation',
        'paid-search-budget-roas',
        'Allocate a $30,000 quarterly budget across Google Search (Brand, Non-Brand Intent, Competitor) and Performance Max based on seasonal demand.',
        'Formulate a strategic budget distribution table. Establish target ROAS and target CPA goals for each campaign layer. Outline automated bidding strategies and a contingency plan for handling budget reallocation if non-brand campaigns underperform.',
        'Advanced',
        60,
        '["Budget allocation table with dollar figures and rationale for each campaign type", "Target ROAS and target CPA benchmarks by tier", "Contingency plan for keyword underperformance or escalating CPCs"]'::jsonb,
        '{"criteria": [{"name": "Financial & Mathematical Rigor", "max_points": 30, "description": "Accurate summation to $30,000 and balanced distribution."}, {"name": "Search Intent Hierarchy", "max_points": 30, "description": "Clear distinction between defensive brand bidding and discovery."}, {"name": "Bidding Strategy Selection", "max_points": 20, "description": "Appropriate selection of Smart Bidding options."}, {"name": "Contingency & Risk Management", "max_points": 20, "description": "Actionable reallocation triggers and governance."}]}'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title, description = EXCLUDED.description, instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty, estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables, rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score, is_active = EXCLUDED.is_active;

    -- Challenge 4
    INSERT INTO public.challenges (
        skill_id, title, slug, description, instructions, difficulty, estimated_minutes,
        required_deliverables, rubric, maximum_score, is_active
    )
    VALUES (
        dm_skill_id,
        'Landing Page Conversion Rate Optimization (CRO) Audit',
        'landing-page-cro-audit',
        'Analyze a direct-to-consumer skincare landing page currently converting at 1.4% to identify friction points and propose prioritized UX and copy improvements.',
        'Review the customer journey from ad click to checkout. Identify 3 primary friction barriers causing bounce or abandonment. Provide specific revisions for above-the-fold value proposition, proof elements, and form friction. Prioritize recommendations using the ICE framework.',
        'Intermediate',
        40,
        '["Identification of 3 major conversion friction points", "Proposed headline, social proof, and form simplification changes", "Prioritized testing roadmap using the ICE framework (Impact, Confidence, Ease)"]'::jsonb,
        '{"criteria": [{"name": "Friction Diagnosis", "max_points": 30, "description": "Sharp diagnostic reasoning identifying cognitive load."}, {"name": "Copy & Layout Solutions", "max_points": 30, "description": "Concrete, actionable copy revisions and layout reorganizations."}, {"name": "ICE Prioritization Framework", "max_points": 25, "description": "Structured scoring of proposed tests."}, {"name": "Measurement & KPI Definition", "max_points": 15, "description": "Clear definition of primary and secondary metrics."}]}'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title, description = EXCLUDED.description, instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty, estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables, rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score, is_active = EXCLUDED.is_active;

    -- Challenge 5
    INSERT INTO public.challenges (
        skill_id, title, slug, description, instructions, difficulty, estimated_minutes,
        required_deliverables, rubric, maximum_score, is_active
    )
    VALUES (
        dm_skill_id,
        'Omnichannel Product Launch Strategy',
        'omnichannel-product-launch',
        'Design a 30-day go-to-market marketing campaign for an organic energy drink brand launching in retail and online DTC channels.',
        'Build a comprehensive rollout calendar spanning pre-launch teasers, launch day amplification, and 30-day retention. Detail creator/influencer partnership guidelines, email nurture flows, and a blended attribution model to measure omnichannel lift.',
        'Advanced',
        75,
        '["Pre-launch, launch day, and post-launch timeline with deliverables", "Influencer partnership criteria and organic content pillar strategy", "Integrated attribution and blended ROAS measurement framework"]'::jsonb,
        '{"criteria": [{"name": "Strategic Timeline Architecture", "max_points": 30, "description": "Logical sequencing from awareness to repeat purchase retention."}, {"name": "Creator & Partner Strategy", "max_points": 25, "description": "Clear guidelines for influencer selection and briefs."}, {"name": "Omnichannel Measurement & Attribution", "max_points": 25, "description": "Cohesive measurement linking online spend with retail and DTC."}, {"name": "Retention & Lifecycle Marketing", "max_points": 20, "description": "Email/SMS flows designed to maximize 60-day LTV."}]}'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title, description = EXCLUDED.description, instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty, estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables, rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score, is_active = EXCLUDED.is_active;

END $$;
