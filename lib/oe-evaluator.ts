import { CriterionResult, WritingEvaluation, WritingPrompt } from "./oe-types";

const BLAME_OR_SUBJECTIVE_PATTERNS = [
  /\b(lazy|careless|carelessly|negligent|stupid|idiot|incompetent|useless)\b/i,
  /\b(as usual|always|never|obviously|everyone knows)\b/i,
  /\b(ruined|terrible|horrible|awful|bad\b|super slow|very slow|guys)\b/i,
  /\b(be more careful|work faster|try harder|pay attention|common sense)\b/i,
];

const CAUSAL_PATTERNS = [
  /\b(root cause|because|due to|caused by|triggered by|resulting from|stemmed from)\b/i,
  /\b(lacked|missing|without|absent|absence of|no interlock|failed to|permitted|allowed)\b/i,
];

const ACTION_VERBS =
  /\b(install|enable|deploy|configure|enforce|implement|replace|add|restrict|reset|reconfigure|automate|integrate|lock|verify|audit|standardize|schedule|calibrate)\b/i;

const TIMELINE_OR_VERIFICATION =
  /\b(by \d{1,2}|due|within \d+|over \d+|across \d+|verified|verification|audit|consecutive|days|weeks|shifts|runs|lockout|sign-off)\b/i;

const OWNER_PATTERNS =
  /\b(lead|manager|engineer|coordinator|supervisor|ops|owner|sre|it|facilities|quality|revops|safety|maintenance|[A-Z]\.\s?[A-Z][a-z]+)\b/;

const METRIC_PATTERNS = [
  /\d+(\.\d+)?\s*%/,
  /\$\s?\d+/,
  /\b\d+\s*(of|\/|out of)\s*\d+\b/i,
  /\b\d+(\.\d+)?\s*(min|mins|minute|minutes|hr|hrs|hour|hours|day|days|weeks|°c|mm|cm|m|kg|units|kits|orders|tickets|pallets|accounts|pouches|frames|invoices)\b/i,
  /\b(vs\.?|versus|target|baseline|spec|specification|sla|threshold|standard)\b/i,
];

const CONTEXT_PATTERNS = [
  /\b(line|dock|bay|hub|shift|batch|lot|cell|room|zone|tier|press|queue|portal|erp|crm|wms|lims|pagerduty|sop|work order|po\s?#?)\b/i,
  /\b(\d{1,2}:\d{2}|\d{1,2}-[a-z]{3}|q[1-4]|week\s?\d+|tuesday|november|october|december|monday|weekend)\b/i,
];

export function evaluateOeWriting(
  text: string,
  prompt?: WritingPrompt,
  passingScore = 75
): WritingEvaluation {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  if (wordCount === 0) {
    return {
      totalScore: 0,
      passed: false,
      wordCount: 0,
      gradeLabel: "Incomplete",
      criteria: [
        {
          key: "specificity",
          label: "Process & Context Clarity",
          score: 0,
          maxScore: 20,
          passed: false,
          feedback: "Specify the process, line/location, and time window.",
        },
        {
          key: "metrics",
          label: "Quantified Metrics & Baseline",
          score: 0,
          maxScore: 20,
          passed: false,
          feedback: "Include defect count/rate, baseline/target, and impact.",
        },
        {
          key: "rootCause",
          label: "Causal Depth (Root Cause)",
          score: 0,
          maxScore: 20,
          passed: false,
          feedback: "Explain the systemic or physical cause (avoid blaming people).",
        },
        {
          key: "actionability",
          label: "Actionable CAPA & Verification",
          score: 0,
          maxScore: 20,
          passed: false,
          feedback: "State concrete action, owner, target date, and verification.",
        },
        {
          key: "objectivity",
          label: "Objective & Professional Tone",
          score: 0,
          maxScore: 20,
          passed: false,
          feedback: "Write a clear, factual statement (recommended 35–95 words).",
        },
      ],
      strengths: [],
      improvements: [
        "Start drafting your OE statement in the editor to receive real-time rubric scoring.",
      ],
    };
  }

  // 1. Specificity & Context (0-20)
  const contextMatches = CONTEXT_PATTERNS.filter((p) => p.test(trimmed)).length;
  const keywordHits = prompt
    ? prompt.keywordsHint.filter((kw) =>
        trimmed.toLowerCase().includes(kw.toLowerCase())
      ).length
    : 0;
  let specificityScore = 4;
  if (contextMatches >= 1) specificityScore += 8;
  if (contextMatches >= 2) specificityScore += 4;
  if (keywordHits >= 2 || wordCount >= 22) specificityScore += 4;
  specificityScore = Math.min(20, specificityScore);

  // 2. Metrics & Impact (0-20)
  const metricMatches = METRIC_PATTERNS.filter((p) => p.test(trimmed)).length;
  const hasAnyNumber = /\d/.test(trimmed);
  let metricsScore = 0;
  if (hasAnyNumber) metricsScore += 6;
  if (metricMatches >= 1) metricsScore += 6;
  if (metricMatches >= 2) metricsScore += 4;
  if (metricMatches >= 3) metricsScore += 4;
  metricsScore = Math.min(20, metricsScore);

  // 3. Root Cause / Causal Link (0-20)
  const causalMatches = CAUSAL_PATTERNS.filter((p) => p.test(trimmed)).length;
  let rootCauseScore = 4;
  if (causalMatches >= 1) rootCauseScore += 10;
  if (causalMatches >= 2) rootCauseScore += 6;
  else if (/\b(why|interlock|gap|drift|tearing|delay|unplugged|sync)\b/i.test(trimmed)) {
    rootCauseScore += 6;
  }
  rootCauseScore = Math.min(20, rootCauseScore);

  // 4. Actionable CAPA, Owner & Verification (0-20)
  const hasActionVerb = ACTION_VERBS.test(trimmed);
  const hasTimelineOrVerify = TIMELINE_OR_VERIFICATION.test(trimmed);
  const hasOwner = OWNER_PATTERNS.test(trimmed);
  let actionScore = 0;
  if (hasActionVerb) actionScore += 8;
  if (hasOwner) actionScore += 6;
  if (hasTimelineOrVerify) actionScore += 6;
  if (/\b(be more careful|work faster|try harder|fix it soon|someone needs)\b/i.test(trimmed)) {
    actionScore = Math.max(0, actionScore - 6);
  }
  actionScore = Math.min(20, actionScore);

  // 5. Objective & Professional Tone (0-20)
  const blameHits = BLAME_OR_SUBJECTIVE_PATTERNS.filter((p) =>
    p.test(trimmed)
  ).length;
  let objectivityScore = 20;
  if (wordCount < 15) objectivityScore -= 10;
  else if (wordCount < 25) objectivityScore -= 4;
  objectivityScore -= blameHits * 6;
  objectivityScore = Math.max(0, Math.min(20, objectivityScore));

  const criteria: CriterionResult[] = [
    {
      key: "specificity",
      label: "Process & Context Clarity",
      score: specificityScore,
      maxScore: 20,
      passed: specificityScore >= 14,
      feedback:
        specificityScore >= 14
          ? "Clearly pins down process, location/system, and timeframe."
          : "Add exact location/system (e.g., Line, Hub, ERP) and when it occurred.",
    },
    {
      key: "metrics",
      label: "Quantified Metrics & Baseline",
      score: metricsScore,
      maxScore: 20,
      passed: metricsScore >= 14,
      feedback:
        metricsScore >= 14
          ? "Strong quantification comparing actual counts/rates against baseline or spec."
          : "Add measurable numbers: defect ratio, % gap vs. target/SLA, and downtime or cost impact.",
    },
    {
      key: "rootCause",
      label: "Causal Depth (Root Cause)",
      score: rootCauseScore,
      maxScore: 20,
      passed: rootCauseScore >= 14,
      feedback:
        rootCauseScore >= 14
          ? "Explains the systemic/physical root cause clearly."
          : "Use causal phrasing ('Root cause:', 'due to', 'lacked interlock') rather than stating only symptoms.",
    },
    {
      key: "actionability",
      label: "Actionable CAPA & Verification",
      score: actionScore,
      maxScore: 20,
      passed: actionScore >= 14,
      feedback:
        actionScore >= 14
          ? "Defines concrete action, accountable owner, deadline, and verification."
          : "Include a specific action verb, named role/owner, target date, and how effectiveness will be verified.",
    },
    {
      key: "objectivity",
      label: "Objective & Professional Tone",
      score: objectivityScore,
      maxScore: 20,
      passed: objectivityScore >= 14,
      feedback:
        blameHits > 0
          ? "Remove subjective/blaming words ('lazy', 'careless', 'bad', 'always', 'guys'). Stick to observable facts."
          : wordCount < 25
          ? "Expand slightly (35–95 words) so all OE components are unambiguous."
          : "Neutral, factual, audit-ready language.",
    },
  ];

  const totalScore = criteria.reduce((sum, c) => sum + c.score, 0);
  const strengths = criteria
    .filter((c) => c.passed)
    .map((c) => `${c.label}: ${c.feedback}`);
  const improvements = criteria
    .filter((c) => !c.passed)
    .map((c) => `${c.label}: ${c.feedback}`);

  let gradeLabel: WritingEvaluation["gradeLabel"] = "Needs Refinement";
  if (totalScore >= 90) gradeLabel = "Exemplary";
  else if (totalScore >= passingScore) gradeLabel = "Strong";
  else if (wordCount < 10) gradeLabel = "Incomplete";

  return {
    totalScore,
    passed: totalScore >= passingScore,
    wordCount,
    criteria,
    strengths,
    improvements,
    gradeLabel,
  };
}
