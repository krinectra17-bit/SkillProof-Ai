import { X, ShieldCheck } from 'lucide-react';

interface PolicyModalProps {
  type: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function PolicyModal({ type, onClose }: PolicyModalProps) {
  if (!type) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 p-6 sm:p-8 my-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            {type === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
          </h3>
        </div>

        <div className="max-h-[65vh] overflow-y-auto space-y-4 text-xs text-slate-600 leading-relaxed pr-2">
          {type === 'privacy' ? (
            <>
              <p>
                <strong>Last Updated: October 2026</strong>
              </p>
              <h4 className="font-bold text-slate-900 text-sm">1. Information We Collect</h4>
              <p>
                SkillProof AI collects your email address and profile display name upon registration, as well as the text content of your assessment submissions and public portfolio selections.
              </p>
              <h4 className="font-bold text-slate-900 text-sm">2. Use of Information</h4>
              <p>
                We use your information exclusively to provide assessment evaluation, record your learning history, and render your portfolio according to your chosen privacy settings. Submissions are private by default unless you explicitly publish them.
              </p>
              <h4 className="font-bold text-slate-900 text-sm">3. AI Evaluation &amp; Data Security</h4>
              <p>
                Assessment submissions are evaluated server-side through structured prompts. We enforce strict Row Level Security (RLS) on database tables to guarantee that other users cannot access your private submissions or evaluations.
              </p>
              <h4 className="font-bold text-slate-900 text-sm">4. Data Retention and Rights</h4>
              <p>
                You may update your profile or delete your account at any time. We do not sell your personal data to third parties or advertising brokers.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Last Updated: October 2026</strong>
              </p>
              <h4 className="font-bold text-slate-900 text-sm">1. Purpose and Educational Scope</h4>
              <p>
                SkillProof AI provides scenario-based assessments for practical practice, constructive feedback, and personal portfolio display. SkillProof AI assessments are not accredited academic credentials, government-recognized certifications, or guarantees of employment or job placement.
              </p>
              <h4 className="font-bold text-slate-900 text-sm">2. AI-Assisted Evaluation</h4>
              <p>
                Evaluations are performed by AI models applied against predefined rubrics. While designed to be rigorous and constructive, AI evaluations are assistive and may contain inaccuracies. They should not be regarded as absolute or legally binding assessments of human ability.
              </p>
              <h4 className="font-bold text-slate-900 text-sm">3. Acceptable Use</h4>
              <p>
                Users agree not to submit abusive, infringing, or malicious content, nor attempt to bypass rate limits, server controls, or database security policies.
              </p>
              <h4 className="font-bold text-slate-900 text-sm">4. Portfolio Visibility</h4>
              <p>
                Users are solely responsible for content they choose to publish to their public portfolio URL.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
