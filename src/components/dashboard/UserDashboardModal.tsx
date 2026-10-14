import { useState, useEffect } from 'react';
import {
  X,
  User,
  Clock,
  Calendar,
  AlertCircle,
  AlertTriangle,
  Loader2,
  FileText,
  LogOut,
  FolderKanban,
  CheckCircle2,
  Award,
  Sparkles,
  Brain,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Target,
  ListChecks,
} from 'lucide-react';
import { useAuth } from '../../contexts/useAuth';
import { supabase } from '../../lib/supabase';
import type { DbSubmission, DbAssessmentResult } from '../../types/database';

interface UserDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartNewAssessment: () => void;
}

export function UserDashboardModal({
  isOpen,
  onClose,
  onStartNewAssessment,
}: UserDashboardModalProps) {
  const { user, profile, signOut } = useAuth();
  const [submissions, setSubmissions] = useState<DbSubmission[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [expandedSubId, setExpandedSubId] = useState<string | null>(null);
  const [evaluatingSubId, setEvaluatingSubId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    subId: string;
    message: string;
    isError: boolean;
  } | null>(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!isOpen || !user) return;

    let isMounted = true;

    async function fetchData() {
      if (!supabase) {
        if (isMounted) {
          setErrorMessage('Supabase is not configured in the environment.');
          setIsLoading(false);
        }
        return;
      }

      try {
        const { data: subData, error: subError } = await supabase
          .from('submissions')
          .select(
            'id, user_id, challenge_id, content, status, created_at, updated_at, challenge:challenges(title, difficulty, slug, rubric)'
          )
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false });

        if (subError) {
          console.warn('[SkillProof AI] Submissions query:', subError.message);
          if (isMounted) {
            setErrorMessage(
              subError.message.includes('relation "public.submissions" does not exist')
                ? 'Database tables are staged. Run the Supabase SQL migration to create tables.'
                : subError.message
            );
          }
          return;
        }

        const { data: evalData, error: evalError } = await supabase
          .from('assessment_results')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false });

        if (evalError) {
          console.warn('[SkillProof AI] Assessment results query:', evalError.message);
        }

        const evalMap = new Map<string, DbAssessmentResult>();
        if (evalData) {
          for (const item of evalData as DbAssessmentResult[]) {
            if (!evalMap.has(item.submission_id)) {
              evalMap.set(item.submission_id, item);
            }
          }
        }

        if (isMounted && subData) {
          type RawSubmission = DbSubmission & {
            challenge: DbSubmission['challenge'] | DbSubmission['challenge'][];
          };
          const formatted: DbSubmission[] = (subData as unknown as RawSubmission[]).map((item) => ({
            ...item,
            challenge: Array.isArray(item.challenge) ? item.challenge[0] : item.challenge,
            assessment_result: evalMap.get(item.id),
          }));
          setSubmissions(formatted);

          // Automatically expand the first evaluated assessment so users immediately see their saved score
          setExpandedSubId((prev) => {
            if (prev) return prev;
            const firstEvaluated = formatted.find(
              (s) => s.status === 'evaluated' && s.assessment_result
            );
            return firstEvaluated ? firstEvaluated.id : null;
          });
        }
      } catch (err) {
        if (isMounted) {
          setErrorMessage((err as Error).message || 'Failed to load submissions.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchData();

    return () => {
      isMounted = false;
    };
  }, [isOpen, user, refreshTrigger]);

  const handleTriggerEvaluation = async (submissionId: string) => {
    if (!supabase) return;
    setEvaluatingSubId(submissionId);
    setActionNotice(null);

    try {
      const { data, error } = await supabase.functions.invoke('evaluate-assessment', {
        body: { submission_id: submissionId },
      });

      if (error) {
        let errorMsg = error.message;
        const errorContext = (error as { context?: Response }).context;
        if (errorContext && typeof errorContext.json === 'function') {
          try {
            const body = await errorContext.json();
            if (body && typeof body.error === 'string') {
              errorMsg = body.error;
            }
          } catch {
            // fallback to original error message
          }
        }
        setActionNotice({
          subId: submissionId,
          message: errorMsg || 'AI evaluation service error.',
          isError: true,
        });
      } else if (data?.error) {
        setActionNotice({
          subId: submissionId,
          message: data.error,
          isError: true,
        });
      } else if (data?.result) {
        setActionNotice({
          subId: submissionId,
          message: `Evaluation completed! Score: ${data.result.overall_score}/100`,
          isError: false,
        });
        setExpandedSubId(submissionId);
        setRefreshTrigger((prev) => prev + 1);
      }
    } catch (err) {
      setActionNotice({
        subId: submissionId,
        message: (err as Error).message || 'Failed to communicate with evaluation engine.',
        isError: true,
      });
    } finally {
      setEvaluatingSubId(null);
    }
  };

  if (!isOpen) return null;

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-6 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-sm">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {profile?.display_name || user?.email?.split('@')[0] || 'Student Dashboard'}
              </h3>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-6">
          {/* Quick Metrics Bar */}
          {(() => {
            const evaluatedList = submissions.filter(
              (s) => s.status === 'evaluated' && s.assessment_result
            );
            const avgScore =
              evaluatedList.length > 0
                ? Math.round(
                    evaluatedList.reduce(
                      (acc, cur) => acc + (cur.assessment_result?.overall_score || 0),
                      0
                    ) / evaluatedList.length
                  )
                : null;

            return (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Total Submissions
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-slate-900">
                      {submissions.length}
                    </span>
                    <span className="text-xs text-slate-500">records</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Evaluated Projects
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-emerald-600">
                      {evaluatedList.length}
                    </span>
                    {avgScore !== null && (
                      <span className="text-xs font-semibold text-slate-500">
                        (Avg {avgScore}/100)
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    In Queue / Pending
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-blue-600">
                      {submissions.filter((s) => s.status !== 'evaluated').length}
                    </span>
                    <span className="text-xs text-slate-500">pending</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Submissions Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-blue-600" />
                Assessment Submission History
              </h4>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartNewAssessment();
                }}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                + New Assessment
              </button>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                <Loader2 className="h-6 w-6 animate-spin mb-2 text-blue-600" />
                <span className="text-xs">Loading submission history from Supabase...</span>
              </div>
            ) : errorMessage ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Notice:</span> {errorMessage}
                </div>
              </div>
            ) : submissions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center bg-slate-50/50">
                <FileText className="mx-auto h-8 w-8 text-slate-400" />
                <h5 className="mt-2 text-sm font-bold text-slate-900">
                  No submissions recorded yet
                </h5>
                <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                  Take one of the five active Digital Marketing challenges to test your skills and save your work.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartNewAssessment();
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
                >
                  <span>Select a Challenge</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {submissions.map((sub) => {
                  const isExpanded = expandedSubId === sub.id;
                  const isCurrentEvaluating = evaluatingSubId === sub.id;
                  const res = sub.assessment_result;

                  return (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-slate-200 p-5 bg-white hover:border-slate-300 transition shadow-2xs"
                    >
                      {/* Top Bar: Title & Status */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="text-sm font-bold text-slate-900">
                              {sub.challenge?.title || 'Digital Marketing Assessment'}
                            </h5>
                            {sub.challenge?.difficulty && (
                              <span
                                className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                                  sub.challenge.difficulty === 'Beginner'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : sub.challenge.difficulty === 'Intermediate'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : 'bg-purple-50 text-purple-700 border border-purple-200'
                                }`}
                              >
                                {sub.challenge.difficulty}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              {new Date(sub.created_at).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-slate-400" />
                              {new Date(sub.created_at).toLocaleTimeString(undefined, {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>

                        {/* Status & Score Pill */}
                        <div className="flex items-center gap-2">
                          {sub.status === 'evaluated' && res ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Score: {res.overall_score}/100</span>
                            </span>
                          ) : sub.status === 'evaluating' || isCurrentEvaluating ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
                              <Loader2 className="h-3.5 w-3.5 text-blue-600 animate-spin" />
                              EVALUATING WITH GEMINI...
                            </span>
                          ) : sub.status === 'pending_evaluation' ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
                              <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                              PENDING EVALUATION
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
                              EVALUATION INCOMPLETE
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Notification if this sub had an action */}
                      {actionNotice?.subId === sub.id && (
                        <div
                          className={`mt-3 p-3 rounded-lg text-xs border ${
                            actionNotice.isError
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          }`}
                        >
                          {actionNotice.message}
                        </div>
                      )}

                      {/* Excerpt of submission */}
                      <div className="mt-3">
                        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                          Submitted Solution
                        </span>
                        <p
                          className={`text-xs text-slate-700 font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-100 whitespace-pre-wrap ${
                            isExpanded ? 'max-h-48 overflow-y-auto' : 'line-clamp-2'
                          }`}
                        >
                          {sub.content}
                        </p>
                      </div>

                      {/* Expanded Assessment View */}
                      {isExpanded && res && (
                        <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-in fade-in duration-200">
                          {/* Top Verified Score Card */}
                          <div className="rounded-xl bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white p-4 shadow-xs">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div>
                                <span className="text-xs uppercase tracking-wider text-blue-300 font-semibold flex items-center gap-1.5">
                                  <Award className="h-4 w-4 text-amber-400" />
                                  Verified Assessment Result
                                </span>
                                <div className="mt-1 flex items-baseline gap-2">
                                  <span className="text-3xl font-black text-white">
                                    {res.overall_score}
                                  </span>
                                  <span className="text-sm font-medium text-blue-200">/ 100</span>
                                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                                    <Sparkles className="h-3 w-3" />
                                    Evaluated & Verified
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 self-start sm:self-auto">
                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800/60 px-3 py-1.5 text-xs font-mono text-blue-200 border border-blue-700/60">
                                  <Brain className="h-3.5 w-3.5 text-blue-300" />
                                  <span>Model: {res.model_identifier}</span>
                                </span>
                              </div>
                            </div>

                            {/* Evaluation Summary */}
                            <div className="mt-3 pt-3 border-t border-blue-800/60">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block mb-1">
                                Executive Summary
                              </span>
                              <p className="text-xs text-blue-100 leading-relaxed">
                                {res.evaluation_summary}
                              </p>
                            </div>
                          </div>

                          {/* Criteria Scores */}
                          {res.criteria_scores && Object.keys(res.criteria_scores).length > 0 && (
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <h6 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
                                  Rubric Breakdown & Criteria Scores
                                </h6>
                                <span className="text-[11px] text-slate-500">
                                  Authoritative rubric scoring
                                </span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {Object.entries(res.criteria_scores).map(([crit, pts]) => {
                                  const matchingCriterion = sub.challenge?.rubric?.criteria?.find(
                                    (c) => c.name.toLowerCase() === crit.toLowerCase()
                                  );
                                  const max = matchingCriterion?.max_points || 25;
                                  const pct = Math.min(100, Math.round((Number(pts) / max) * 100));
                                  return (
                                    <div
                                      key={crit}
                                      className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs"
                                    >
                                      <div className="flex justify-between items-start mb-1.5 gap-2">
                                        <span className="font-semibold text-slate-800">{crit}</span>
                                        <span className="font-mono font-bold text-blue-600 shrink-0">
                                          {pts} / {max} pts
                                        </span>
                                      </div>
                                      {matchingCriterion?.description && (
                                        <p className="text-[11px] text-slate-500 mb-2 leading-relaxed">
                                          {matchingCriterion.description}
                                        </p>
                                      )}
                                      <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                                        <div
                                          className={`h-full rounded-full transition-all duration-300 ${
                                            pct >= 80
                                              ? 'bg-emerald-500'
                                              : pct >= 60
                                              ? 'bg-blue-500'
                                              : 'bg-amber-500'
                                          }`}
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Strengths & Weaknesses */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3.5">
                              <span className="font-bold text-emerald-800 flex items-center gap-1.5 mb-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                Demonstrated Strengths
                              </span>
                              <ul className="space-y-1.5 text-slate-700">
                                {res.strengths.map((s, idx) => (
                                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                                    <span>{s}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="rounded-lg border border-amber-200/80 bg-amber-50/40 p-3.5">
                              <span className="font-bold text-amber-800 flex items-center gap-1.5 mb-2">
                                <AlertTriangle className="h-4 w-4 text-amber-600" />
                                Areas for Improvement
                              </span>
                              <ul className="space-y-1.5 text-slate-700">
                                {res.weaknesses.map((w, idx) => (
                                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                                    <span>{w}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Targeted Tips & Next Tasks */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="rounded-lg border border-blue-200/80 bg-blue-50/30 p-3.5">
                              <span className="font-bold text-blue-900 flex items-center gap-1.5 mb-2">
                                <Target className="h-4 w-4 text-blue-600" />
                                Actionable Recommendations
                              </span>
                              <ul className="space-y-1.5 text-slate-700">
                                {res.improvement_suggestions.map((tip, idx) => (
                                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                                    <span>{tip}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="rounded-lg border border-purple-200/80 bg-purple-50/30 p-3.5">
                              <span className="font-bold text-purple-900 flex items-center gap-1.5 mb-2">
                                <ListChecks className="h-4 w-4 text-purple-600" />
                                Recommended Practice Tasks
                              </span>
                              <ul className="space-y-1.5 text-slate-700">
                                {res.next_practice_tasks.map((task, idx) => (
                                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                    <span className="h-1.5 w-1.5 rounded-full bg-purple-600 mt-1.5 shrink-0" />
                                    <span>{task}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Card Footer Actions */}
                      <div className="mt-3 pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 text-[11px] text-slate-400">
                        <span className="font-mono">ID: {sub.id.substring(0, 8)}...</span>

                        <div className="flex items-center gap-2">
                          {sub.status === 'evaluated' && res ? (
                            <button
                              type="button"
                              onClick={() => setExpandedSubId(isExpanded ? null : sub.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition shadow-xs cursor-pointer"
                            >
                              <span>{isExpanded ? 'Hide Results' : 'View Results'}</span>
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleTriggerEvaluation(sub.id)}
                              disabled={isCurrentEvaluating}
                              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50 shadow-2xs"
                            >
                              {isCurrentEvaluating ? (
                                <>
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  <span>Evaluating...</span>
                                </>
                              ) : (
                                <>
                                  <RotateCcw className="h-3 w-3" />
                                  <span>
                                    {sub.status === 'evaluation_failed'
                                      ? 'Retry Evaluation'
                                      : 'Run AI Evaluation'}
                                  </span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
