export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  badge: 'Active Track' | 'Coming Soon';
  isActive: boolean;
  challengeCount: number;
  coreFocusAreas: string[];
}

export interface ChallengePreview {
  id: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  scenario: string;
  deliverables: string[];
  evaluationFocus: string[];
}

export const INITIAL_SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'digital-marketing',
    name: 'Digital Marketing',
    slug: 'digital-marketing',
    description: 'Solve realistic performance marketing, audience targeting, ad copywriting, and budget allocation challenges.',
    badge: 'Active Track',
    isActive: true,
    challengeCount: 5,
    coreFocusAreas: [
      'Target Audience Segmentation',
      'Omnichannel Campaign Planning',
      'Performance Ad Copywriting',
      'Budget Allocation & ROAS Modeling',
      'Funnel Conversion Rate Optimization'
    ],
  },
  {
    id: 'excel-analytics',
    name: 'Excel & Data Analysis',
    slug: 'excel-analytics',
    description: 'Work with real-world business datasets to build analytical models, executive summaries, and KPI reporting dashboards.',
    badge: 'Coming Soon',
    isActive: false,
    challengeCount: 0,
    coreFocusAreas: [
      'Pivot Tables & Data Summaries',
      'Dynamic Formulas (XLOOKUP, INDEX/MATCH)',
      'Executive KPI Dashboard Design',
      'Variance & Sensitivity Analysis'
    ],
  },
  {
    id: 'web-development',
    name: 'Web Development',
    slug: 'web-development',
    description: 'Demonstrate frontend architectural decisions, responsive user interfaces, state management, and API data handling.',
    badge: 'Coming Soon',
    isActive: false,
    challengeCount: 0,
    coreFocusAreas: [
      'Component Architecture & Reusability',
      'Responsive Mobile-First UI',
      'Asynchronous State & Data Fetching',
      'Accessibility & Performance Optimization'
    ],
  },
  {
    id: 'graphic-design',
    name: 'Graphic Design',
    slug: 'graphic-design',
    description: 'Apply brand identity guidelines, visual hierarchy, typography systems, and high-impact digital marketing assets.',
    badge: 'Coming Soon',
    isActive: false,
    challengeCount: 0,
    coreFocusAreas: [
      'Visual Hierarchy & Composition',
      'Brand Identity Systems',
      'Typography & Color Contrast',
      'High-CTR Ad Creatives'
    ],
  },
];

export const SAMPLE_CHALLENGES: ChallengePreview[] = [
  {
    id: 'dm-01',
    title: 'B2B SaaS Lead Generation Campaign Plan',
    categorySlug: 'digital-marketing',
    categoryName: 'Digital Marketing',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    scenario: 'A B2B SaaS startup with an $8,000 monthly ad budget needs to generate qualified demo requests for its team collaboration software.',
    deliverables: [
      'Audience persona definition and ICP exclusions',
      'Channel allocation breakdown (LinkedIn Ads vs. Google Search)',
      'Primary value proposition and two ad copy variants',
      'Projected CPA and key conversion funnel metrics'
    ],
    evaluationFocus: ['Strategic channel fit', 'Ad copy resonance', 'Budget realism', 'Funnel measurement clarity']
  },
  {
    id: 'dm-02',
    title: 'E-commerce Summer Sale High-CTR Ad Copywriting',
    categorySlug: 'digital-marketing',
    categoryName: 'Digital Marketing',
    difficulty: 'Beginner',
    estimatedMinutes: 30,
    scenario: 'An eco-friendly apparel brand is launching a 5-day flash sale. Write high-converting Meta and Instagram ad copy targeting both warm remarketing audiences and cold lookalikes.',
    deliverables: [
      'Hook, body copy, and CTA for Meta Feed carousel ad',
      'Copy variant for Instagram Story / Reel short format',
      'A/B testing hypothesis defining the primary variable tested'
    ],
    evaluationFocus: ['Persuasive messaging', 'Brand voice consistency', 'A/B testing methodology', 'Clear call-to-action']
  },
  {
    id: 'dm-03',
    title: 'Quarterly Paid Search Budget & ROAS Allocation',
    categorySlug: 'digital-marketing',
    categoryName: 'Digital Marketing',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    scenario: 'Allocate a $30,000 quarterly budget across Google Search (Brand, Non-Brand Intent, Competitor) and Performance Max based on past seasonal performance data.',
    deliverables: [
      'Budget allocation table with rationale for each campaign type',
      'Target ROAS and target CPA benchmarks by tier',
      'Contingency plan for underperforming keywords'
    ],
    evaluationFocus: ['Quantitative allocation rigor', 'Keyword intent understanding', 'Risk mitigation strategy']
  },
  {
    id: 'dm-04',
    title: 'Landing Page Conversion Rate Optimization (CRO) Audit',
    categorySlug: 'digital-marketing',
    categoryName: 'Digital Marketing',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    scenario: 'Analyze a direct-to-consumer skincare landing page currently converting at 1.4% to identify friction points and propose prioritized UX and copy improvements.',
    deliverables: [
      'Identification of 3 major conversion friction points',
      'Proposed headline, social proof, and form simplification changes',
      'Prioritized testing roadmap (ICE framework: Impact, Confidence, Ease)'
    ],
    evaluationFocus: ['Conversion heuristic analysis', 'Clarity of solutions', 'Prioritization logic']
  },
  {
    id: 'dm-05',
    title: 'Omnichannel Product Launch Strategy',
    categorySlug: 'digital-marketing',
    categoryName: 'Digital Marketing',
    difficulty: 'Advanced',
    estimatedMinutes: 75,
    scenario: 'Design a 30-day go-to-market marketing campaign for an organic energy drink brand launching in retail and online DTC channels.',
    deliverables: [
      'Pre-launch, launch day, and post-launch timeline with deliverables',
      'Influencer partnership criteria and organic content pillar strategy',
      'Integrated attribution and blended ROAS measurement framework'
    ],
    evaluationFocus: ['Cross-channel cohesion', 'Realistic timeline mapping', 'Measurement and attribution model']
  }
];
