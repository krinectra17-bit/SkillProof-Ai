import { useState, useEffect } from 'react';
import {
  X,
  User,
  Clock,
  Calendar,
  AlertCircle,
  Loader2,
  FileText,
  LogOut,
  FolderKanban,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../contexts/useAuth';
import { supabase } from '../../lib/supabase';
import type { DbSubmission } from '../../types/database';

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

  useEffect(() => {
    if (!isOpen || !user) return;

    let isMounted = true;

    async function loadSubmissions() {
      if (!supabase) {
        if (isMounted) {
          setErrorMessage('Supabase is not configured in the environment.');
          setIsLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from('submissions')
          .select('id, user_id, challenge_id, content, status, created_at, updated_at, challenge:challenges(title, difficulty, slug)')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.warn('[SkillProof AI] Submissions query:', error.message);
          if (isMounted) {
            setErrorMessage(
              error.message.includes('relation "public.submissions" does not exist')
                ? 'Database tables are staged. Run the Supabase SQL migration to create tables.'
                : error.message
            );
          }
          return;
        }

        if (isMounted && data) {
          type RawSubmission = DbSubmission & { challenge: DbSubmission['challenge'] | DbSubmission['challenge'][] };
          const formatted: DbSubmission[] = (data as unknown as RawSubmission[]).map((item) => ({
            ...item,
            challenge: Array.isArray(item.challenge) ? item.challenge[0] : item.challenge,
          }));
          setSubmissions(formatted);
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

    void loadSubmissions();

    return () => {
      isMounted = false;
    };
  }, [isOpen, user]);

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
                Pending Evaluation
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-blue-600">
                  {submissions.filter((s) => s.status === 'pending_evaluation').length}
                </span>
                <span className="text-xs text-slate-500">in queue</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Account Tier
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-sm font-bold text-slate-900">Starter Free</span>
                <span className="text-[11px] text-emerald-600 font-semibold">Active</span>
              </div>
            </div>
          </div>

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
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                  <span>Select a Challenge</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-slate-200 p-4 bg-white hover:border-slate-300 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <h5 className="text-sm font-bold text-slate-900">
                          {sub.challenge?.title || 'Digital Marketing Assessment'}
                        </h5>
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

                      {/* Status Tag */}
                      <div>
                        {sub.status === 'pending_evaluation' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
                            <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                            PENDING EVALUATION
                          </span>
                        ) : sub.status === 'evaluated' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            EVALUATED
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            {sub.status.toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Excerpt */}
                    <div className="mt-3">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Submitted Solution Excerpt
                      </span>
                      <p className="text-xs text-slate-700 font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-100 line-clamp-3">
                        {sub.content}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Submission ID: {sub.id.substring(0, 8)}...</span>
                      <span>Phase 4: Server-side Gemini evaluation trigger ready</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
