/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Compass, ShieldCheck, TrendingUp, Wallet } from 'lucide-react';
import BudgeterTab from './components/BudgeterTab';
import CalculatorTab from './components/CalculatorTab';
import MentorTab from './components/MentorTab';
import QuizTab from './components/QuizTab';
import { BudgetState, DEFAULT_BUDGET } from './lib/finance';

type ActiveTab = 'budgeter' | 'calculator' | 'quiz' | 'mentor';

const STORAGE_KEYS = {
  budget: 'moneywise_budget_v1',
  saving: 'moneywise_monthly_saving_v1',
  bestScore: 'moneywise_best_quiz_score_v1',
};

const NAV_TABS: Array<{
  id: ActiveTab;
  label: string;
  mobileLabel: string;
  icon: typeof Wallet;
}> = [
  { id: 'budgeter', label: 'Budgeter', mobileLabel: 'Budgeter', icon: Wallet },
  { id: 'calculator', label: 'Compounding', mobileLabel: 'Calculator', icon: TrendingUp },
  { id: 'quiz', label: 'Scam Quiz', mobileLabel: 'Quiz', icon: ShieldCheck },
  { id: 'mentor', label: 'AI Money Mentor', mobileLabel: 'Mentor', icon: Compass },
];

function loadBudget(): BudgetState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.budget);
    if (!raw) return DEFAULT_BUDGET;
    const parsed = JSON.parse(raw) as Partial<BudgetState>;
    return {
      allowance: typeof parsed.allowance === 'number' ? parsed.allowance : DEFAULT_BUDGET.allowance,
      food: typeof parsed.food === 'number' ? parsed.food : DEFAULT_BUDGET.food,
      travel: typeof parsed.travel === 'number' ? parsed.travel : DEFAULT_BUDGET.travel,
      savings: typeof parsed.savings === 'number' ? parsed.savings : DEFAULT_BUDGET.savings,
      other: typeof parsed.other === 'number' ? parsed.other : DEFAULT_BUDGET.other,
    };
  } catch {
    return DEFAULT_BUDGET;
  }
}

function loadMonthlySaving(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.saving);
    if (!raw) return 500;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : 500;
  } catch {
    return 500;
  }
}

function loadBestScore(): number | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.bestScore);
    if (raw === null) return null;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 && num <= 5 ? num : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('budgeter');
  const [budget, setBudget] = useState<BudgetState>(loadBudget);
  const [monthlySaving, setMonthlySaving] = useState<number>(loadMonthlySaving);
  const [bestQuizScore, setBestQuizScore] = useState<number | null>(loadBestScore);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.budget, JSON.stringify(budget));
    } catch {
      // Ignore storage quota issues
    }
  }, [budget]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saving, String(monthlySaving));
    } catch {
      // Ignore storage quota issues
    }
  }, [monthlySaving]);

  useEffect(() => {
    if (bestQuizScore === null) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.bestScore, String(bestQuizScore));
    } catch {
      // Ignore storage quota issues
    }
  }, [bestQuizScore]);

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreCompounding = (amount: number) => {
    setMonthlySaving(Math.max(100, Math.round(amount)));
    handleTabChange('calculator');
  };

  const handleQuizComplete = (score: number) => {
    setBestQuizScore((prev) => (prev === null ? score : Math.max(prev, score)));
  };

  return (
    <div className="min-h-screen bg-[#0B0F0E] text-[#F2F6F4] flex flex-col">
      {/* Top Bar Contract: Brand | Nav Tabs | 1 Primary Action */}
      <header className="sticky top-0 z-30 h-14 border-b border-white/[0.08] bg-[#0B0F0E]/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => handleTabChange('budgeter')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 rounded-md"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="24" height="24" rx="6" fill="#13221C" stroke="rgba(16,185,129,0.45)" />
              <path
                d="M6 16L10 11.5L13 14L18 8"
                stroke="#10B981"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14.5 8H18V11.5"
                stroke="#F5C451"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-base font-bold tracking-tight text-[#F2F6F4]">
              MoneyWise AI
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Tabs */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex h-full items-center gap-7"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex h-full items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                    isActive
                      ? 'text-[#F2F6F4]'
                      : 'text-[#8FA099] hover:text-[#D6DFDB]'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-emerald-400 to-[#EAB308]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleTabChange(activeTab === 'mentor' ? 'quiz' : 'mentor')}
              className="inline-flex min-h-[36px] items-center rounded-lg bg-[#EAB308] px-3.5 py-1.5 text-xs font-bold text-[#0E1109] transition-colors hover:bg-[#F5C451] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]/60"
            >
              {activeTab === 'mentor' ? 'Take Quiz' : 'Ask Mentor'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-6 pb-24 sm:px-6 md:pt-9 md:pb-12">
        {activeTab === 'budgeter' && (
          <BudgeterTab
            budget={budget}
            onChange={setBudget}
            onExploreCompounding={handleExploreCompounding}
          />
        )}

        {activeTab === 'calculator' && (
          <CalculatorTab
            monthlySaving={monthlySaving}
            onMonthlySavingChange={setMonthlySaving}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizTab
            bestScore={bestQuizScore}
            onComplete={handleQuizComplete}
            onNavigateTab={(tab) => handleTabChange(tab)}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorTab onNavigateTab={(tab) => handleTabChange(tab)} />
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="hidden border-t border-white/[0.06] py-6 md:block">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 text-xs text-[#7E8F88]">
          <span>MoneyWise AI · Built for Indian students &amp; young savers</span>
          <span>Educational estimates only · Your data stays in your browser</span>
        </div>
      </footer>

      {/* Mobile Bottom Tab Navigation (58px high; sticky total 114px < 15% viewport) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 h-[58px] border-t border-white/[0.08] bg-[#0B0F0E]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-full grid-cols-4">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-emerald-300' : 'text-[#84948E]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${isActive ? 'text-[#F5C451]' : 'text-[#84948E]'}`}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">{tab.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
