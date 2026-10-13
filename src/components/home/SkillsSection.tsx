import { useState } from 'react';
import {
  Megaphone,
  Table2,
  Code2,
  Palette,
  ArrowRight,
  Clock,
  BarChart,
  CheckCircle,
} from 'lucide-react';
import {
  INITIAL_SKILL_CATEGORIES,
  SAMPLE_CHALLENGES,
} from '../../types/skills';
import type { SkillCategory, ChallengePreview } from '../../types/skills';

interface SkillsSectionProps {
  onSelectChallenge: (challenge: ChallengePreview) => void;
}

export function SkillsSection({ onSelectChallenge }: SkillsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('digital-marketing');

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'digital-marketing':
        return <Megaphone className="h-5 w-5 text-blue-600" />;
      case 'excel-analytics':
        return <Table2 className="h-5 w-5 text-emerald-600" />;
      case 'web-development':
        return <Code2 className="h-5 w-5 text-indigo-600" />;
      case 'graphic-design':
        return <Palette className="h-5 w-5 text-amber-600" />;
      default:
        return <BarChart className="h-5 w-5 text-blue-600" />;
    }
  };

  const activeCategoryData: SkillCategory | undefined = INITIAL_SKILL_CATEGORIES.find(
    (c) => c.slug === selectedCategory
  );

  return (
    <section id="skills" className="py-16 sm:py-24 bg-slate-50 border-y border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Modular Assessment Architecture
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Explore Practical Skill Tracks
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Launch with real-world Digital Marketing assessments. Additional vocational categories
            are structured on the same modular rubric framework.
          </p>
        </div>

        {/* Category Cards Grid */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INITIAL_SKILL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`flex flex-col text-left rounded-xl p-5 transition cursor-pointer border ${
                  isSelected
                    ? 'bg-white border-blue-600 shadow-md ring-2 ring-blue-600/10'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 border border-slate-200">
                    {getCategoryIcon(cat.slug)}
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      cat.isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    {cat.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900">{cat.name}</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed flex-1">
                  {cat.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-medium text-slate-500">
                  {cat.isActive ? (
                    <span className="text-blue-600 font-semibold flex items-center gap-1">
                      {cat.challengeCount} Active Challenges Available
                    </span>
                  ) : (
                    <span>Planned in Roadmap</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Category Detail & Challenges */}
        <div id="challenges" className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-6 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  {activeCategoryData?.badge}
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-xs text-slate-500">
                  {activeCategoryData?.name}
                </span>
              </div>
              <h3 className="mt-1 text-2xl font-bold text-slate-900">
                {activeCategoryData?.name} Challenges
              </h3>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                {activeCategoryData?.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeCategoryData?.coreFocusAreas.slice(0, 3).map((area, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  <CheckCircle className="h-3 w-3 text-blue-600" />
                  {area}
                </span>
              ))}
            </div>
          </div>

          {/* Active Challenges List */}
          {selectedCategory === 'digital-marketing' ? (
            <div className="mt-8 space-y-4">
              {SAMPLE_CHALLENGES.map((challenge, index) => (
                <div
                  key={challenge.id}
                  className="rounded-xl border border-slate-200 p-5 transition hover:border-slate-300 hover:shadow-sm bg-white"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                          {index + 1}
                        </span>
                        <h4 className="text-base font-bold text-slate-900">
                          {challenge.title}
                        </h4>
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

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {challenge.scenario}
                      </p>

                      <div className="pt-1">
                        <span className="text-[11px] font-semibold text-slate-700 block">
                          Required Deliverables:
                        </span>
                        <ul className="mt-1 grid grid-cols-1 gap-1 text-xs text-slate-600 sm:grid-cols-2">
                          {challenge.deliverables.map((item, dIdx) => (
                            <li key={dIdx} className="flex items-start gap-1.5">
                              <span className="text-blue-600 text-xs mt-0.5">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between self-stretch gap-4 sm:border-l sm:border-slate-100 sm:pl-6 sm:shrink-0">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                        <Clock className="h-3.5 w-3.5" />
                        <span>~{challenge.estimatedMinutes} mins</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectChallenge(challenge)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:w-auto cursor-pointer"
                      >
                        <span>Start Assessment</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed border-slate-300 p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                {getCategoryIcon(selectedCategory)}
              </div>
              <h4 className="mt-3 text-base font-bold text-slate-900">
                {activeCategoryData?.name} is in Development
              </h4>
              <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">
                We are actively curating authentic workplace challenge rubrics for this discipline.
                Digital Marketing is currently live for practice and evaluation.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('digital-marketing')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <span>View Live Digital Marketing Challenges</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
