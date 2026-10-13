-- SkillProof AI: Row Level Security (RLS) Policies
-- Migration: 20261013000002_row_level_security.sql

-- ====================================================
-- 1. PROFILES RLS
-- ====================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (id = auth.uid());

-- Allow public viewing of display names for published portfolio creators
CREATE POLICY "Public can view profile of public portfolio authors"
    ON public.profiles
    FOR SELECT
    TO anon, authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.portfolio_projects
            WHERE portfolio_projects.user_id = profiles.id
            AND portfolio_projects.visibility = 'public'
        )
    );

-- Users can update only their own profile display_name and avatar_url
-- Disallow ordinary users from elevating their own role to 'admin'
CREATE POLICY "Users can update own profile fields"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (
        id = auth.uid()
        AND (
            -- Role must remain unchanged unless user is already admin
            role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
        )
    );

-- Prevent unauthorized role changes with a protective trigger
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.role <> OLD.role THEN
        -- Only existing admins or service role can modify roles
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


-- ====================================================
-- 2. SKILLS RLS
-- ====================================================
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

-- Anyone (including unauthenticated visitors) can read active skills
CREATE POLICY "Anyone can read active skills"
    ON public.skills
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Only verified admins can insert/update/delete skills
CREATE POLICY "Admins can manage skills"
    ON public.skills
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );


-- ====================================================
-- 3. CHALLENGES RLS
-- ====================================================
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;

-- Anyone can read active challenges
CREATE POLICY "Anyone can read active challenges"
    ON public.challenges
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Only verified admins can create or modify challenges
CREATE POLICY "Admins can manage challenges"
    ON public.challenges
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );


-- ====================================================
-- 4. SUBMISSIONS RLS
-- ====================================================
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read only their own submissions
CREATE POLICY "Users can read own submissions"
    ON public.submissions
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- Authenticated users can create their own submissions
CREATE POLICY "Users can insert own submissions"
    ON public.submissions
    FOR INSERT
    TO authenticated
    WITH CHECK (
        user_id = auth.uid()
        AND status = 'pending_evaluation'
    );

-- Ordinary users cannot tamper with submissions once created
-- Updates are reserved for server-side evaluation workers
CREATE POLICY "Admins and service role can update submissions"
    ON public.submissions
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );


-- ====================================================
-- 5. ASSESSMENT RESULTS RLS
-- ====================================================
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read only their own assessment results
CREATE POLICY "Users can read own assessment results"
    ON public.assessment_results
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- Assessment results cannot be created or modified directly by ordinary users
-- Only admins or Edge Function running with service permissions can insert/modify
CREATE POLICY "Admins can manage assessment results"
    ON public.assessment_results
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );


-- ====================================================
-- 6. PORTFOLIO PROJECTS RLS
-- ====================================================
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;

-- Authenticated users can view their own projects; Public can view projects marked 'public'
CREATE POLICY "Users view own or public portfolio projects"
    ON public.portfolio_projects
    FOR SELECT
    TO anon, authenticated
    USING (
        user_id = auth.uid()
        OR visibility = 'public'
    );

-- Authenticated users can insert their own portfolio projects
CREATE POLICY "Users can insert own portfolio projects"
    ON public.portfolio_projects
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());

-- Authenticated users can update only their own portfolio projects
CREATE POLICY "Users can update own portfolio projects"
    ON public.portfolio_projects
    FOR UPDATE
    TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Authenticated users can delete only their own portfolio projects
CREATE POLICY "Users can delete own portfolio projects"
    ON public.portfolio_projects
    FOR DELETE
    TO authenticated
    USING (user_id = auth.uid());
