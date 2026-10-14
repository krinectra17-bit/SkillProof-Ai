export type UserRole = 'student' | 'admin';

export interface Profile {
  id: string;
  display_name: string;
  avatar_url?: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface DbSkill {
  id: string;
  name: string;
  slug: string;
  description: string;
  badge: string;
  is_active: boolean;
  created_at: string;
}

export interface RubricCriterion {
  name: string;
  max_points: number;
  description: string;
}

export interface DbChallenge {
  id: string;
  skill_id: string;
  title: string;
  slug: string;
  description: string;
  instructions: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimated_minutes: number;
  required_deliverables: string[];
  rubric: {
    criteria: RubricCriterion[];
  };
  maximum_score: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type SubmissionStatus =
  | 'pending_evaluation'
  | 'evaluating'
  | 'evaluated'
  | 'evaluation_failed';

export interface DbSubmission {
  id: string;
  user_id: string;
  challenge_id: string;
  content: string;
  status: SubmissionStatus;
  created_at: string;
  updated_at: string;
  challenge?: Pick<DbChallenge, 'title' | 'difficulty' | 'slug' | 'rubric'>;
  assessment_result?: DbAssessmentResult;
}

export interface DbAssessmentResult {
  id: string;
  submission_id: string;
  user_id: string;
  overall_score: number;
  criteria_scores: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  improvement_suggestions: string[];
  next_practice_tasks: string[];
  evaluation_summary: string;
  model_identifier: string;
  created_at: string;
}

export interface DbPortfolioProject {
  id: string;
  user_id: string;
  skill_id?: string | null;
  challenge_id?: string | null;
  submission_id?: string | null;
  title: string;
  description: string;
  project_url?: string | null;
  visibility: 'public' | 'private';
  created_at: string;
  updated_at: string;
}
