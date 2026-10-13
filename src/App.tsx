import { useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Hero } from './components/home/Hero';
import { SkillsSection } from './components/home/SkillsSection';
import { HowItWorks } from './components/home/HowItWorks';
import { PricingSection } from './components/home/PricingSection';
import { Footer } from './components/layout/Footer';
import { ChallengeModal } from './components/modals/ChallengeModal';
import { AuthModal } from './components/modals/AuthModal';
import { PolicyModal } from './components/modals/PolicyModal';
import { SAMPLE_CHALLENGES } from './types/skills';
import type { ChallengePreview } from './types/skills';

export default function App() {
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengePreview | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [policyType, setPolicyType] = useState<'privacy' | 'terms' | null>(null);

  const handleStartPrimaryAssessment = () => {
    // Open the primary sample challenge (B2B SaaS Lead Gen)
    setSelectedChallenge(SAMPLE_CHALLENGES[0]);
  };

  const handleScrollToSkills = () => {
    const el = document.getElementById('skills');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* Navigation */}
      <Navbar
        onStartAssessment={() => setAuthModalOpen(true)}
        onExploreSkills={handleScrollToSkills}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        <Hero
          onStartAssessment={handleStartPrimaryAssessment}
          onExploreSkills={handleScrollToSkills}
        />
        <SkillsSection onSelectChallenge={(challenge) => setSelectedChallenge(challenge)} />
        <HowItWorks />
        <PricingSection onStartFree={handleStartPrimaryAssessment} />
      </main>

      {/* Footer */}
      <Footer
        onOpenPrivacy={() => setPolicyType('privacy')}
        onOpenTerms={() => setPolicyType('terms')}
      />

      {/* Modals & Dialogs */}
      <ChallengeModal
        challenge={selectedChallenge}
        onClose={() => setSelectedChallenge(null)}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <PolicyModal
        type={policyType}
        onClose={() => setPolicyType(null)}
      />
    </div>
  );
}
