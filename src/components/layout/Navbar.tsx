import { useState } from 'react';
import { ShieldCheck, Menu, X, ArrowRight, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../contexts/useAuth';

interface NavbarProps {
  onStartAssessment: () => void;
  onExploreSkills: () => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
}

export function Navbar({
  onStartAssessment,
  onExploreSkills,
  onOpenAuth,
  onOpenDashboard,
}: NavbarProps) {
  const { user, profile, signOut, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a href="#" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-slate-900">
              SkillProof <span className="text-blue-600 font-extrabold">AI</span>
            </span>
            <span className="text-[10px] font-medium tracking-wide uppercase text-slate-700">
              Practical Skill Verification
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex md:items-center md:gap-7 text-sm font-medium text-slate-600" aria-label="Main Navigation">
          {user && (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>My Assessments</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExploreSkills}
            className="transition-colors hover:text-slate-900 cursor-pointer"
          >
            Explore Skills
          </button>
          <a href="#challenges" className="transition-colors hover:text-slate-900">
            Challenges
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-slate-900">
            How It Works
          </a>
          <a href="#pricing" className="transition-colors hover:text-slate-900">
            Pricing
          </a>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex md:items-center md:gap-3">
          {isLoading ? (
            <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-200 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100/80 transition cursor-pointer shadow-2xs"
                title={`Signed in as ${user.email}`}
              >
                <LayoutDashboard className="h-4 w-4 text-blue-600" />
                <span>My Dashboard</span>
                <span className="max-w-[120px] truncate text-[11px] font-normal text-blue-600/80">
                  ({profile?.display_name || user.email?.split('@')[0]})
                </span>
              </button>
              <button
                type="button"
                onClick={() => signOut()}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 cursor-pointer"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={onStartAssessment}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
              >
                <span>Start Assessment</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={toggleMobileMenu}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 md:hidden cursor-pointer"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 pt-3 pb-6 md:hidden">
          <div className="space-y-1">
            {user && (
              <button
                type="button"
                onClick={() => {
                  onOpenDashboard();
                  closeMobileMenu();
                }}
                className="flex items-center gap-2 w-full text-left rounded-md px-3 py-2 text-base font-semibold text-blue-600 bg-blue-50/60 hover:bg-blue-100/60"
              >
                <LayoutDashboard className="h-5 w-5 text-blue-600" />
                <span>My Assessments</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onExploreSkills();
                closeMobileMenu();
              }}
              className="block w-full text-left rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
            >
              Explore Skills
            </button>
            <a
              href="#challenges"
              onClick={closeMobileMenu}
              className="block rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
            >
              Challenges
            </a>
            <a
              href="#how-it-works"
              onClick={closeMobileMenu}
              className="block rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
            >
              How It Works
            </a>
            <a
              href="#pricing"
              onClick={closeMobileMenu}
              className="block rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
            >
              Pricing
            </a>
          </div>

          <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  <User className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onOpenDashboard();
                    closeMobileMenu();
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>My Dashboard & Assessments</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    closeMobileMenu();
                  }}
                  className="w-full rounded-lg border border-slate-300 py-2 text-center text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuth();
                    closeMobileMenu();
                  }}
                  className="w-full rounded-lg border border-slate-300 py-2.5 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onStartAssessment();
                    closeMobileMenu();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                  <span>Start Assessment</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
