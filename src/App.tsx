import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Hero } from './components/home/Hero';
import { SkillsSection } from './components/home/SkillsSection';
import { HowItWorks } from './components/home/HowItWorks';
import { PricingSection } from './components/home/PricingSection';
import { Footer } from './components/layout/Footer';
import { ChallengeModal } from './components/modals/ChallengeModal';
import { AuthModal } from './components/modals/AuthModal';
import { PolicyModal } from './components/modals/PolicyModal';
import { UserDashboardModal } from './components/dashboard/UserDashboardModal';
import { SAMPLE_CHALLENGES } from './types/skills';
import type { ChallengePreview } from './types/skills';

function MainApp() {
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengePreview | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [dashboardModalOpen, setDashboardModalOpen] = useState(false);
  const [policyType, setPolicyType] = useState<'privacy' | 'terms' | null>(null);

  const handleStartPrimaryAssessment = () => {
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
        onStartAssessment={handleStartPrimaryAssessment}
        onExploreSkills={handleScrollToSkills}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenDashboard={() => setDashboardModalOpen(true)}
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
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenDashboard={() => setDashboardModalOpen(true)}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <UserDashboardModal
        isOpen={dashboardModalOpen}
        onClose={() => setDashboardModalOpen(false)}
        onStartNewAssessment={() => {
          setSelectedChallenge(SAMPLE_CHALLENGES[0]);
        }}
      />

      <PolicyModal
        type={policyType}
        onClose={() => setPolicyType(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
