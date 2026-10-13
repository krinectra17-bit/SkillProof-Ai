import { ShieldCheck } from 'lucide-react';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export function Footer({ onOpenPrivacy, onOpenTerms }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-base font-bold text-slate-900">
                SkillProof <span className="text-blue-600">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Don't Just Show Your Certificate. Prove Your Skills. Practical scenario-based skill
              assessments, structured rubric evaluation, and shareable project portfolios for job seekers and career switchers.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#skills" className="hover:text-slate-900 transition-colors">
                  Explore Skills
                </a>
              </li>
              <li>
                <a href="#challenges" className="hover:text-slate-900 transition-colors">
                  Digital Marketing Track
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
                  How Evaluation Works
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-slate-900 transition-colors">
                  Free Plan & Pricing
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Governance */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Trust & Legal</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="hover:text-slate-900 transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTerms}
                  className="hover:text-slate-900 transition-colors cursor-pointer text-left"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Regulatory & Ethical AI Disclaimer */}
        <div className="mt-10 border-t border-slate-200 pt-6">
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200/80 text-xs leading-relaxed text-slate-500">
            <span className="font-semibold text-slate-700">Transparency Notice:</span> SkillProof AI assessments provide practical evaluation and feedback for skill development and portfolio demonstrations. They are not accredited educational degrees, officially recognized certifications, or guarantees of employment. AI-assisted evaluations provide feedback against explicit rubrics, and users should review suggestions critically.
          </div>
          <div className="mt-6 flex flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
            <p>&copy; {new Date().getFullYear()} SkillProof AI. All rights reserved.</p>
            <p>Built with React, TypeScript &amp; Tailwind CSS.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
