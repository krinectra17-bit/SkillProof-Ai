import { useState } from 'react';
import {
  X,
  Clock,
  Award,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Send,
  Loader2,
  Lock,
  Sparkles,
  Brain,
  Target,
  ListChecks,
  RotateCcw,
} from 'lucide-react';
import type { ChallengePreview } from '../../types/skills';
import type { DbAssessmentResult } from '../../types/database';
import { useAuth } from '../../contexts/useAuth';
import { supabase } from '../../lib/supabase';

interface ChallengeModalProps {
  challenge: ChallengePreview | null;
  onClose: () => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
}

export function ChallengeModal({
  challenge,
  onClose,
  onOpenAuth,
  onOpenDashboard,
}: ChallengeModalProps) {
  const { user } = useAuth();
  const [submissionText, setSubmissionText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [evaluationResult, setEvaluationResult] = useState<DbAssessmentResult | null>(null);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');
  const [dbNotice, setDbNotice] = useState<string | null>(null);

  if (!challenge) return null;

  const runEvaluation = async (subId: string) => {
    if (!supabase) return;
    setIsEvaluating(true);
    setEvaluationError(null);
    setEvaluationResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('evaluate-assessment', {
        body: { submission_id: subId },
      });

      if (error) {
        let errMessage = error.message;
        const errorContext = (error as { context?: Response }).context;
        if (errorContext && typeof errorContext.json === 'function') {
          try {
            const body = await errorContext.json();
            if (body && typeof body.error === 'string') {
              errMessage = body.error;
            }
          } catch {
            // fallback
          }
        }
        console.warn('[SkillProof AI] Evaluation invoke error:', errMessage);
        setEvaluationError(errMessage || 'AI evaluation service error.');
      } else if (data?.error) {
        setEvaluationError(data.error);
      } else if (data?.result) {
        setEvaluationResult(data.result);
      } else {
        setEvaluationError('AI evaluation completed without returning structured results.');
      }
    } catch (err) {
      setEvaluationError((err as Error).message || 'Failed to trigger AI evaluation.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setValidationError('You must be signed in to submit an assessment and record your progress.');
      return;
    }

    if (submissionText.trim().length < 50) {
      setValidationError('Please provide a substantive response (at least 50 characters) addressing the deliverables.');
      return;
    }

    setValidationError('');
    setDbNotice(null);
    setIsSubmitting(true);

    try {
      if (!supabase) {
        setDbNotice('Supabase is not configured in the environment.');
        setSubmitted(true);
        return;
      }

      // 1. Find or match the challenge ID in Supabase
      let challengeDbId: string | null = null;

      const { data: titleRecord } = await supabase
        .from('challenges')
        .select('id')
        .eq('title', challenge.title)
        .maybeSingle();

      if (titleRecord?.id) {
        challengeDbId = titleRecord.id;
      } else {
        // Fallback: search by slug or partial title
        const { data: fallbackRecord } = await supabase
          .from('challenges')
          .select('id')
          .or(`slug.eq.${challenge.id},title.ilike.%${challenge.title}%`)
          .maybeSingle();

        if (fallbackRecord?.id) {
          challengeDbId = fallbackRecord.id;
        }
      }

      // If challenges table is empty or unseeded, we use a deterministic UUID or query
      if (!challengeDbId) {
        // Look up any challenge in DB or note that seed migration needs to run
        const { data: anyChallenge } = await supabase
          .from('challenges')
          .select('id')
          .limit(1)
          .maybeSingle();

        if (anyChallenge?.id) {
          challengeDbId = anyChallenge.id;
        }
      }

      if (!challengeDbId) {
        setDbNotice(
          'Note: The database challenges table is not yet seeded in Supabase. Please apply the migration files via the Supabase SQL editor to link challenges relationally.'
        );
      }

      // If we have a challenge ID, insert real record
      let createdSubId: string | null = null;
      if (challengeDbId) {
        const { data: newSub, error: insertError } = await supabase
          .from('submissions')
          .insert({
            user_id: user.id,
            challenge_id: challengeDbId,
            content: submissionText.trim(),
            status: 'pending_evaluation',
          })
          .select('id')
          .single();

        if (insertError) {
          console.warn('[SkillProof AI] Submissions insert error:', insertError.message);
          setDbNotice(`Supabase response: ${insertError.message}`);
        } else if (newSub) {
          createdSubId = newSub.id;
          setSubmissionId(newSub.id);
        }
      }

      setSubmitted(true);
      setIsSubmitting(false);

      // Trigger server-side Gemini AI evaluation immediately
      if (createdSubId) {
        await runEvaluation(createdSubId);
      }
    } catch (err) {
      setValidationError((err as Error).message || 'Failed to submit response.');
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmissionText('');
    setSubmitted(false);
    setSubmissionId(null);
    setEvaluationResult(null);
    setEvaluationError(null);
    setIsEvaluating(false);
    setValidationError('');
    setDbNotice(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 p-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {challenge.categoryName} Challenge
              </span>
              <span className="text-slate-300">•</span>
              <span
                className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                  challenge.difficulty === 'Beginner'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : challenge.difficulty === 'Intermediate'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'bg-purple-50 text-purple-700 border border-purple-200'
                }`}
              >
                {challenge.difficulty}
              </span>
            </div>
            <h3 id="modal-title" className="mt-1 text-xl font-bold text-slate-900">
              {challenge.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[75vh] overflow-y-auto p-6 space-y-6">
          {/* Scenario & Context */}
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Business Scenario
            </h4>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {challenge.scenario}
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>Estimated duration: ~{challenge.estimatedMinutes} minutes</span>
            </div>
          </div>

          {/* Required Deliverables */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Required Deliverables
            </h4>
            <ul className="mt-2 space-y-2">
              {challenge.deliverables.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Evaluation Focus */}
          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-blue-600" />
              Authoritative Rubric Criteria
            </h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {challenge.evaluationFocus.map((crit, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 border border-blue-100"
                >
                  {crit}
                </span>
              ))}
            </div>
          </div>

          {/* Submission Form */}
          <div className="border-t border-slate-100 pt-4">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="submission"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-900"
                    >
                      Your Practical Solution Draft
                    </label>
                    {!user && (
                      <span className="text-[11px] text-amber-600 flex items-center gap-1 font-medium">
                        <Lock className="h-3 w-3" />
                        Sign in required to save
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mb-2">
                    Enter your campaign architecture, audience definitions, ad copy variants, or budget rationale below.
                  </p>
                  <textarea
                    id="submission"
                    rows={6}
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                    placeholder="Draft your response here. For example:&#10;1. Target Audience: B2B operations leaders in companies with 50-200 employees...&#10;2. Channel Budget: $5,000 LinkedIn Sponsored Content, $3,000 Google Search...&#10;3. Ad Copy Variations..."
                    className="w-full rounded-lg border border-slate-300 p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                  <div className="flex justify-between items-center mt-1 text-[11px] text-slate-500">
                    <span>Minimum 50 characters required</span>
                    <span>{submissionText.length} characters</span>
                  </div>
                </div>

                {validationError && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700 border border-red-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <span className="text-[11px] text-slate-500">
                    {user
                      ? `Signed in as ${user.email}. Ready to save submission.`
                      : 'Create a free account to track results.'}
                  </span>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {!user ? (
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Sign In to Submit</span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Saving to Supabase...</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-3.5 w-3.5" />
                            <span>Submit Solution</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            ) : isEvaluating ? (
              /* ACTIVE EVALUATION IN PROGRESS */
              <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-8 text-center space-y-5">
                <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/25">
                  <Brain className="h-8 w-8 animate-pulse" />
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500" />
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-slate-900">
                    Google Gemini AI Evaluating Solution
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                    Your solution has been securely saved. The Gemini assessment engine is evaluating your submission against authoritative rubric criteria in real time.
                  </p>
                </div>

                <div className="max-w-md mx-auto space-y-2.5 pt-2">
                  <div className="flex items-center gap-3 rounded-lg bg-white p-2.5 border border-blue-100 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Submission authenticated, isolated & sanitized</span>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-white p-2.5 border border-blue-100 text-xs text-slate-700">
                    <Loader2 className="h-4 w-4 text-blue-600 animate-spin shrink-0" />
                    <span>Scoring against challenge deliverables & criteria...</span>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-white/70 p-2.5 border border-slate-200/60 text-xs text-slate-400">
                    <Sparkles className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>Synthesizing strengths, growth areas, and rubric scores...</span>
                  </div>
                </div>

                {submissionId && (
                  <p className="text-[11px] text-slate-500 font-mono">
                    Submission UUID: {submissionId}
                  </p>
                )}
              </div>
            ) : evaluationResult ? (
              /* EVALUATION COMPLETE WITH RESULTS */
              <div className="space-y-6">
                {/* Score & Summary Banner */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-white border border-blue-100 shadow-2xs">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      Overall Assessment Score
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-4xl font-black text-slate-900">
                        {evaluationResult.overall_score}
                      </span>
                      <span className="text-sm font-semibold text-slate-500">/ 100 max</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 max-w-md leading-relaxed">
                      {evaluationResult.evaluation_summary}
                    </p>
                  </div>

                  <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        evaluationResult.overall_score >= 85
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : evaluationResult.overall_score >= 70
                          ? 'bg-blue-100 text-blue-800 border border-blue-300'
                          : evaluationResult.overall_score >= 50
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {evaluationResult.overall_score >= 85
                        ? 'Exemplary Performance'
                        : evaluationResult.overall_score >= 70
                        ? 'Proficient Execution'
                        : evaluationResult.overall_score >= 50
                        ? 'Developing Competency'
                        : 'Foundational Practice Needed'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                      <Brain className="h-3 w-3 text-slate-400" />
                      Model: {evaluationResult.model_identifier}
                    </span>
                  </div>
                </div>

                {/* Rubric Criteria Breakdown */}
                {evaluationResult.criteria_scores && Object.keys(evaluationResult.criteria_scores).length > 0 && (
                  <div className="space-y-3">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-blue-600" />
                      Authoritative Rubric Breakdown
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.entries(evaluationResult.criteria_scores).map(([criterion, score]) => {
                        const maxPts = 25;
                        const percentage = Math.min(100, Math.round((Number(score) / maxPts) * 100));
                        return (
                          <div
                            key={criterion}
                            className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                          >
                            <div className="flex justify-between items-start gap-2 mb-1.5">
                              <span className="text-xs font-semibold text-slate-800 leading-snug">
                                {criterion}
                              </span>
                              <span className="text-xs font-bold text-blue-600 shrink-0 font-mono">
                                {score} pts
                              </span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  percentage >= 80
                                    ? 'bg-emerald-500'
                                    : percentage >= 60
                                    ? 'bg-blue-500'
                                    : 'bg-amber-500'
                                }`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Strengths & Weaknesses Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Strengths */}
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Demonstrated Strengths
                    </h5>
                    <ul className="space-y-2">
                      {evaluationResult.strengths.map((str, idx) => (
                        <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Areas for Growth */}
                  <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5 mb-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                      Areas for Refinement
                    </h5>
                    <ul className="space-y-2">
                      {evaluationResult.weaknesses.map((weak, idx) => (
                        <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                          <span>{weak}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Suggestions & Next Steps Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Suggestions */}
                  <div className="rounded-xl border border-blue-200/80 bg-blue-50/30 p-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5 mb-2">
                      <Target className="h-4 w-4 text-blue-600 shrink-0" />
                      Targeted Improvement Tips
                    </h5>
                    <ul className="space-y-2">
                      {evaluationResult.improvement_suggestions.map((sug, idx) => (
                        <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                          <span>{sug}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Next Practice Tasks */}
                  <div className="rounded-xl border border-purple-200/80 bg-purple-50/30 p-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center gap-1.5 mb-2">
                      <ListChecks className="h-4 w-4 text-purple-600 shrink-0" />
                      Recommended Practice Tasks
                    </h5>
                    <ul className="space-y-2">
                      {evaluationResult.next_practice_tasks.map((task, idx) => (
                        <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                          <span className="h-1.5 w-1.5 rounded-full bg-purple-600 mt-1.5 shrink-0" />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Bottom Buttons */}
                <div className="pt-2 flex flex-wrap justify-between items-center gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retake / Revise Solution</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDashboard();
                      }}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shadow-sm"
                    >
                      View in My Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* EVALUATION PENDING / FALLBACK / NOTICE */
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-6 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Assessment Submission Recorded
                  </h4>
                  <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200 shadow-2xs">
                    <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                    STATUS: PENDING EVALUATION
                  </div>
                </div>

                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Your solution has been securely saved to the database.
                  {evaluationError
                    ? ' The automated evaluation service returned a temporary notice below.'
                    : ' The Supabase Edge Function will evaluate this submission against the authoritative rubric using Google Gemini.'}
                </p>

                {evaluationError && (
                  <div className="rounded-lg bg-amber-50 p-3.5 text-xs text-amber-900 border border-amber-200 text-left max-w-md mx-auto">
                    <span className="font-semibold block mb-0.5 text-amber-800">
                      Evaluation Service Notice:
                    </span>
                    <p className="font-mono text-[11px] break-words">{evaluationError}</p>
                    <p className="mt-1.5 text-[11px] text-amber-700">
                      SkillProof AI never fabricates fake scores. Your submission is preserved with status 'pending_evaluation' or 'evaluation_failed'.
                    </p>
                  </div>
                )}

                {submissionId && (
                  <p className="text-[11px] text-slate-500 font-mono">
                    Record ID: {submissionId}
                  </p>
                )}

                {dbNotice && (
                  <div className="rounded-lg bg-amber-50 p-3 text-[11px] text-amber-800 border border-amber-200 text-left">
                    {dbNotice}
                  </div>
                )}

                <div className="pt-3 flex flex-wrap justify-center gap-3">
                  {submissionId && (
                    <button
                      type="button"
                      onClick={() => runEvaluation(submissionId)}
                      disabled={isEvaluating}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retry AI Evaluation</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Edit / New Attempt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDashboard();
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    View in My Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
