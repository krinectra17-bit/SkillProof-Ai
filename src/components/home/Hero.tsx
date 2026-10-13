import { ArrowRight, CheckCircle2, Award, FileText, Share2 } from 'lucide-react';

interface HeroProps {
  onStartAssessment: () => void;
  onExploreSkills: () => void;
}

export function Hero({ onStartAssessment, onExploreSkills }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-white pt-12 pb-20 md:pt-20 md:pb-28">
      {/* Background Subtle Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#1e293b 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
            <span className="flex h-2 w-2 rounded-full bg-blue-600"></span>
            Real-World Challenge Assessments
          </div>

          {/* Primary Headline */}
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Don't Just Show Your Certificate.{' '}
            <span className="text-blue-600">Prove Your Skills.</span>
          </h1>

          {/* Subheading */}
          <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
            Complete scenario-based workplace challenges, receive objective rubric-driven feedback,
            and build a verified portfolio of real projects that demonstrate what you can actually do.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onStartAssessment}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/30 sm:w-auto cursor-pointer"
            >
              <span>Start Assessment</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onExploreSkills}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400 sm:w-auto cursor-pointer"
            >
              <span>Explore Skill Challenges</span>
            </button>
          </div>

          {/* Transparent Value Points - Honest, No False Claims */}
          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600">
              <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
              <span>Real Workplace Case Studies</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600">
              <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
              <span>Objective Rubric Scoring</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600">
              <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
              <span>Shareable Public Portfolio</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Preview Card */}
        <div className="mx-auto mt-14 max-w-4xl">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-2 shadow-sm ring-1 ring-slate-900/5 sm:p-4">
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700 font-bold text-sm">
                    DM
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                      Sample Active Challenge
                    </span>
                    <h2 className="text-lg font-bold text-slate-900">
                      B2B SaaS Lead Generation Campaign Plan
                    </h2>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                    Difficulty: Intermediate
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
                    Est. 45 mins
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200/80 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <FileText className="h-4 w-4 text-blue-600" />
                    1. Real Scenario
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    Given an $8,000 budget and product specifications, allocate ad spend across channels and craft conversion copy.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200/80 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Award className="h-4 w-4 text-blue-600" />
                    2. Explicit Rubric
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    Evaluated on channel fit, ICP precision, value messaging resonance, and realistic CPA math.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200/80 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Share2 className="h-4 w-4 text-blue-600" />
                    3. Proof Artifact
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    Saved as a demonstrable project artifact you can share with employers and clients.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
                <p className="text-xs text-slate-500">
                  Ready to test your Digital Marketing fundamentals?
                </p>
                <button
                  type="button"
                  onClick={onStartAssessment}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  <span>Try Challenge Now</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
