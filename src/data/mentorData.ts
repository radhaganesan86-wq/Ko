export type VerdictTone = 'safe' | 'caution' | 'risky';

export interface MentorStep {
  title: string;
  detail: string;
  metric?: string;
}

export interface MentorScenario {
  id: string;
  category: string;
  shortTitle: string;
  prompt: string;
  verdictTone: VerdictTone;
  verdictLabel: string;
  /** 0 = safest possible, 100 = highest risk / scam */
  riskScore: number;
  summary: string;
  moneyImpact: {
    leftLabel: string;
    leftValue: string;
    rightLabel: string;
    rightValue: string;
  };
  steps: MentorStep[];
  smartAlternative: string;
}

export const MENTOR_SCENARIOS: MentorScenario[] = [
  {
    id: 'sneaker-emi',
    category: 'EMI & Credit',
    shortTitle: '₹3,000 sneaker on EMI vs. saving',
    prompt: 'Should I buy a ₹3,000 sneaker on EMI or save for it?',
    verdictTone: 'risky',
    verdictLabel: 'Risky — Save First',
    riskScore: 74,
    summary:
      'Skip the EMI for lifestyle wants. Paying ₹500–₹600/month in instalments locks up your future pocket money and often adds hidden processing fees or late charges.',
    moneyImpact: {
      leftLabel: '6-Month EMI (with fees)',
      leftValue: '~₹3,380',
      rightLabel: 'Save ₹500/mo × 6 mo',
      rightValue: '₹3,000',
    },
    steps: [
      {
        title: 'Check the real total price',
        detail:
          'Even "No-Cost EMI" often includes a ₹99–₹199 processing fee plus 18% GST on interest. Missing a single due date can trigger a ₹250–₹500 penalty.',
        metric: '+₹300 to ₹500 extra',
      },
      {
        title: 'Test your future cash flow',
        detail:
          'On a ₹5,000 monthly allowance, a ₹550 EMI eats 11% of your money before the month even starts—leaving less room for exams, travel, or emergencies.',
        metric: '11% locked / mo',
      },
      {
        title: 'Run the Need vs. Want filter',
        detail:
          'If your only school shoe is torn, that is a Need. If you already have wearable shoes and just want a fresh drop, it is a Want.',
      },
      {
        title: 'Use the 6-month save challenge',
        detail:
          'Auto-move ₹500/month into a separate savings jar. In 6 months you buy it debt-free—and if you lose interest along the way, you just kept ₹3,000.',
      },
    ],
    smartAlternative:
      'Save ₹500/month for 6 months (or wait for an end-of-season sale) and pay in full with zero EMI stress.',
  },
  {
    id: 'birthday-split',
    category: 'Social Spending',
    shortTitle: 'Split a ₹1,000 birthday treat',
    prompt: 'How do I split a ₹1,000 birthday treat?',
    verdictTone: 'safe',
    verdictLabel: 'Safe — Budget Friendly',
    riskScore: 18,
    summary:
      'Celebrating with friends is completely healthy when you set the budget upfront and pick a transparent split before ordering.',
    moneyImpact: {
      leftLabel: 'Solo bill on ₹5k budget',
      leftValue: '₹1,000 (20%)',
      rightLabel: '4 friends split',
      rightValue: '₹250 each',
    },
    steps: [
      {
        title: 'Cap the treat before leaving',
        detail:
          'Decide ₹1,000 is your hard ceiling—including GST and service charges. Choose snacks, pizza combos, or campus café platters with fixed pricing.',
        metric: '₹1,000 hard cap',
      },
      {
        title: 'Pick the cleanest split method',
        detail:
          'Option A (Equal Split): ₹1,000 ÷ 4 = ₹250 each. Option B (Birthday Hero): Host pays ₹400 for cake/starters, 3 friends pitch ₹200 each.',
        metric: '₹200–₹250 / head',
      },
      {
        title: 'Settle immediately via one UPI pool',
        detail:
          'Have one person pay the restaurant counter and send plain UPI payment requests to the group right away so nobody forgets or chases awkward reminders.',
      },
      {
        title: 'Log it under "Fun & Hangouts"',
        detail:
          'Keep social treats inside your 30% Wants slice for the month instead of pulling money out of your Travel or Savings bucket.',
      },
    ],
    smartAlternative:
      'Plan a ₹250/person fixed-menu combo or campus hangout so everyone celebrates comfortably without blowing next week’s allowance.',
  },
  {
    id: 'qr-receive-money',
    category: 'UPI Safety',
    shortTitle: 'QR code sent to "receive" money',
    prompt: 'Someone sent a QR code to receive money—is it safe?',
    verdictTone: 'risky',
    verdictLabel: 'Scam Alert — Do Not Scan',
    riskScore: 96,
    summary:
      'Never scan a QR code or enter your UPI PIN to receive money. That is one of India’s most common UPI fraud traps.',
    moneyImpact: {
      leftLabel: 'Expected credit',
      leftValue: '+₹0 received',
      rightLabel: 'Actual risk',
      rightValue: 'Account drained',
    },
    steps: [
      {
        title: 'Know the #1 UPI rule',
        detail:
          'Scanning a QR code and typing your 4 or 6-digit UPI PIN ALWAYS debits money from your bank account—it can never credit money in.',
        metric: 'PIN = Pay Out',
      },
      {
        title: 'Spot the urgency script',
        detail:
          'Scammers claim "I am in a hurry, just approve this QR to confirm your account" or send a fake screenshot showing a pending ₹5,000 payment.',
      },
      {
        title: 'Stop all interaction immediately',
        detail:
          'Block the sender on WhatsApp and the marketplace app. Never download screen-sharing apps like AnyDesk or TeamViewer for "customer support."',
      },
      {
        title: 'Report if money was already sent',
        detail:
          'Call the National Cyber Crime Helpline at 1930 immediately and alert your bank & parents. Fast reporting inside the first 2 hours improves recovery chances.',
        metric: 'Helpline: 1930',
      },
    ],
    smartAlternative:
      'Only share your UPI ID or mobile number with trusted buyers—real payments drop straight into your bank with zero action from you.',
  },
  {
    id: 'telegram-double-money',
    category: 'Scam Protection',
    shortTitle: '"Double money in 15 days" group',
    prompt: 'A friend suggested a "double your money in 15 days" Telegram group—should I join?',
    verdictTone: 'risky',
    verdictLabel: 'High Risk — Guaranteed Scam',
    riskScore: 98,
    summary:
      'No legitimate investment doubles money in 15 days. These Telegram task/trading schemes pay early joiners using new victims’ cash before vanishing.',
    moneyImpact: {
      leftLabel: 'Promised return',
      leftValue: '100% in 15 days',
      rightLabel: 'Realistic market avg.',
      rightValue: '~10–12% / year',
    },
    steps: [
      {
        title: 'Compare against real math',
        detail:
          'Fixed Deposits earn ~6–7% a year; long-term Indian index funds historically average ~10–12% a year. Anyone guaranteeing 2× in two weeks is lying.',
        metric: '200× unrealistic',
      },
      {
        title: 'Recognize the "small win" bait',
        detail:
          'Scammers sometimes pay you ₹200 on your first ₹100 task to build trust—then convince you to deposit ₹5,000 or ₹10,000 before freezing withdrawals.',
      },
      {
        title: 'Ignore fake profit screenshots',
        detail:
          'Admin-run chat groups are filled with bot accounts posting edited bank SMS messages and glowing testimonials.',
      },
      {
        title: 'Verify SEBI registration for real investing',
        detail:
          'Real brokers and mutual funds are regulated by SEBI and never ask you to transfer investment funds to random personal UPI IDs.',
      },
    ],
    smartAlternative:
      'Exit the group, warn your friend gently, and stick to regulated student-safe options like bank RDs or learning index investing with parents.',
  },
  {
    id: 'sip-vs-savings',
    category: 'Investing Basics',
    shortTitle: '₹500/mo Index SIP vs. savings account',
    prompt: 'Should I start a ₹500/month index SIP or keep cash in a savings account?',
    verdictTone: 'safe',
    verdictLabel: 'Safe — Long-Term Winner',
    riskScore: 22,
    summary:
      'Keep short-term cash in a savings account for emergencies, and invest money you won’t touch for 5+ years so compounding beats inflation.',
    moneyImpact: {
      leftLabel: 'Savings A/c (10 yrs @ 3.5%)',
      leftValue: '₹71,860',
      rightLabel: 'Index SIP (10 yrs @ 12%)',
      rightValue: '₹1,16,170',
    },
    steps: [
      {
        title: 'Split money by timeline',
        detail:
          'Money needed inside 1–2 years (fees, phone repair, trip) belongs in a safe savings account or RD. Money for 5–20 years can grow in an index fund.',
        metric: '5+ yr horizon',
      },
      {
        title: 'Notice how inflation eats idle cash',
        detail:
          'If your bank gives 3.5% interest while prices rise 5–6% a year, cash sitting idle slowly loses buying power over time.',
      },
      {
        title: 'Accept normal short-term ups and downs',
        detail:
          'An index SIP does not rise in a straight line—some years dip, some jump. Staying consistent monthly averages out the price automatically.',
      },
      {
        title: 'Open legally with a guardian if under 18',
        detail:
          'Teens under 18 can ask a parent to start a minor/joint RD or invest on their behalf until they get their own PAN and KYC at 18.',
      },
    ],
    smartAlternative:
      'Build a tiny ₹2,000–₹3,000 emergency cushion in cash first, then put your extra ₹500/month into a long-term compounding goal.',
  },
  {
    id: 'flash-sale-headphones',
    category: 'Needs vs. Wants',
    shortTitle: '60% off flash sale on headphones',
    prompt: 'A flash sale says 60% off headphones I don’t urgently need—should I buy now?',
    verdictTone: 'caution',
    verdictLabel: 'Caution — Pause 24 Hours',
    riskScore: 58,
    summary:
      'A 60% discount only saves money if you were already planning to buy the item. Otherwise, you spent 40% you could have kept.',
    moneyImpact: {
      leftLabel: 'Sale spending impulse',
      leftValue: '-₹1,600 gone',
      rightLabel: 'If saved @ 12% (5 yrs)',
      rightValue: '+₹2,820',
    },
    steps: [
      {
        title: 'Check the "MRP anchor" trick',
        detail:
          'Apps often inflate the crossed-out MRP so a normal ₹1,600 pair looks like a crazy "60% off ₹4,000" steal. Check price history before trusting the tag.',
      },
      {
        title: 'Ask the 24-hour cooling question',
        detail:
          'Close the app and wait 24 hours. If you still genuinely need them tomorrow—and your budget stays balanced—then consider it.',
        metric: '24-hour rule',
      },
      {
        title: 'Translate price into allowance days',
        detail:
          'If your daily safe spend is ₹115, a ₹1,600 sale item equals 14 full days of spending money. Is it worth two weeks of freedom?',
        metric: '14 days of cash',
      },
      {
        title: 'Look at what you already own',
        detail:
          'If your current earphones still work cleanly for lectures and music, upgrading early is a marketing-driven Want, not a Need.',
      },
    ],
    smartAlternative:
      'Bookmark the item on a wishlist for 7 days and move half the price into your savings jar today—you keep control over impulse sales.',
  },
];

function extractRupees(text: string): number | null {
  const match = text.replace(/,/g, '').match(/(?:₹|rs\.?|inr)\s*(\d+)/i) || text.replace(/,/g, '').match(/\b(\d{3,6})\b/);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Deterministic keyword analyzer for custom user dilemmas so judges can type
 * anything and still receive an instant, helpful breakdown without API failures.
 */
export function analyzeCustomDilemma(rawText: string): MentorScenario {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const amount = extractRupees(text);
  const amountLabel = amount ? `₹${amount.toLocaleString('en-IN')}` : 'your amount';

  if (/(qr|otp|upi pin|scam|link|kyc|blocked|collect|lottery|telegram|double money|crypto signal|loan app)/.test(lower)) {
    return {
      id: `custom-${Date.now()}`,
      category: 'Safety Check',
      shortTitle: 'Custom safety check',
      prompt: text,
      verdictTone: 'risky',
      verdictLabel: 'High Risk — Verify First',
      riskScore: 92,
      summary:
        'Your question mentions a common digital payment or scam trigger. Pause right away—never share an OTP, UPI PIN, or click urgent payment links.',
      moneyImpact: {
        leftLabel: 'If you rush & approve',
        leftValue: amount ? `Risk losing ${amountLabel}` : 'High loss risk',
        rightLabel: 'If you pause & verify',
        rightValue: '₹0 lost',
      },
      steps: [
        {
          title: 'Freeze before tapping anything',
          detail:
            'Scammers manufacture urgency so you stop thinking. Legitimate banks, friends, and buyers never rush you to enter a PIN to receive money.',
        },
        {
          title: 'Check the Golden UPI Rule',
          detail:
            'Your UPI PIN and OTP are strictly for sending money out or confirming your own transaction—never for refunds, prizes, or KYC checks.',
        },
        {
          title: 'Verify through an official channel',
          detail:
            'Call the person directly on a known number, or open your bank’s official app manually instead of trusting an SMS or WhatsApp link.',
        },
        {
          title: 'Report suspicious activity quickly',
          detail:
            'If you already transferred funds or shared credentials, call 1930 (India Cyber Crime Helpline) and tell a trusted adult immediately.',
          metric: 'Helpline: 1930',
        },
      ],
      smartAlternative:
        'Block unknown senders, ignore "guaranteed return" claims, and double-check every payment prompt inside your official banking app.',
    };
  }

  if (/(emi|bnpl|pay later|credit|borrow|loan|instalment|installment)/.test(lower)) {
    const estCost = amount ? Math.round(amount * 1.12) : null;
    const monthlySave = amount ? Math.max(100, Math.round(amount / 6)) : 500;
    return {
      id: `custom-${Date.now()}`,
      category: 'EMI & Debt Check',
      shortTitle: 'Custom EMI dilemma',
      prompt: text,
      verdictTone: 'risky',
      verdictLabel: 'Risky — Prefer Saving',
      riskScore: 72,
      summary:
        'Borrowing or using EMI as a student locks up future pocket money and risks fees. Saving first almost always keeps you safer and wealthier.',
      moneyImpact: {
        leftLabel: 'Estimated EMI total',
        leftValue: estCost ? `~₹${estCost.toLocaleString('en-IN')}` : 'Price + fees',
        rightLabel: '6-month save plan',
        rightValue: `₹${monthlySave.toLocaleString('en-IN')}/mo`,
      },
      steps: [
        {
          title: 'Calculate the hidden cost',
          detail:
            'Look beyond the monthly headline number for processing fees, GST, and late payment penalties that raise the final price.',
        },
        {
          title: 'Check monthly budget strain',
          detail:
            'Make sure any fixed monthly commitment stays comfortably under 15% of your reliable pocket money—never assume future bonus cash.',
        },
        {
          title: 'Separate Need from Want',
          detail:
            'Only consider instalments for true essentials (like a required study laptop) with guardian support—never for trends or gadgets.',
        },
        {
          title: 'Try the save-ahead plan',
          detail: `Putting aside roughly ₹${monthlySave.toLocaleString('en-IN')}/month lets you buy cleanly without owing anyone a rupee.`,
        },
      ],
      smartAlternative:
        'Delay the purchase until you have saved 100% of the price in cash—debt-free purchases feel way better.',
    };
  }

  if (/(split|party|treat|birthday|dinner|cafe|trip|friends)/.test(lower)) {
    const perPerson = amount ? Math.round(amount / 4) : null;
    return {
      id: `custom-${Date.now()}`,
      category: 'Social Budget',
      shortTitle: 'Custom split dilemma',
      prompt: text,
      verdictTone: 'safe',
      verdictLabel: 'Safe — Plan the Cap',
      riskScore: 20,
      summary:
        'Spending with friends is great when you decide the total cap upfront, agree on the split before ordering, and stick to your monthly Wants slice.',
      moneyImpact: {
        leftLabel: 'Total plan',
        leftValue: amount ? amountLabel : 'Set a firm cap',
        rightLabel: 'Est. 4-way split',
        rightValue: perPerson ? `₹${perPerson.toLocaleString('en-IN')} / person` : 'Divide equally',
      },
      steps: [
        {
          title: 'Set the group budget before arriving',
          detail:
            'Share a quick message in the group chat agreeing on an approximate per-person limit so nobody feels awkward at bill time.',
        },
        {
          title: 'Factor in GST and service charges',
          detail:
            'Restaurant bills in India typically add 5%–18% GST and sometimes service charges—leave a small buffer under your limit.',
        },
        {
          title: 'Use instant UPI settlement',
          detail:
            'One person pays the bill and sends everyone their exact share immediately on UPI while you are still together.',
        },
        {
          title: 'Keep it inside your 30% Wants',
          detail:
            'Enjoy the outing guilt-free as long as it does not cut into your Food essentials, commute fare, or Day-1 savings.',
        },
      ],
      smartAlternative:
        'Pick fixed-price combos or shareable platters so the final bill stays predictable for every friend’s pocket money.',
    };
  }

  if (/(sip|invest|mutual fund|index|fd|rd|compound|save|saving)/.test(lower)) {
    return {
      id: `custom-${Date.now()}`,
      category: 'Savings & Growth',
      shortTitle: 'Custom saving dilemma',
      prompt: text,
      verdictTone: 'safe',
      verdictLabel: 'Safe — Smart Habit',
      riskScore: 24,
      summary:
        'Thinking about saving or investing early puts time on your side. Match safe options to short goals and long-term compounding to 5+ year goals.',
      moneyImpact: {
        leftLabel: 'Short-term (<2 yrs)',
        leftValue: 'Savings A/c / RD',
        rightLabel: 'Long-term (5+ yrs)',
        rightValue: 'Index SIP / PPF',
      },
      steps: [
        {
          title: 'Keep a small emergency cushion',
          detail:
            'Before locking money away, set aside a tiny cash buffer for surprise college fees, phone repairs, or medical needs.',
        },
        {
          title: 'Choose the bucket by timeline',
          detail:
            'Cash needed soon should stay safe and liquid. Money you won’t touch for 5+ years can grow through compounding.',
        },
        {
          title: 'Automate Day-1 saving',
          detail:
            'Saving a fixed slice—even ₹500/month—right when your allowance arrives beats saving whatever is left on Day 30.',
        },
        {
          title: 'Involve a parent if under 18',
          detail:
            'Ask a guardian to help open a student/minor RD or explain regulated options so everything stays safe and legal.',
        },
      ],
      smartAlternative:
        'Start small right now in the Goal & Compounding Calculator tab to test how your monthly amount grows over 5, 10, and 20 years.',
    };
  }

  return {
    id: `custom-${Date.now()}`,
    category: 'Smart Check',
    shortTitle: 'Custom money dilemma',
    prompt: text,
    verdictTone: 'caution',
    verdictLabel: 'Caution — Check Budget First',
    riskScore: 48,
    summary:
      'Before saying yes to any money decision, run the 3-step student check: Need vs. Want, 24-hour pause, and whether your 20% savings goal stays intact.',
    moneyImpact: {
      leftLabel: 'Decision size',
      leftValue: amount ? amountLabel : 'Check exact ₹ cost',
      rightLabel: 'Golden student rule',
      rightValue: 'Save 20% first',
    },
    steps: [
      {
        title: 'Classify as a Need or Want',
        detail:
          'Needs keep your studies, commute, or health going. Wants add fun or comfort—still totally okay, just budgeted inside your 30% slice.',
      },
      {
        title: 'Apply the 24-hour rule',
        detail:
          'Wait a full day before paying for anything non-urgent. Most impulse urges fade once the excitement wears off.',
      },
      {
        title: 'Check your monthly buffer',
        detail:
          'Open the Pocket Money Budgeter to verify that spending this amount will not push you into borrowing before month-end.',
      },
      {
        title: 'Watch out for hidden extras',
        detail:
          'Include GST, delivery fees, subscriptions, or maintenance costs—not just the headline price tag.',
      },
    ],
    smartAlternative:
      'Compare two cheaper options before committing, and make sure your core monthly savings stays untouched.',
  };
}
