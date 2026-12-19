export interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  takeaway: string;
  explanation: string;
}

export interface QuizBadge {
  id: 'master' | 'shield' | 'learner';
  title: string;
  tierLabel: string;
  description: string;
  imageSrc: string;
  accentColor: string;
}

export const QUIZ_BADGES: Record<'master' | 'shield' | 'learner', QuizBadge> = {
  master: {
    id: 'master',
    title: 'MoneyWise Master',
    tierLabel: 'Gold Tier · 5 / 5 Score',
    description:
      'Spot-on judgment! You know how to block UPI scams, balance needs vs. wants, and harness compounding early.',
    imageSrc: '/src/assets/images/badge_moneywise_master_1797698615775.jpg',
    accentColor: '#EAB308',
  },
  shield: {
    id: 'shield',
    title: 'Scam Shield Scout',
    tierLabel: 'Emerald Tier · 3–4 / 5 Score',
    description:
      'Solid instincts! You caught most money traps. Review the missed takeaway to stay 100% scam-proof.',
    imageSrc: '/src/assets/images/badge_scam_shield_1797698617667.jpg',
    accentColor: '#10B981',
  },
  learner: {
    id: 'learner',
    title: 'Rising Money Learner',
    tierLabel: 'Starter Tier · 0–2 / 5 Score',
    description:
      'Great first run! Financial literacy is a superpower — skim the takeaways below and try once more for the Gold badge.',
    imageSrc: '/src/assets/images/badge_rising_learner_1797698618492.jpg',
    accentColor: '#94A39D',
  },
};

export function getBadgeForScore(score: number): QuizBadge {
  if (score >= 5) return QUIZ_BADGES.master;
  if (score >= 3) return QUIZ_BADGES.shield;
  return QUIZ_BADGES.learner;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    topic: 'UPI Safety',
    question:
      'You are selling old textbooks on a marketplace app. A buyer sends a UPI QR code and says: "Scan this and enter your UPI PIN to receive ₹800." What should you do?',
    options: [
      'Scan it and enter your PIN so the money arrives quickly',
      'Decline immediately — you never need a UPI PIN to receive money',
      'Try entering a ₹1 test amount first to verify the buyer',
      'Share a screenshot of your UPI app settings with the buyer',
    ],
    correctIndex: 1,
    takeaway: 'Golden Rule: Entering your UPI PIN always sends money out — never receives it.',
    explanation:
      'This is the classic collect-request/QR scam. Legitimate buyers only need your UPI ID or mobile number to pay you; no PIN or QR scan is ever required to accept incoming cash.',
  },
  {
    id: 2,
    topic: 'Phishing & KYC',
    question:
      'You get an urgent SMS saying: "Your UPI & bank account will be blocked in 2 hours. Update KYC at bit.ly/kyc-fix99." What is the safest move?',
    options: [
      'Click the link right away and verify your debit card number',
      'Forward the SMS to your college group to ask if others got it',
      'Ignore the link and check directly inside your official bank app or helpline',
      'Call the random mobile number mentioned in the SMS and read your OTP',
    ],
    correctIndex: 2,
    takeaway: 'Real banks never send shortened links threatening instant account blocks.',
    explanation:
      'Scammers use fear and tight deadlines ("2 hours left") to rush you into fake websites. Always open your official banking app manually and never share an OTP over a call.',
  },
  {
    id: 3,
    topic: 'Budgeting',
    question:
      'Following the classic 50 / 30 / 20 student budgeting rule, how should you roughly divide a ₹5,000 monthly pocket money?',
    options: [
      '₹2,500 on needs, ₹1,500 on wants, and ₹1,000 into savings',
      '₹4,000 on wants, ₹1,000 on needs, and ₹0 saved until your first job',
      '₹2,500 on subscriptions, ₹2,000 on snacks, and ₹500 on metro fare',
      'Spend freely all month and save only whatever coins are left on Day 30',
    ],
    correctIndex: 0,
    takeaway: 'Save first (20%) on Day 1 instead of saving whatever happens to be left over.',
    explanation:
      '50% covers essentials (food, travel, college notes), 30% funds fun and hangouts guilt-free, and 20% (₹1,000 here) builds your savings habit automatically.',
  },
  {
    id: 4,
    topic: 'Needs vs. Wants',
    question:
      'Which of these student expenses is clearly a "Need" rather than a "Want"?',
    options: [
      'A limited-edition sneaker drop advertised at 40% off',
      'Upgrading from working wired earphones to flagship noise-cancelling buds',
      'A monthly metro/bus pass required to reach your school or college',
      'Paying extra late-night delivery fees for dessert instead of canteen food',
    ],
    correctIndex: 2,
    takeaway: 'A Need keeps your daily life, health, or studies moving. Discounts do not turn a Want into a Need.',
    explanation:
      'Commuting to classes is essential for your education. Flash sales and 40%-off banners trigger impulse spending on Wants — try the 24-hour pause rule before buying them.',
  },
  {
    id: 5,
    topic: 'Compounding',
    question:
      'Why does starting a ₹500/month saving habit at age 17 often beat waiting until age 30 to save more?',
    options: [
      'Banks charge younger students higher fees to withdraw money',
      'Time lets compounding earn returns on top of your earlier returns',
      'Saving early automatically removes all stock market ups and downs',
      '₹500 saved as a teenager never loses value to inflation',
    ],
    correctIndex: 1,
    takeaway: 'Time is your biggest unfair advantage — your money earns its own money.',
    explanation:
      'With compounding, each year’s growth stacks on top of previous growth, creating a snowball curve over 10–20 years. Starting small early builds both wealth and discipline.',
  },
];
