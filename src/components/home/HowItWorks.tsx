import { FileEdit, CheckSquare, Sparkles, FolderKanban } from 'lucide-react';

export function HowItWorks() {
  const steps = [
    {
      number: '01',
      icon: <FileEdit className="h-6 w-6 text-blue-600" />,
      title: 'Select a Workplace Challenge',
      description:
        'Choose an authentic business scenario instead of multiple-choice questions. Each challenge includes clear constraints, goals, and required deliverables.',
    },
    {
      number: '02',
      icon: <CheckSquare className="h-6 w-6 text-blue-600" />,
      title: 'Submit Structured Deliverables',
      description:
        'Formulate your solution using input fields tailored to the challenge—such as campaign architectures, target audience definitions, ad copy variants, or budget tables.',
    },
    {
      number: '03',
      icon: <Sparkles className="h-6 w-6 text-blue-600" />,
      title: 'Rubric-Grounded Evaluation',
      description:
        'Submissions are evaluated server-side against explicit, predefined criteria. You receive clear feedback highlighting specific strengths, gaps, and actionable improvement steps.',
    },
    {
      number: '04',
      icon: <FolderKanban className="h-6 w-6 text-blue-600" />,
      title: 'Share Proof-of-Work Portfolios',
      description:
        'Publish completed assessments to your shareable portfolio with fine-grained visibility controls to demonstrate proven practical competence to recruiters and clients.',
    },
  ];

  return (
    <section id="how-it-works" className="py-16 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Evaluation Methodology
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            How SkillProof AI Works
          </h2>
          <p className="mt-4 text-base text-slate-600">
            A transparent four-step process engineered to validate practical problem solving,
            not just memorized terminology.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.number}
              className="relative rounded-xl border border-slate-200 bg-slate-50/50 p-6 transition hover:bg-white hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 border border-blue-100">
                  {step.icon}
                </div>
                <span className="text-2xl font-black text-slate-300">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Assessment Evaluation Principles */}
        <div className="mt-16 rounded-2xl border border-blue-100 bg-blue-50/40 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Explicit Rubric Criteria
              </h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Scores reflect documented rubrics—not arbitrary length. Wordy answers without substance do not receive higher marks.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Actionable Feedback
              </h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Each evaluation provides targeted suggestions and recommended follow-up exercises to help you master specific practical competencies.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Controllable Visibility
              </h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Your submissions remain private by default. You control exactly which completed projects are made visible on your public portfolio link.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
