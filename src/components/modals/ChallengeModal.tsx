import { useState } from 'react';
import { X, Clock, Award, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import type { ChallengePreview } from '../../types/skills';

interface ChallengeModalProps {
  challenge: ChallengePreview | null;
  onClose: () => void;
}

export function ChallengeModal({ challenge, onClose }: ChallengeModalProps) {
  const [submissionText, setSubmissionText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [validationError, setValidationError] = useState('');

  if (!challenge) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submissionText.trim().length < 50) {
      setValidationError('Please provide a substantive response (at least 50 characters) addressing the deliverables.');
      return;
    }

    setValidationError('');
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmissionText('');
    setSubmitted(false);
    setValidationError('');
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
              Rubric Evaluation Focus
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
                  <label
                    htmlFor="submission"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-900 mb-1"
                  >
                    Your Solution Draft
                  </label>
                  <p className="text-xs text-slate-500 mb-2">
                    Enter your campaign strategy, audience segments, budget distribution, or ad copy variants below.
                  </p>
                  <textarea
                    id="submission"
                    rows={6}
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                    placeholder="Draft your response here. For example:&#10;1. Target Audience: B2B operations leaders in companies with 50-200 employees...&#10;2. Channel Budget: $5,000 LinkedIn Sponsored InMail, $3,000 Google Search...&#10;3. Ad Copy Variations..."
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

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-400">
                    Frontend prototype validation active.
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Validate &amp; Submit Draft</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-6 text-center space-y-3">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  Submission Validated Successfully
                </h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Your response met the required structure. In Phase 4, submissions will be securely processed by the Supabase Edge Function with Google Gemini evaluation.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Edit Response
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Done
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
