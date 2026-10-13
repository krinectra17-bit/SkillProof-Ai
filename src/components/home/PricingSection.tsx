import { Check, ArrowRight } from 'lucide-react';

interface PricingProps {
  onStartFree: () => void;
}

export function PricingSection({ onStartFree }: PricingProps) {
  return (
    <section id="pricing" className="py-16 sm:py-24 bg-slate-50 border-t border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Transparent Access
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Simple, Accessible Pricing
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Get started completely free. Practical skill verification is open to students, freshers,
            and career switchers.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 max-w-4xl mx-auto">
          {/* Free Tier (Active) */}
          <div className="rounded-2xl border-2 border-blue-600 bg-white p-8 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
                  Starter Free
                </span>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  Current Free Tier
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900">$0</span>
                <span className="text-sm text-slate-500 font-medium">/ month</span>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Ideal for individuals looking to test their skills and build an initial portfolio.
              </p>

              <ul className="mt-6 space-y-3 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Access to all active Digital Marketing challenges</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>3 Free rubric-based AI evaluations per month</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Strengths, weaknesses &amp; improvement recommendations</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Public shareable portfolio profile link</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <button
                type="button"
                onClick={onStartFree}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
              >
                <span>Get Started Free</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Proposed Pro Plan (Roadmap Preview) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm flex flex-col justify-between opacity-90">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Professional Track
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  Proposed Future Tier
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900">$12</span>
                <span className="text-sm text-slate-500 font-medium">/ month (Proposed)</span>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Designed for active job seekers completing multiple challenges across categories.
              </p>

              <ul className="mt-6 space-y-3 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Unlimited monthly scenario evaluations</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Multi-skill category access as new tracks launch</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Detailed rubric breakdown across all sub-criteria</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Custom portfolio branding and PDF export</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <button
                type="button"
                disabled
                className="w-full rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400 cursor-not-allowed text-center"
              >
                Proposed Plan (Billing Inactive)
              </button>
              <p className="mt-2 text-[11px] text-center text-slate-400">
                Payment processing is intentionally not enabled in the current release.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
