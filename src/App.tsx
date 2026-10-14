import { useState, useEffect } from 'react';
import { LayoutDashboard, Sparkles, ArrowRight } from 'lucide-react';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/useAuth';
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
  const { user, profile } = useAuth();
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengePreview | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [dashboardModalOpen, setDashboardModalOpen] = useState(false);
  const [policyType, setPolicyType] = useState<'privacy' | 'terms' | null>(null);

  // Sync dashboard open state with URL hash (#dashboard or #assessments)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#dashboard' || hash === '#assessments' || hash === '#results') {
        setDashboardModalOpen(true);
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleOpenDashboard = () => {
    setDashboardModalOpen(true);
    if (window.location.hash !== '#dashboard') {
      window.location.hash = 'dashboard';
    }
  };

  const handleCloseDashboard = () => {
    setDashboardModalOpen(false);
    if (
      window.location.hash === '#dashboard' ||
      window.location.hash === '#assessments' ||
      window.location.hash === '#results'
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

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
        onOpenDashboard={handleOpenDashboard}
      />

      {/* Authenticated User Quick-Access Banner */}
      {user && (
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white px-4 py-3 sm:px-6 shadow-xs border-b border-blue-800/80">
          <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/30 text-blue-300 shrink-0">
                <Sparkles className="h-3.5 w-3.5 text-blue-200" />
              </span>
              <span>
                Welcome back,{' '}
                <strong className="font-semibold text-white">
                  {profile?.display_name || user.email?.split('@')[0]}
                </strong>
                ! View your evaluated assessments and AI feedback reports in your dashboard.
              </span>
            </div>
            <button
              type="button"
              onClick={handleOpenDashboard}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-blue-900 hover:bg-blue-50 transition shadow-xs shrink-0 cursor-pointer"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-blue-600" />
              <span>View My Assessments</span>
              <ArrowRight className="h-3.5 w-3.5 text-blue-600" />
            </button>
          </div>
        </div>
      )}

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
        onOpenDashboard={handleOpenDashboard}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleOpenDashboard}
      />

      <UserDashboardModal
        isOpen={dashboardModalOpen}
        onClose={handleCloseDashboard}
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
