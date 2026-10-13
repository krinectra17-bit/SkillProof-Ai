-- SkillProof AI: Seed Data Migration
-- Migration: 20261013000003_seed_data.sql

-- 1. SEED SKILL CATEGORIES
INSERT INTO public.skills (name, slug, description, badge, is_active)
VALUES
    (
        'Digital Marketing',
        'digital-marketing',
        'Solve realistic performance marketing, audience targeting, ad copywriting, and budget allocation challenges.',
        'Active Track',
        true
    ),
    (
        'Excel & Data Analysis',
        'excel-analytics',
        'Work with real-world business datasets to build analytical models, executive summaries, and KPI reporting dashboards.',
        'Coming Soon',
        false
    ),
    (
        'Web Development',
        'web-development',
        'Demonstrate frontend architectural decisions, responsive user interfaces, state management, and API data handling.',
        'Coming Soon',
        false
    ),
    (
        'Graphic Design',
        'graphic-design',
        'Apply brand identity guidelines, visual hierarchy, typography systems, and high-impact digital marketing assets.',
        'Coming Soon',
        false
    )
ON CONFLICT (slug) DO UPDATE
SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    badge = EXCLUDED.badge,
    is_active = EXCLUDED.is_active;

-- 2. SEED 5 SAMPLE DIGITAL MARKETING CHALLENGES
DO $$
DECLARE
    dm_skill_id UUID;
BEGIN
    SELECT id INTO dm_skill_id FROM public.skills WHERE slug = 'digital-marketing';

    -- Challenge 1: B2B SaaS Lead Generation Campaign Plan
    INSERT INTO public.challenges (
        skill_id,
        title,
        slug,
        description,
        instructions,
        difficulty,
        estimated_minutes,
        required_deliverables,
        rubric,
        maximum_score,
        is_active
    )
    VALUES (
        dm_skill_id,
        'B2B SaaS Lead Generation Campaign Plan',
        'b2b-saas-lead-generation',
        'A B2B SaaS startup with an $8,000 monthly ad budget needs to generate qualified demo requests for its team collaboration software.',
        'Develop a cohesive performance campaign strategy. Define target audience criteria (industry, seniority, company size), select appropriate ad channels (e.g. LinkedIn Ads vs Google Search), craft two compelling ad copy variations, and detail projected acquisition metrics (CPA, conversion rate).',
        'Intermediate',
        45,
        '[
            "Audience persona definition and ICP exclusions",
            "Channel allocation breakdown (budget split and rationale)",
            "Primary value proposition and two ad copy variants",
            "Projected CPA and key conversion funnel metrics"
        ]'::jsonb,
        '{
            "criteria": [
                {
                    "name": "Audience Targeting & ICP Precision",
                    "max_points": 25,
                    "description": "Clarity of company size, job titles, and logical negative exclusions to prevent budget waste."
                },
                {
                    "name": "Channel Strategy & Budget Realism",
                    "max_points": 25,
                    "description": "Sound distribution of the $8,000 budget across high-intent search and professional paid social."
                },
                {
                    "name": "Messaging & Ad Copy Quality",
                    "max_points": 25,
                    "description": "Compelling hooks, clear problem/solution positioning, and effective calls-to-action."
                },
                {
                    "name": "Funnel Measurement & CPA Metrics",
                    "max_points": 25,
                    "description": "Realistic CPA expectations, funnel stage benchmarks, and tracking recommendations."
                }
            ]
        }'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE
    SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty,
        estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables,
        rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score,
        is_active = EXCLUDED.is_active;

    -- Challenge 2: E-commerce Summer Sale High-CTR Ad Copywriting
    INSERT INTO public.challenges (
        skill_id,
        title,
        slug,
        description,
        instructions,
        difficulty,
        estimated_minutes,
        required_deliverables,
        rubric,
        maximum_score,
        is_active
    )
    VALUES (
        dm_skill_id,
        'E-commerce Summer Sale High-CTR Ad Copywriting',
        'ecommerce-summer-sale-copywriting',
        'An eco-friendly apparel brand is launching a 5-day flash sale. Write high-converting Meta and Instagram ad copy targeting warm remarketing and cold lookalike audiences.',
        'Compose persuasive advertising copy tailored to Meta feed and short-form video placements. Emphasize urgency without sounding spammy, maintain the sustainable brand identity, and outline a clear A/B testing hypothesis.',
        'Beginner',
        30,
        '[
            "Hook, body copy, and CTA for Meta Feed carousel ad",
            "Copy variant for Instagram Story / Reel short format",
            "A/B testing hypothesis defining the primary variable tested"
        ]'::jsonb,
        '{
            "criteria": [
                {
                    "name": "Persuasive Copywriting & Urgency",
                    "max_points": 35,
                    "description": "Compelling hook, clear discount offer, and strong emotional or practical appeal."
                },
                {
                    "name": "Brand Voice Alignment",
                    "max_points": 25,
                    "description": "Consistency with eco-conscious, sustainable positioning without gimmicks."
                },
                {
                    "name": "Format Optimization",
                    "max_points": 20,
                    "description": "Appropriate character length and structure for Feed vs Story/Reel format."
                },
                {
                    "name": "A/B Testing Hypothesis",
                    "max_points": 20,
                    "description": "Logical hypothesis with an isolated test variable (e.g. benefit-led vs discount-led hook)."
                }
            ]
        }'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE
    SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty,
        estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables,
        rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score,
        is_active = EXCLUDED.is_active;

    -- Challenge 3: Quarterly Paid Search Budget & ROAS Allocation
    INSERT INTO public.challenges (
        skill_id,
        title,
        slug,
        description,
        instructions,
        difficulty,
        estimated_minutes,
        required_deliverables,
        rubric,
        maximum_score,
        is_active
    )
    VALUES (
        dm_skill_id,
        'Quarterly Paid Search Budget & ROAS Allocation',
        'paid-search-budget-roas',
        'Allocate a $30,000 quarterly budget across Google Search (Brand, Non-Brand Intent, Competitor) and Performance Max based on seasonal demand.',
        'Formulate a strategic budget distribution table. Establish target ROAS and target CPA goals for each campaign layer. Outline automated bidding strategies and a contingency plan for handling budget reallocation if non-brand campaigns underperform.',
        'Advanced',
        60,
        '[
            "Budget allocation table with dollar figures and rationale for each campaign type",
            "Target ROAS and target CPA benchmarks by tier",
            "Contingency plan for keyword underperformance or escalating CPCs"
        ]'::jsonb,
        '{
            "criteria": [
                {
                    "name": "Financial & Mathematical Rigor",
                    "max_points": 30,
                    "description": "Accurate summation to $30,000 and balanced distribution across high-margin and prospecting tiers."
                },
                {
                    "name": "Search Intent Hierarchy",
                    "max_points": 30,
                    "description": "Clear distinction between defensive brand bidding, high-intent transactional terms, and discovery."
                },
                {
                    "name": "Bidding Strategy Selection",
                    "max_points": 20,
                    "description": "Appropriate selection of Smart Bidding options (tROAS, tCPA, Max Conversions)."
                },
                {
                    "name": "Contingency & Risk Management",
                    "max_points": 20,
                    "description": "Actionable reallocation triggers and negative keyword governance."
                }
            ]
        }'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE
    SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty,
        estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables,
        rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score,
        is_active = EXCLUDED.is_active;

    -- Challenge 4: Landing Page Conversion Rate Optimization (CRO) Audit
    INSERT INTO public.challenges (
        skill_id,
        title,
        slug,
        description,
        instructions,
        difficulty,
        estimated_minutes,
        required_deliverables,
        rubric,
        maximum_score,
        is_active
    )
    VALUES (
        dm_skill_id,
        'Landing Page Conversion Rate Optimization (CRO) Audit',
        'landing-page-cro-audit',
        'Analyze a direct-to-consumer skincare landing page currently converting at 1.4% to identify friction points and propose prioritized UX and copy improvements.',
        'Review the customer journey from ad click to checkout. Identify 3 primary friction barriers causing bounce or abandonment. Provide specific revisions for above-the-fold value proposition, proof elements, and form friction. Prioritize recommendations using the ICE framework.',
        'Intermediate',
        40,
        '[
            "Identification of 3 major conversion friction points",
            "Proposed headline, social proof, and form simplification changes",
            "Prioritized testing roadmap using the ICE framework (Impact, Confidence, Ease)"
        ]'::jsonb,
        '{
            "criteria": [
                {
                    "name": "Friction Diagnosis",
                    "max_points": 30,
                    "description": "Sharp diagnostic reasoning identifying cognitive load, trust gaps, or mobile friction."
                },
                {
                    "name": "Copy & Layout Solutions",
                    "max_points": 30,
                    "description": "Concrete, actionable copy revisions and layout reorganizations that address the diagnosis."
                },
                {
                    "name": "ICE Prioritization Framework",
                    "max_points": 25,
                    "description": "Structured scoring of proposed tests based on Impact, Confidence, and Ease."
                },
                {
                    "name": "Measurement & KPI Definition",
                    "max_points": 15,
                    "description": "Clear definition of primary metric (e.g. CVR) and secondary micro-conversions."
                }
            ]
        }'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE
    SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty,
        estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables,
        rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score,
        is_active = EXCLUDED.is_active;

    -- Challenge 5: Omnichannel Product Launch Strategy
    INSERT INTO public.challenges (
        skill_id,
        title,
        slug,
        description,
        instructions,
        difficulty,
        estimated_minutes,
        required_deliverables,
        rubric,
        maximum_score,
        is_active
    )
    VALUES (
        dm_skill_id,
        'Omnichannel Product Launch Strategy',
        'omnichannel-product-launch',
        'Design a 30-day go-to-market marketing campaign for an organic energy drink brand launching in retail and online DTC channels.',
        'Build a comprehensive rollout calendar spanning pre-launch teasers, launch day amplification, and 30-day retention. Detail creator/influencer partnership guidelines, email nurture flows, and a blended attribution model to measure omnichannel lift.',
        'Advanced',
        75,
        '[
            "Pre-launch, launch day, and post-launch timeline with deliverables",
            "Influencer partnership criteria and organic content pillar strategy",
            "Integrated attribution and blended ROAS measurement framework"
        ]'::jsonb,
        '{
            "criteria": [
                {
                    "name": "Strategic Timeline Architecture",
                    "max_points": 30,
                    "description": "Logical sequencing from awareness generation to conversion and repeat purchase retention."
                },
                {
                    "name": "Creator & Partner Strategy",
                    "max_points": 25,
                    "description": "Clear guidelines for influencer selection, compensation models, and creative briefs."
                },
                {
                    "name": "Omnichannel Measurement & Attribution",
                    "max_points": 25,
                    "description": "Cohesive measurement linking online ad spend with retail store velocity and DTC conversions."
                },
                {
                    "name": "Retention & Lifecycle Marketing",
                    "max_points": 20,
                    "description": "Email/SMS flows and post-purchase sequences designed to maximize 60-day LTV."
                }
            ]
        }'::jsonb,
        100,
        true
    )
    ON CONFLICT (slug) DO UPDATE
    SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        instructions = EXCLUDED.instructions,
        difficulty = EXCLUDED.difficulty,
        estimated_minutes = EXCLUDED.estimated_minutes,
        required_deliverables = EXCLUDED.required_deliverables,
        rubric = EXCLUDED.rubric,
        maximum_score = EXCLUDED.maximum_score,
        is_active = EXCLUDED.is_active;

END $$;
