/**
 * Standalone MongoDB Atlas seed script.
 * Not imported by Next.js runtime code — run manually via:
 *   npm run seed
 * Reads MONGODB_URI and MONGODB_DB from environment or .env.local.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { MongoClient, ServerApiVersion } from "mongodb";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (val) process.env[key] = val;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

loadEnvLocal();

const uri = process.env.MONGODB_URI;
if (!uri || uri.includes("<username>") || uri.includes("<cluster>")) {
  console.error(
    "ERROR: Set a valid MONGODB_URI in .env.local before running `npm run seed`."
  );
  process.exit(1);
}

const dbName = process.env.MONGODB_DB || "oe_training";

const TOPICS = [
  {
    id: "topic-clarity",
    name: "1. Problem Clarity & Scoping",
    description:
      "Frame What, Where, When, How Much, and Impact without vague wording or jumping to solutions.",
    competency: "Problem Clarity",
    createdBy: "Atlas Seed",
    createdAt: new Date().toISOString(),
  },
  {
    id: "topic-metrics",
    name: "2. Metrics, Baselines & Impact",
    description:
      "Quantify defect rates, SLA gaps, baseline vs. actual performance, and operational/cost impact.",
    competency: "Metrics & Impact",
    createdBy: "Atlas Seed",
    createdAt: new Date().toISOString(),
  },
  {
    id: "topic-root-cause",
    name: "3. Root Cause & 5-Why Depth",
    description:
      "Trace beyond immediate symptoms and human slips to systemic workflow or design root causes.",
    competency: "Root Cause & 5-Why",
    createdBy: "Atlas Seed",
    createdAt: new Date().toISOString(),
  },
  {
    id: "topic-capa",
    name: "4. Actionable CAPA & Verification",
    description:
      "Define engineering/system controls with clear Owner, Target Date, Yokoten rollout, and Effectiveness Checks.",
    competency: "Actionable CAPA",
    createdBy: "Atlas Seed",
    createdAt: new Date().toISOString(),
  },
  {
    id: "topic-tone",
    name: "5. Objective & Non-Blaming Tone",
    description:
      "Replace accusatory or emotional language with neutral, verifiable operational facts.",
    competency: "Objective Tone",
    createdBy: "Atlas Seed",
    createdAt: new Date().toISOString(),
  },
];

const COMP_TOPIC = {
  "Problem Clarity": "topic-clarity",
  "Metrics & Impact": "topic-metrics",
  "Root Cause & 5-Why": "topic-root-cause",
  "Actionable CAPA": "topic-capa",
  "Objective Tone": "topic-tone",
};

const QUESTIONS = [
  {
    id: "s1-q1",
    setId: "set-1",
    competency: "Problem Clarity",
    difficulty: "Core",
    scenario:
      "During Shift B packaging, 42 cartons failed barcode verification at Dock 3 over a 90-minute window.",
    prompt:
      "Which Operational Excellence (OE) problem statement best follows standard OE writing criteria?",
    options: [
      {
        id: "a",
        text: "On 14-Dec Shift B (14:00–15:30), 42 of 320 cartons (13.1%) failed barcode scan at Dock 3 due to smudged thermal labels, delaying dispatch by 35 minutes.",
        isCorrect: true,
        feedback:
          "Strong OE statement: captures exact time/location, quantified volume & rate, symptom, and operational impact.",
      },
      {
        id: "b",
        text: "Shift B operators did not print proper barcode labels at Dock 3 which caused dispatch delays today.",
        isCorrect: false,
        feedback: "Too vague and blames operators without metrics or exact window.",
      },
      {
        id: "c",
        text: "Barcode scanner issue happened again at the packaging dock and delayed shipments.",
        isCorrect: false,
        feedback: "Lacks location precision, defect count, and measurable impact.",
      },
      {
        id: "d",
        text: "We need to replace the printer at Dock 3 immediately because labels are unreadable.",
        isCorrect: false,
        feedback: "Jumps straight to a solution before defining scope or evidence.",
      },
    ],
    explanation:
      "An audit-ready OE problem statement states What, Where, When, How Much, and Impact—without blaming people.",
  },
  {
    id: "s1-q2",
    setId: "set-1",
    competency: "Metrics & Impact",
    difficulty: "Core",
    scenario:
      "An employee writes: 'Ticket turnaround time has become very slow in the billing queue this week.'",
    prompt: "What critical element is missing to make this OE entry actionable?",
    options: [
      {
        id: "a",
        text: "Baseline SLA vs. current actual average turnaround time and affected ticket volume.",
        isCorrect: true,
        feedback:
          "Replacing 'very slow' with baseline vs. actual turns opinion into measurable fact.",
      },
      {
        id: "b",
        text: "The names of the agents who processed the slowest tickets.",
        isCorrect: false,
        feedback: "OE focuses on process bottlenecks, not naming individuals.",
      },
      {
        id: "c",
        text: "A motivational reminder telling the team to work faster.",
        isCorrect: false,
        feedback: "Exhortations are not measurable facts or controls.",
      },
      {
        id: "d",
        text: "Copying the entire billing SOP into the observation box.",
        isCorrect: false,
        feedback: "Reference the SOP section concisely instead of pasting full text.",
      },
    ],
    explanation:
      "Quantifying baseline vs. actual gap establishes urgency and enables verification later.",
  },
  {
    id: "s1-q3",
    setId: "set-1",
    competency: "Objective Tone",
    difficulty: "Core",
    scenario:
      "A reviewer rejects an entry: 'Night shift was careless and forgot to log calibration checks again.'",
    prompt: "How should this be rewritten in objective OE language?",
    options: [
      {
        id: "a",
        text: "3 of 5 scheduled calibration checks were unrecorded in the Shift C e-Log between 00:00 and 06:00; handoff checklist lacked a prompt.",
        isCorrect: true,
        feedback: "Objective, factual, and highlights the process gap.",
      },
      {
        id: "b",
        text: "Night shift continues to ignore rules and carelessly skips calibration logs.",
        isCorrect: false,
        feedback: "Uses judgmental wording instead of verifiable facts.",
      },
      {
        id: "c",
        text: "Calibration logs were missed by negligent staff on the night shift.",
        isCorrect: false,
        feedback: "'Negligent' is subjective accusation.",
      },
      {
        id: "d",
        text: "Night shift should be warned because calibration is very important.",
        isCorrect: false,
        feedback: "Lacks counts, timeframe, and process context.",
      },
    ],
    explanation:
      "OE writing removes blame words and describes observable compliance rates and system triggers.",
  },
  {
    id: "s2-q1",
    setId: "set-2",
    competency: "Root Cause & 5-Why",
    difficulty: "Applied",
    scenario:
      "Paste viscosity fell below spec on Batch #882. Why 1: Solvent added twice. Why 2: No tag on tank. Why 3: Condensation detached paper tag.",
    prompt: "Which statement best summarizes the actionable Root Cause?",
    options: [
      {
        id: "a",
        text: "Absence of ERP batch-step interlock and reliance on non-waterproof paper tags in a high-condensation zone allowed duplicate solvent addition.",
        isCorrect: true,
        feedback: "Captures both physical failure mode and missing system interlock.",
      },
      {
        id: "b",
        text: "Operator added solvent twice to Batch #882.",
        isCorrect: false,
        feedback: "Stops at Why 1 (symptom/human action).",
      },
      {
        id: "c",
        text: "Humidity in the plant caused condensation on the tank.",
        isCorrect: false,
        feedback: "Misses why fragile paper tags were relied upon.",
      },
      {
        id: "d",
        text: "Batch #882 had poor viscosity.",
        isCorrect: false,
        feedback: "That is the problem defect, not root cause.",
      },
    ],
    explanation:
      "Good OE root-cause writing traces past the human slip to environmental/design vulnerability.",
  },
  {
    id: "s2-q2",
    setId: "set-2",
    competency: "Actionable CAPA",
    difficulty: "Applied",
    scenario:
      "You are writing the Corrective Action section for recurring wrong-SKU picks in Warehouse Zone B.",
    prompt: "Which CAPA statement meets SMART / OE execution standards?",
    options: [
      {
        id: "a",
        text: "Warehouse Lead (R. Nair) to enable mandatory handheld barcode scan-to-confirm before bin close in WMS by 22-Dec, verified via 2-week zero-error audit.",
        isCorrect: true,
        feedback: "Includes poka-yoke control, owner, date, and verification.",
      },
      {
        id: "b",
        text: "Pickers will be more careful and double-check SKU labels moving forward.",
        isCorrect: false,
        feedback: "'Be more careful' has no owner, systemic control, or verification.",
      },
      {
        id: "c",
        text: "Team will conduct training soon to reduce wrong picks.",
        isCorrect: false,
        feedback: "No deadline, owner, or effectiveness check.",
      },
      {
        id: "d",
        text: "Zone B supervisor should look into SKU errors every month.",
        isCorrect: false,
        feedback: "Passive monitoring, not corrective action.",
      },
    ],
    explanation:
      "Strong OE CAPAs pair an engineering/system control with Owner + Date + Effectiveness Verification.",
  },
  {
    id: "s3-q1",
    setId: "set-3",
    competency: "Actionable CAPA",
    difficulty: "Applied",
    scenario:
      "An internal audit flagged expired reagent bottles in Lab Bay 2. Immediate action: 4 expired bottles quarantined.",
    prompt: "Which Preventive Action best stops recurrence across all lab bays?",
    options: [
      {
        id: "a",
        text: "Configure LIMS inventory alert 14 days prior to expiry + mandatory weekly FIFO bin scan across Bays 1–4 (Lab Lead: M. Khan, due 28-Dec).",
        isCorrect: true,
        feedback: "Horizontal deployment across Bays 1–4 + proactive alert + owner & date.",
      },
      {
        id: "b",
        text: "Throw away the 4 expired bottles in Bay 2.",
        isCorrect: false,
        feedback: "Only immediate containment for Bay 2.",
      },
      {
        id: "c",
        text: "Tell lab staff to look at expiry dates before testing.",
        isCorrect: false,
        feedback: "Relies purely on memory and ignores other bays.",
      },
      {
        id: "d",
        text: "Hide older bottles behind newer ones during audits.",
        isCorrect: false,
        feedback: "Non-compliant and unethical.",
      },
    ],
    explanation:
      "True Preventive Actions deploy horizontally (Yokoten) with proactive triggers.",
  },
  {
    id: "s3-q2",
    setId: "set-3",
    competency: "Metrics & Impact",
    difficulty: "Core",
    scenario:
      "You are preparing the monthly OE dashboard for an assembly cell's scrap reduction initiative.",
    prompt:
      "Which pair of metrics prevents 'gaming the numbers' when reporting scrap reduction?",
    options: [
      {
        id: "a",
        text: "Scrap % alongside First-Pass Yield (FPY) and Rework Hours—so defects aren't merely reclassified as rework.",
        isCorrect: true,
        feedback: "Paired guardrails ensure genuine quality improvement.",
      },
      {
        id: "b",
        text: "Only total scrap bin weight once per quarter.",
        isCorrect: false,
        feedback: "Delayed and misses rework/FPY shifts.",
      },
      {
        id: "c",
        text: "Number of motivational posters displayed on the line.",
        isCorrect: false,
        feedback: "Not an operational performance metric.",
      },
      {
        id: "d",
        text: "Only Shift A metrics while excluding Shift B.",
        isCorrect: false,
        feedback: "Cherry-picking shifts distorts cell performance.",
      },
    ],
    explanation:
      "Paired guardrail metrics (Scrap + FPY + Rework) keep OE reporting honest.",
  },
].map((q) => ({
  ...q,
  topicId: COMP_TOPIC[q.competency],
  isSeeded: true,
  createdBy: "Atlas Seed",
}));

const WRITING_PROMPTS = [
  {
    id: "wp-s1-1",
    setId: "set-1",
    topicId: "topic-clarity",
    title: "Rewrite Vague Packaging Defect Observation",
    competency: "Problem Clarity",
    context:
      "Line 2 Pouch Sealing had 27 leaking pouches out of 450 inspected between 08:00 and 10:00 (target <0.5%). Seal jaw temperature drifted 12°C below 165°C spec due to a loosened thermocouple clip. Maintenance Lead (A. Roy) will install locking brackets by 18-Dec, verified across 3 shifts.",
    weakDraft:
      "Line 2 operators made bad pouches this morning because the machine was careless. Someone needs to fix it soon.",
    requirements: [
      "Identify exact process/location and time window",
      "Include quantified defect count/rate vs. target/spec",
      "State causal factor objectively without blaming operators",
      "Specify corrective action, owner, timeline, and verification",
    ],
    keywordsHint: ["27", "450", "165°C", "thermocouple", "A. Roy"],
    modelAnswer:
      "On Line 2 Pouch Sealing (08:00–10:00), 27 of 450 pouches (6.0% vs. <0.5% target) failed seal integrity. Root cause: loosened thermocouple clip caused seal jaw temperature to drift 12°C below 165°C spec. CAPA: Maintenance Lead (A. Roy) will install locking brackets by 18-Dec, verified across 3 consecutive shifts.",
    isSeeded: true,
    createdBy: "Atlas Seed",
  },
  {
    id: "wp-s2-1",
    setId: "set-2",
    topicId: "topic-root-cause",
    title: "5-Why Root Cause & CAPA for Wrong Billing Tier",
    competency: "Root Cause & 5-Why",
    context:
      "In November onboarding, 14 of 80 Enterprise accounts (17.5%) were billed at Standard Tier, causing $11,200 underbilling. Sales CRM plan code didn't sync to Billing ERP, forcing manual dropdown selection. RevOps Lead (K. Rao) will deploy API sync by 24-Dec, verified across next 50 accounts.",
    weakDraft:
      "Billing team picked the wrong tier for 14 clients and lost money. They need to read contracts carefully.",
    requirements: [
      "Quantify account rate and financial impact",
      "Trace causal chain to CRM-ERP sync gap",
      "Avoid blaming Billing staff",
      "Specify automated CAPA, owner, date, and verification",
    ],
    keywordsHint: ["14", "80", "$11,200", "CRM", "K. Rao"],
    modelAnswer:
      "In November onboarding, 14 of 80 Enterprise accounts (17.5%) were billed at Standard rates ($11,200 leakage). Root cause: Sales CRM plan codes did not sync to Billing ERP, forcing manual entry without validation. CAPA: RevOps Lead (K. Rao) will enable automated CRM-to-ERP API sync by 24-Dec, verified via 100% audit of next 50 onboardings.",
    isSeeded: true,
    createdBy: "Atlas Seed",
  },
  {
    id: "wp-s3-1",
    setId: "set-3",
    topicId: "topic-capa",
    title: "Cold-Chain Excursion Audit CAPA",
    competency: "Actionable CAPA",
    context:
      "Cold Room B drifted to 9.4°C for 40 minutes (spec: 2–8°C), risking $18,500 biologics inventory. Strip curtain had a 4 cm tear and door-ajar alarm delay was 45 mins instead of 5 mins. Facilities Manager (R. Iyer) will replace curtains and set 5-min alarm across Rooms A–C by 21-Dec, verified by 30-day logger review.",
    weakDraft:
      "Cold room got warm yesterday and almost ruined stock because the door was left open too long. Fix the door.",
    requirements: [
      "State exact temperature vs. spec, duration, and inventory at risk",
      "Include both physical seal tear and alarm delay root causes",
      "Include horizontal deployment (Rooms A–C), owner, date, and verification",
    ],
    keywordsHint: ["9.4", "40", "$18,500", "R. Iyer", "Rooms A"],
    modelAnswer:
      "Cold Room B reached 9.4°C for 40 minutes (spec: 2–8°C), placing $18,500 of biologics under quarantine. Root cause: 4 cm strip-curtain tear plus 45-minute alarm delay prevented timely intervention. CAPA: Facilities Manager (R. Iyer) will replace curtains and set 5-minute alarms across Rooms A–C by 21-Dec, verified via 30-day logger audit.",
    isSeeded: true,
    createdBy: "Atlas Seed",
  },
];

const SURVEYS = [
  {
    id: "survey-confidence-5why",
    question:
      "Live Pulse: How confident are you writing a non-blaming 5-Why root cause?",
    surveyType: "rating",
    topicId: "topic-root-cause",
    active: true,
    embedInQuiz: true,
    createdBy: "Atlas Seed",
    createdAt: new Date().toISOString(),
  },
  {
    id: "survey-hardest-topic",
    question:
      "Training Poll: Which OE writing topic feels most challenging in your daily work?",
    surveyType: "pulse",
    options: [
      "Quantifying baseline vs. actual metrics",
      "Tracing 5-Why past human error",
      "Writing verifiable CAPA controls",
      "Keeping tone objective across teams",
    ],
    topicId: "topic-clarity",
    active: true,
    embedInQuiz: true,
    createdBy: "Atlas Seed",
    createdAt: new Date().toISOString(),
  },
];

async function run() {
  const client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  });

  await client.connect();
  const db = client.db(dbName);

  // Upsert starter users
  const starterUsers = [
    {
      id: "usr-admin-1",
      name: "R. Sharma (Admin)",
      email: "admin@oe.local",
      employeeId: "ADM-001",
      department: "Operational Excellence",
      role: "admin",
      passwordHash: hashPassword("admin123"),
      createdAt: new Date().toISOString(),
    },
    {
      id: "usr-emp-1",
      name: "Priya Deshmukh",
      email: "emp@oe.local",
      employeeId: "EMP-104",
      department: "Production Quality",
      role: "user",
      passwordHash: hashPassword("emp123"),
      assignedTopicIds: ["topic-clarity", "topic-root-cause", "topic-capa"],
      createdAt: new Date().toISOString(),
    },
  ];

  for (const u of starterUsers) {
    await db
      .collection("users")
      .updateOne({ email: u.email }, { $setOnInsert: u }, { upsert: true });
  }
  for (const t of TOPICS) {
    await db
      .collection("topics")
      .updateOne({ id: t.id }, { $setOnInsert: t }, { upsert: true });
  }
  for (const q of QUESTIONS) {
    await db
      .collection("questions")
      .updateOne({ id: q.id }, { $setOnInsert: q }, { upsert: true });
  }
  for (const wp of WRITING_PROMPTS) {
    await db
      .collection("writing_prompts")
      .updateOne({ id: wp.id }, { $setOnInsert: wp }, { upsert: true });
  }
  for (const sv of SURVEYS) {
    await db
      .collection("surveys")
      .updateOne({ id: sv.id }, { $setOnInsert: sv }, { upsert: true });
  }

  console.log(
    `Seeded MongoDB Atlas (${dbName}): ${TOPICS.length} topics, ${QUESTIONS.length} MCQs, ${WRITING_PROMPTS.length} writing prompts, ${SURVEYS.length} live surveys, and starter users.`
  );
  await client.close();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
