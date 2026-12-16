import {
  CompetencyArea,
  LiveSurveyQuestion,
  McqQuestion,
  OeTopic,
  QuestionSetChoice,
  QuestionSetId,
  SampledMcqQuestion,
  WritingPrompt,
} from "./oe-types";

export const DEFAULT_TOPICS: OeTopic[] = [
  {
    id: "topic-clarity",
    name: "1. Problem Clarity & Scoping",
    description:
      "Frame What, Where, When, How Much, and Impact without vague wording or jumping to solutions.",
    competency: "Problem Clarity",
    createdBy: "System Seed",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "topic-metrics",
    name: "2. Metrics, Baselines & Impact",
    description:
      "Quantify defect rates, SLA gaps, baseline vs. actual performance, and operational/cost impact.",
    competency: "Metrics & Impact",
    createdBy: "System Seed",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "topic-root-cause",
    name: "3. Root Cause & 5-Why Depth",
    description:
      "Trace beyond immediate symptoms and human slips to systemic workflow or design root causes.",
    competency: "Root Cause & 5-Why",
    createdBy: "System Seed",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "topic-capa",
    name: "4. Actionable CAPA & Verification",
    description:
      "Define engineering/system controls with clear Owner, Target Date, Yokoten rollout, and Effectiveness Checks.",
    competency: "Actionable CAPA",
    createdBy: "System Seed",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "topic-tone",
    name: "5. Objective & Non-Blaming Tone",
    description:
      "Replace accusatory or emotional language with neutral, verifiable operational facts.",
    competency: "Objective Tone",
    createdBy: "System Seed",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export const COMPETENCY_TO_TOPIC_ID: Record<CompetencyArea, string> = {
  "Problem Clarity": "topic-clarity",
  "Metrics & Impact": "topic-metrics",
  "Root Cause & 5-Why": "topic-root-cause",
  "Actionable CAPA": "topic-capa",
  "Objective Tone": "topic-tone",
};

export const SEED_LIVE_SURVEYS: LiveSurveyQuestion[] = [
  {
    id: "survey-confidence-5why",
    question:
      "Live Pulse: After practicing today's OE scenarios, how confident are you writing a non-blaming 5-Why root cause?",
    surveyType: "rating",
    topicId: "topic-root-cause",
    active: true,
    embedInQuiz: true,
    createdBy: "Admin Seed",
    createdAt: "2026-01-01T00:00:00.000Z",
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
    createdBy: "Admin Seed",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "survey-feedback-open",
    question:
      "Quick Feedback: What workplace scenario or SOP topic should Admin add next to the question bank?",
    surveyType: "open",
    active: true,
    embedInQuiz: false,
    createdBy: "Admin Seed",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export const SET_METADATA: Record<
  QuestionSetId,
  { id: QuestionSetId; name: string; subtitle: string; focus: string }
> = {
  "set-1": {
    id: "set-1",
    name: "Set A — Foundations & Observation Writing",
    subtitle: "Core OE clarity, measurable baselines & defect logging",
    focus: "Problem Statements, Baseline Metrics & Objective Observation",
  },
  "set-2": {
    id: "set-2",
    name: "Set B — Root Cause & Process Escalations",
    subtitle: "5-Why depth, systemic gaps & non-blaming language",
    focus: "Causal Reasoning, Containment vs. Corrective Actions",
  },
  "set-3": {
    id: "set-3",
    name: "Set C — Audit CAPA & Continuous Improvement",
    subtitle: "Verification methods, SLA impact & Kaizen articulation",
    focus: "Preventive Controls, Ownership & Audit-Ready OE Writing",
  },
};

export const ALL_COMPETENCIES: CompetencyArea[] = [
  "Problem Clarity",
  "Root Cause & 5-Why",
  "Metrics & Impact",
  "Actionable CAPA",
  "Objective Tone",
];

const RAW_SEED_MCQS: Omit<McqQuestion, "topicId">[] = [
  // ===================== SET 1 (10 Questions) =====================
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
          "Strong OE statement: captures exact time/location, quantified volume & rate (42/320 = 13.1%), physical symptom, and operational impact.",
      },
      {
        id: "b",
        text: "Shift B operators did not print proper barcode labels at Dock 3 which caused dispatch delays today.",
        isCorrect: false,
        feedback:
          "Too vague and blames operators without metrics, sample size, or exact time window.",
      },
      {
        id: "c",
        text: "Barcode scanner issue happened again at the packaging dock and delayed shipments.",
        isCorrect: false,
        feedback:
          "Lacks location precision, defect count, baseline comparison, and measurable impact.",
      },
      {
        id: "d",
        text: "We need to replace the printer at Dock 3 immediately because labels are unreadable.",
        isCorrect: false,
        feedback:
          "Jumps straight to a solution before defining the problem scope, frequency, or evidence.",
      },
    ],
    explanation:
      "An audit-ready OE problem statement states What, Where, When, How Much (rate/count), and Operational Impact—without blaming people or jumping to unproven solutions.",
  },
  {
    id: "s1-q2",
    setId: "set-1",
    competency: "Metrics & Impact",
    difficulty: "Core",
    scenario:
      "An employee writes an OE observation: 'Ticket turnaround time has become very slow in the billing queue this week.'",
    prompt: "What critical element is missing to make this OE entry actionable?",
    options: [
      {
        id: "a",
        text: "Baseline SLA vs. current actual average/percentile turnaround time and affected ticket volume.",
        isCorrect: true,
        feedback:
          "Correct! Replacing 'very slow' with baseline vs. actual (e.g., SLA 4h vs. current 7.5h across 115 tickets) turns opinion into measurable fact.",
      },
      {
        id: "b",
        text: "The names of the agents who processed the slowest tickets.",
        isCorrect: false,
        feedback:
          "OE focuses on process performance and systemic bottlenecks, not naming individuals in problem statements.",
      },
      {
        id: "c",
        text: "A motivational reminder telling the team to work faster.",
        isCorrect: false,
        feedback:
          "Exhortations are not measurable facts or operational controls.",
      },
      {
        id: "d",
        text: "Copying the entire billing SOP into the observation box.",
        isCorrect: false,
        feedback:
          "OE entries should stay concise and metric-driven; reference the SOP section rather than pasting full text.",
      },
    ],
    explanation:
      "Subjective qualifiers ('very slow', 'many', 'bad') weaken OE entries. Quantifying baseline vs. actual gap establishes urgency and enables verification later.",
  },
  {
    id: "s1-q3",
    setId: "set-1",
    competency: "Objective Tone",
    difficulty: "Core",
    scenario:
      "A reviewer rejects an observation entry that reads: 'Night shift was careless and forgot to log calibration checks again.'",
    prompt: "How should this be rewritten in objective OE language?",
    options: [
      {
        id: "a",
        text: "3 of 5 scheduled calibration checks were unrecorded in the Shift C e-Log between 00:00 and 06:00; handoff checklist did not prompt verification.",
        isCorrect: true,
        feedback:
          "Objective, factual, and points to the process gap (3/5 unrecorded + missing handoff prompt) rather than attacking attitude.",
      },
      {
        id: "b",
        text: "Night shift continues to ignore rules and carelessly skips calibration logs.",
        isCorrect: false,
        feedback:
          "Still uses judgmental wording ('ignore rules', 'carelessly') instead of verifiable facts.",
      },
      {
        id: "c",
        text: "Calibration logs were missed by negligent staff on the night shift.",
        isCorrect: false,
        feedback:
          "'Negligent' is a subjective accusation, not an operational observation.",
      },
      {
        id: "d",
        text: "Night shift should be warned because calibration is very important.",
        isCorrect: false,
        feedback:
          "Lacks counts, timeframe, and process context.",
      },
    ],
    explanation:
      "OE writing removes blame words ('careless', 'lazy', 'negligent') and describes observable compliance rates and system/process triggers.",
  },
  {
    id: "s1-q4",
    setId: "set-1",
    competency: "Root Cause & 5-Why",
    difficulty: "Core",
    scenario:
      "A machine stopped mid-run. First-level check showed a blown 10A fuse. Replacing the fuse got the line running.",
    prompt: "In an OE incident record, what is wrong with listing 'Blown fuse' as the Root Cause?",
    options: [
      {
        id: "a",
        text: "A blown fuse is only the immediate physical symptom; 5-Why must trace what caused the overload (e.g., seized bearing or wrong spec).",
        isCorrect: true,
        feedback:
          "Exactly right! Stopping at the first 'Why' treats symptoms. True root cause explains why the fuse blew so recurrence is prevented.",
      },
      {
        id: "b",
        text: "Fuses are electrical items so they should never appear in OE reports.",
        isCorrect: false,
        feedback:
          "Technical components belong in the symptom/observation description, just not as the final root cause.",
      },
      {
        id: "c",
        text: "Nothing is wrong—replacing the fuse is both root cause and corrective action.",
        isCorrect: false,
        feedback:
          "Replacing the fuse is containment/correction, not root cause elimination.",
      },
      {
        id: "d",
        text: "The report should state 'Vendor defect' without further checking.",
        isCorrect: false,
        feedback:
          "Assuming vendor fault without evidence violates factual OE discipline.",
      },
    ],
    explanation:
      "Distinguishing Symptom -> Containment -> Root Cause -> Corrective Action is fundamental to Operational Excellence documentation.",
  },
  {
    id: "s1-q5",
    setId: "set-1",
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
        feedback:
          "Includes specific poka-yoke control, named role/owner, target date, and verification method.",
      },
      {
        id: "b",
        text: "Pickers will be more careful and double-check SKU labels moving forward.",
        isCorrect: false,
        feedback:
          "'Be more careful' is the weakest form of action—no owner, no systemic control, no date, no verification.",
      },
      {
        id: "c",
        text: "Team will conduct training soon to reduce wrong picks.",
        isCorrect: false,
        feedback:
          "'Soon' has no deadline, no owner, and relies solely on training without checking effectiveness.",
      },
      {
        id: "d",
        text: "Zone B supervisor should look into SKU errors every month.",
        isCorrect: false,
        feedback:
          "'Look into' is passive monitoring, not a corrective action addressing why wrong picks occur.",
      },
    ],
    explanation:
      "Strong OE CAPAs pair an engineering/system control (like scan validation) with Owner + Target Date + Effectiveness Verification.",
  },
  {
    id: "s1-q6",
    setId: "set-1",
    competency: "Problem Clarity",
    difficulty: "Applied",
    scenario:
      "An analyst writes: 'Customer escalation rate increased because the CRM system is bad and confusing.'",
    prompt: "Why would an OE trainer flag this entry during quality review?",
    options: [
      {
        id: "a",
        text: "It combines an unquantified metric ('increased') with a subjective opinion ('bad and confusing') instead of pinpointing the failing step or screen.",
        isCorrect: true,
        feedback:
          "Spot on! Both the metric gap and the specific UI/workflow friction need factual quantification.",
      },
      {
        id: "b",
        text: "It mentions CRM by name, which is confidential.",
        isCorrect: false,
        feedback:
          "Internal OE records should name the exact system/module involved.",
      },
      {
        id: "c",
        text: "It is too long for an OE observation.",
        isCorrect: false,
        feedback:
          "Length is not the problem; vagueness and subjectivity are.",
      },
      {
        id: "d",
        text: "Escalations cannot be tracked in Operational Excellence logs.",
        isCorrect: false,
        feedback:
          "Customer escalations are a core OE KPI.",
      },
    ],
    explanation:
      "Effective OE writing separates measurable effect (e.g., escalations rose from 1.8% to 4.4%) from specific observable friction (e.g., duplicate order field missing validation).",
  },
  {
    id: "s1-q7",
    setId: "set-1",
    competency: "Metrics & Impact",
    difficulty: "Applied",
    scenario:
      "Two teams report downtime. Team 1 writes 'Line stopped 4 times.' Team 2 writes 'Line 2 experienced 4 unplanned stops totaling 68 mins (14.2% of 480-min shift), losing 540 units.'",
    prompt: "Why is Team 2's OE entry significantly better for leadership prioritization?",
    options: [
      {
        id: "a",
        text: "It translates frequency into total duration, percentage of available shift time, and lost output units.",
        isCorrect: true,
        feedback:
          "Correct! Frequency alone can mislead; duration, % capacity loss, and unit impact enable true Pareto prioritization.",
      },
      {
        id: "b",
        text: "It uses larger numbers to make the problem look more dramatic.",
        isCorrect: false,
        feedback:
          "The numbers aren't inflated—they normalize impact against shift capacity.",
      },
      {
        id: "c",
        text: "It avoids mentioning which machine stopped.",
        isCorrect: false,
        feedback:
          "Team 2 explicitly identifies Line 2.",
      },
      {
        id: "d",
        text: "It guarantees the maintenance team gets blamed.",
        isCorrect: false,
        feedback:
          "Well-quantified impact informs priority without blaming any team.",
      },
    ],
    explanation:
      "Always pair count with rate/percentage and downstream operational or customer impact.",
  },
  {
    id: "s1-q8",
    setId: "set-1",
    competency: "Root Cause & 5-Why",
    difficulty: "Applied",
    scenario:
      "During onboarding audit, 6 new hires had incomplete safety sign-offs. 5-Why reveals: HR checklist lacked an automated gate before badge activation.",
    prompt: "Which statement accurately captures the systemic root cause?",
    options: [
      {
        id: "a",
        text: "Access control workflow allows badge activation without mandatory LMS safety-signoff completion flag.",
        isCorrect: true,
        feedback:
          "Crisp systemic root cause pointing directly to the missing process interlock.",
      },
      {
        id: "b",
        text: "New hires did not read their onboarding emails properly.",
        isCorrect: false,
        feedback:
          "Relies on human memory rather than addressing the missing workflow gate.",
      },
      {
        id: "c",
        text: "6 new hires started on the same Monday.",
        isCorrect: false,
        feedback:
          "Batch size is a contributing condition, not the root cause of bypassing sign-offs.",
      },
      {
        id: "d",
        text: "Safety team was busy with quarterly inspections.",
        isCorrect: false,
        feedback:
          "Workload explains resource strain, not why the system permitted activation without sign-off.",
      },
    ],
    explanation:
      "Systemic root causes explain what process design or control allowed the defect to escape to the next step.",
  },
  {
    id: "s1-q9",
    setId: "set-1",
    competency: "Actionable CAPA",
    difficulty: "Core",
    scenario:
      "A customer received an invoice with an outdated tax rate. Immediate fix: credit note issued and corrected invoice sent within 2 hours.",
    prompt: "How should this immediate fix be classified in the OE report?",
    options: [
      {
        id: "a",
        text: "Containment / Immediate Correction — it protects the customer now, while a separate Root Cause & CAPA must prevent future rate mismatches.",
        isCorrect: true,
        feedback:
          "Correct! Never confuse containment (fixing the single defect) with corrective action (eliminating the cause).",
      },
      {
        id: "b",
        text: "Permanent Preventive Action — the issue is now 100% closed.",
        isCorrect: false,
        feedback:
          "Re-issuing one invoice does not stop the next invoice from pulling an outdated tax rate.",
      },
      {
        id: "c",
        text: "Kaizen Breakthrough — because it happened within 2 hours.",
        isCorrect: false,
        feedback:
          "Fast firefighting is containment, not continuous improvement.",
      },
      {
        id: "d",
        text: "Root Cause — because the tax rate was wrong.",
        isCorrect: false,
        feedback:
          "Outdated rate is the symptom/defect, not the action or root cause.",
      },
    ],
    explanation:
      "OE templates separate Immediate Containment (stop the bleeding) from Root Cause & Long-Term CAPA (prevent recurrence).",
  },
  {
    id: "s1-q10",
    setId: "set-1",
    competency: "Objective Tone",
    difficulty: "Advanced",
    scenario:
      "You are editing a peer's OE summary: 'Obviously, the QA team failed again because they never check the revision number before releasing drawings.'",
    prompt: "Which revision preserves full factual accuracy while maintaining OE standards?",
    options: [
      {
        id: "a",
        text: "Drawing Rev-02 was released to Production instead of active Rev-03 on Work Order #4418 because the document portal displays superseded revisions without an archive lock.",
        isCorrect: true,
        feedback:
          "Removes 'obviously', 'failed again', and 'never', while adding exact Work Order ID, revision gap, and system cause.",
      },
      {
        id: "b",
        text: "QA team made an obvious mistake by releasing an old drawing on Work Order #4418.",
        isCorrect: false,
        feedback:
          "'Obvious mistake' remains judgmental and omits the system factor.",
      },
      {
        id: "c",
        text: "Production received the wrong drawing because QA was careless.",
        isCorrect: false,
        feedback:
          "Blame-oriented and lacks revision IDs and process cause.",
      },
      {
        id: "d",
        text: "Drawings need better checking by everyone involved.",
        isCorrect: false,
        feedback:
          "Too vague and assigns no specific artifact or mechanism.",
      },
    ],
    explanation:
      "Absolutes ('always', 'never', 'obviously') erode credibility in operational reviews. Stick to verified revision numbers, IDs, and system behavior.",
  },

  // ===================== SET 2 (10 Questions) =====================
  {
    id: "s2-q1",
    setId: "set-2",
    competency: "Root Cause & 5-Why",
    difficulty: "Applied",
    scenario:
      "Paste viscosity fell below spec on Batch #882. Why 1: Solvent added twice. Why 2: Operator saw no tag on tank. Why 3: Tag fell off due to condensation. Why 4: Paper tags were used instead of waterproof/ERP scan lock.",
    prompt: "Which statement best summarizes the actionable Root Cause for the OE record?",
    options: [
      {
        id: "a",
        text: "Absence of ERP batch-step interlock and reliance on non-waterproof paper tags in a high-condensation zone allowed duplicate solvent addition.",
        isCorrect: true,
        feedback:
          "Captures the full causal chain cleanly, pointing to both the physical failure mode and missing system interlock.",
      },
      {
        id: "b",
        text: "Operator added solvent twice to Batch #882.",
        isCorrect: false,
        feedback:
          "Stops at Why 1 (symptom/human action) and misses the systemic cause.",
      },
      {
        id: "c",
        text: "Humidity in the plant caused condensation on the tank.",
        isCorrect: false,
        feedback:
          "Environmental condition alone doesn't explain why the process relied on fragile paper tags.",
      },
      {
        id: "d",
        text: "Batch #882 had poor viscosity.",
        isCorrect: false,
        feedback:
          "That is the problem defect, not the root cause.",
      },
    ],
    explanation:
      "Good OE root-cause writing traces past the human slip to the environmental/design vulnerability and missing error-proofing.",
  },
  {
    id: "s2-q2",
    setId: "set-2",
    competency: "Problem Clarity",
    difficulty: "Applied",
    scenario:
      "During month-end close, 19 vendor payments missed the 30-day contract window, incurring $4,200 in late fees.",
    prompt: "Which problem statement best frames this issue for an OE escalation?",
    options: [
      {
        id: "a",
        text: "In November close, 19 of 210 vendor invoices (9.0%) breached Net-30 terms by 4–9 days, resulting in $4,200 in late-fee penalties (target: 0% breach).",
        isCorrect: true,
        feedback:
          "Crisp problem framing: period, ratio (19/210 = 9.0%), severity (4–9 days), dollar impact ($4,200), and clear target.",
      },
      {
        id: "b",
        text: "Accounts Payable paid vendors late in November because approvals took too long.",
        isCorrect: false,
        feedback:
          "Mixes an unquantified symptom with an unverified cause ('approvals took too long').",
      },
      {
        id: "c",
        text: "We lost $4,200 due to vendor fees this month—please approve faster.",
        isCorrect: false,
        feedback:
          "Omits invoice count, proportion, and mixes a plea into the problem statement.",
      },
      {
        id: "d",
        text: "Month-end close had invoice issues across multiple departments.",
        isCorrect: false,
        feedback:
          "Completely unmeasurable and non-specific.",
      },
    ],
    explanation:
      "Keep problem statements free of unverified assumptions; state the exact gap between target and actual performance.",
  },
  {
    id: "s2-q3",
    setId: "set-2",
    competency: "Metrics & Impact",
    difficulty: "Core",
    scenario:
      "An employee is logging a Near-Miss / Process Deviation where 12 pallets were stacked 4-high instead of the 3-high safety limit.",
    prompt: "Which metric framing best communicates both compliance gap and risk impact?",
    options: [
      {
        id: "a",
        text: "12 of 40 pallets (30%) in Aisle C exceeded the 3-tier max height limit (stacked 4-high, 2.4m vs. 1.8m max), creating rack-tip and crush hazard.",
        isCorrect: true,
        feedback:
          "Quantifies exact scope (12/40 = 30%), spec vs. actual (4-high/2.4m vs 3-high/1.8m), location, and hazard.",
      },
      {
        id: "b",
        text: "Several pallets were stacked way too high in the warehouse yesterday.",
        isCorrect: false,
        feedback:
          "'Several' and 'way too high' lack measurable spec comparison.",
      },
      {
        id: "c",
        text: "Forklift drivers stacked 4 pallets high because space was tight.",
        isCorrect: false,
        feedback:
          "Omits location, sample size, and safety standard reference.",
      },
      {
        id: "d",
        text: "Warehouse safety audit score dropped slightly due to pallet issues.",
        isCorrect: false,
        feedback:
          "Does not describe the actual non-conformance observed.",
      },
    ],
    explanation:
      "Always compare 'Observed Actual' against 'Standard / Spec Limit' with concrete units.",
  },
  {
    id: "s2-q4",
    setId: "set-2",
    competency: "Actionable CAPA",
    difficulty: "Advanced",
    scenario:
      "Root cause: Field technicians skipped torque verification because the digital wrench Bluetooth sync dropped offline in basement sites.",
    prompt: "Which Corrective Action is most robust and OE-compliant?",
    options: [
      {
        id: "a",
        text: "Enable offline local buffer storage on digital torque wrenches with auto-sync on reconnect (IT/Maintenance Lead: S. Verma, due 30-Dec) and add mechanical click-check backup SOP.",
        isCorrect: true,
        feedback:
          "Addresses the technical failure mode directly, assigns owner + deadline, and includes a resilient fallback control.",
      },
      {
        id: "b",
        text: "Tell technicians to bring stronger Wi-Fi hotspots to every basement job.",
        isCorrect: false,
        feedback:
          "Impractical workaround with no owner, deadline, or technical verification.",
      },
      {
        id: "c",
        text: "Remove torque verification requirement for basement installations.",
        isCorrect: false,
        feedback:
          "Weakening safety/quality specs to hide tool issues violates OE principles.",
      },
      {
        id: "d",
        text: "Ask supervisors to remind techs about torque rules during morning huddles.",
        isCorrect: false,
        feedback:
          "Reminders don't fix a failing Bluetooth sync tool.",
      },
    ],
    explanation:
      "Robust CAPAs fix the system constraint rather than asking people to work around broken tools or lowering quality standards.",
  },
  {
    id: "s2-q5",
    setId: "set-2",
    competency: "Objective Tone",
    difficulty: "Applied",
    scenario:
      "After an SLA miss, a team lead writes: 'Support Tier 1 dumped incomplete tickets on Tier 2 as usual, wasting 10 hours.'",
    prompt: "Which rewrite meets professional OE escalation standards?",
    options: [
      {
        id: "a",
        text: "28 of 64 escalations (43.8%) routed from Tier 1 to Tier 2 lacked mandatory diagnostic logs, resulting in 10.5 hours of rework/re-triage during Week 49.",
        isCorrect: true,
        feedback:
          "Transforms hostility ('dumped... as usual') into exact handoff defect rate (28/64) and quantified rework hours.",
      },
      {
        id: "b",
        text: "Tier 1 repeatedly sent bad tickets to Tier 2 and wasted half a day.",
        isCorrect: false,
        feedback:
          "'Bad tickets' and 'repeatedly' remain vague and confrontational.",
      },
      {
        id: "c",
        text: "Tier 2 had to fix Tier 1's sloppy ticket handoffs this week.",
        isCorrect: false,
        feedback:
          "'Sloppy' is subjective blame language.",
      },
      {
        id: "d",
        text: "Tickets were escalated without enough info, causing delays.",
        isCorrect: false,
        feedback:
          "Neutral tone, but lacks all numbers, timeframe, and specific missing field.",
      },
    ],
    explanation:
      "Cross-team friction drops dramatically when OE entries measure defect rates at handoff boundaries instead of accusing neighboring teams.",
  },
  {
    id: "s2-q6",
    setId: "set-2",
    competency: "Root Cause & 5-Why",
    difficulty: "Advanced",
    scenario:
      "An OE writer states two root causes for a single spill: (1) Valve gasket wore out past 12-month life, and (2) PM schedule lacked a gasket replacement trigger.",
    prompt: "How do these two points relate in a proper 5-Why chain?",
    options: [
      {
        id: "a",
        text: "Worn gasket is the direct physical cause (Why 1/2), while missing PM schedule trigger is the systemic root cause (Why 3/4) that allowed it to run to failure.",
        isCorrect: true,
        feedback:
          "Correct! Pairing the physical failure mechanism with the management/PM system gap produces complete CAPAs.",
      },
      {
        id: "b",
        text: "Both are identical, so one should be deleted without mentioning PM.",
        isCorrect: false,
        feedback:
          "Deleting the PM gap guarantees another gasket will fail next year.",
      },
      {
        id: "c",
        text: "Only the gasket matters; PM schedules are administrative.",
        isCorrect: false,
        feedback:
          "Preventive Maintenance triggers are core operational controls.",
      },
      {
        id: "d",
        text: "The spill itself is the root cause.",
        isCorrect: false,
        feedback:
          "The spill is the incident/effect.",
      },
    ],
    explanation:
      "Mature OE analysis distinguishes Physical/Technical Cause from Systemic/Process Root Cause.",
  },
  {
    id: "s2-q7",
    setId: "set-2",
    competency: "Actionable CAPA",
    difficulty: "Applied",
    scenario:
      "A CAPA plan says: 'Update SOP-14 to clarify step 6. Owner: Quality Engineer. Due: 10-Jan.'",
    prompt: "What must still be added to make this CAPA audit-complete?",
    options: [
      {
        id: "a",
        text: "Rollout/training communication to operators AND an effectiveness verification check (e.g., 30-day audit of Step 6 compliance).",
        isCorrect: true,
        feedback:
          "Updating a PDF SOP alone rarely changes floor behavior; training + effectiveness verification closes the loop.",
      },
      {
        id: "b",
        text: "Changing the font color of SOP-14 to red.",
        isCorrect: false,
        feedback:
          "Cosmetic formatting is not a verification control.",
      },
      {
        id: "c",
        text: "Adding 5 extra approvers to delay the release.",
        isCorrect: false,
        feedback:
          "Bureaucracy does not verify process effectiveness.",
      },
      {
        id: "d",
        text: "Nothing—updating the SOP document automatically closes every CAPA.",
        isCorrect: false,
        feedback:
          "Auditors routinely reject 'SOP updated' CAPAs without implementation & verification evidence.",
      },
    ],
    explanation:
      "An audit-ready CAPA answers: What changes? Who owns it? By when? How will we verify it worked?",
  },
  {
    id: "s2-q8",
    setId: "set-2",
    competency: "Problem Clarity",
    difficulty: "Core",
    scenario:
      "You observe inconsistent weld bead width on Line 4 during afternoon startup.",
    prompt: "Which observation wording is sharpest and most useful for engineering triage?",
    options: [
      {
        id: "a",
        text: "First 15 frames on Line 4 post-lunch restart (13:30–13:45) showed weld bead width 2.1–2.4 mm vs. 3.0 ± 0.2 mm spec (100% rework required).",
        isCorrect: true,
        feedback:
          "Pinpoints timing (post-lunch restart), sample size (first 15 frames), actual vs. spec dimensions, and disposition.",
      },
      {
        id: "b",
        text: "Welds on Line 4 looked thin right after lunch break.",
        isCorrect: false,
        feedback:
          "'Looked thin' is qualitative and misses measurement vs. spec.",
      },
      {
        id: "c",
        text: "Line 4 welder settings seem off sometimes in the afternoon.",
        isCorrect: false,
        feedback:
          "Guesses the cause ('settings seem off') without giving defect measurements.",
      },
      {
        id: "d",
        text: "Rework happened on Line 4 frames today.",
        isCorrect: false,
        feedback:
          "Too broad to narrow down startup vs. steady-state defects.",
      },
    ],
    explanation:
      "Recording 'when in the cycle' (e.g., startup vs. steady state) plus actual vs. spec measurements accelerates root cause discovery.",
  },
  {
    id: "s2-q9",
    setId: "set-2",
    competency: "Metrics & Impact",
    difficulty: "Applied",
    scenario:
      "After an improvement Kaizen, onboarding cycle time dropped from 9 days to 4 days.",
    prompt: "How should the OE impact summary present this result?",
    options: [
      {
        id: "a",
        text: "Reduced average onboarding lead time by 55.6% (from 9.0 days baseline to 4.0 days across 32 hires in Q4), saving 160 wait-days.",
        isCorrect: true,
        feedback:
          "Shows Before, After, % improvement, sample size, and total operational gain.",
      },
      {
        id: "b",
        text: "Onboarding is much faster now after the new Kaizen.",
        isCorrect: false,
        feedback:
          "No before/after numbers or sample size.",
      },
      {
        id: "c",
        text: "Cycle time improved by 5 days.",
        isCorrect: false,
        feedback:
          "Without the baseline (from 9 to 4), '5 days' lacks context.",
      },
      {
        id: "d",
        text: "HR worked harder to finish onboarding earlier.",
        isCorrect: false,
        feedback:
          "Attributes process improvement to effort rather than measurable process change.",
      },
    ],
    explanation:
      "Impact statements always state Baseline -> Post-Change -> Relative % Gain -> Sample/Period.",
  },
  {
    id: "s2-q10",
    setId: "set-2",
    competency: "Objective Tone",
    difficulty: "Core",
    scenario:
      "During OE coaching, reviewers audit root cause and observation entries for subjective blame phrasing.",
    prompt:
      "Which phrase should ALWAYS be avoided when writing an OE root cause or observation?",
    options: [
      {
        id: "a",
        text: "'Operator failed due to human carelessness / lack of common sense.'",
        isCorrect: true,
        feedback:
          "Correct! 'Human error' or 'carelessness' is a dead-end label, never a root cause in Operational Excellence.",
      },
      {
        id: "b",
        text: "'Visual indicator was obscured under ambient lighting of 120 lux.'",
        isCorrect: false,
        feedback:
          "That is an objective environmental measurement.",
      },
      {
        id: "c",
        text: "'Form allowed submission with blank Lot ID field.'",
        isCorrect: false,
        feedback:
          "That is an objective system validation gap.",
      },
      {
        id: "d",
        text: "'Cycle time exceeded 45-second takt by 11 seconds.'",
        isCorrect: false,
        feedback:
          "That is an objective time-study measurement.",
      },
    ],
    explanation:
      "In OE writing, 'human error' is the starting point for investigation ('what in the tool, interface, or standard allowed the error?'), never the conclusion.",
  },

  // ===================== SET 3 (10 Questions) =====================
  {
    id: "s3-q1",
    setId: "set-3",
    competency: "Actionable CAPA",
    difficulty: "Applied",
    scenario:
      "An internal audit flagged expired reagent bottles in Lab Bay 2. Immediate action: 4 expired bottles quarantined and disposed.",
    prompt: "Which Preventive Action best stops recurrence across all lab bays?",
    options: [
      {
        id: "a",
        text: "Configure LIMS inventory alert 14 days prior to expiry + mandatory weekly FIFO bin scan across Bays 1–4 (Lab Lead: M. Khan, due 28-Dec).",
        isCorrect: true,
        feedback:
          "Horizontal deployment across Bays 1–4 + automated early warning + owner & date = strong preventive CAPA.",
      },
      {
        id: "b",
        text: "Throw away the 4 expired bottles in Bay 2.",
        isCorrect: false,
        feedback:
          "That is only immediate containment for Bay 2.",
      },
      {
        id: "c",
        text: "Tell lab staff to look at expiry dates before testing.",
        isCorrect: false,
        feedback:
          "Relies purely on memory and ignores Bays 1, 3, and 4.",
      },
      {
        id: "d",
        text: "Hide older bottles behind newer ones during audits.",
        isCorrect: false,
        feedback:
          "Non-compliant and unethical!",
      },
    ],
    explanation:
      "True Preventive Actions apply horizontally across similar areas/lines (Yokoten) and introduce proactive triggers before failure occurs.",
  },
  {
    id: "s3-q2",
    setId: "set-3",
    competency: "Problem Clarity",
    difficulty: "Applied",
    scenario:
      "Customer returns spiked for Model X-200 headsets due to loose charging ports.",
    prompt: "Which OE problem statement best scopes the defect?",
    options: [
      {
        id: "a",
        text: "Model X-200 RMA returns for loose USB-C ports rose from 0.6% (Q3) to 3.9% in Oct–Nov (142 of 3,640 units shipped from Lot Series L9).",
        isCorrect: true,
        feedback:
          "Clearly specifies product model, failure mode, trend shift (0.6% -> 3.9%), unit counts, and affected lot series.",
      },
      {
        id: "b",
        text: "Customers are complaining about cheap charging ports on our headsets.",
        isCorrect: false,
        feedback:
          "Omits model, failure rate, baseline, and lot scope.",
      },
      {
        id: "c",
        text: "Supplier sent faulty USB-C ports in Q4.",
        isCorrect: false,
        feedback:
          "Jumps to blaming supplier before scoping lots and testing root cause.",
      },
      {
        id: "d",
        text: "RMA volume increased recently.",
        isCorrect: false,
        feedback:
          "Lacks product, defect, count, and rate.",
      },
    ],
    explanation:
      "Scoping by product, time trend, rate, and lot narrows investigation from 'everything' to the exact change point.",
  },
  {
    id: "s3-q3",
    setId: "set-3",
    competency: "Root Cause & 5-Why",
    difficulty: "Advanced",
    scenario:
      "Two parallel shifts use the same CNC machine. Shift A has 0.4% scrap; Shift B has 4.1% scrap. Tooling and raw material lots are identical.",
    prompt: "What does this comparative OE data tell you to investigate next in your 5-Why?",
    options: [
      {
        id: "a",
        text: "Compare setup/offset verification steps, coolant check routine, and standard work adherence between Shift A and Shift B.",
        isCorrect: true,
        feedback:
          "Smart Is/Is-Not analysis! Because machine and material are identical, the causal delta sits in shift setup/standard-work execution.",
      },
      {
        id: "b",
        text: "Conclude that raw material is defective.",
        isCorrect: false,
        feedback:
          "Contradicts the evidence: raw material lots are identical yet Shift A has 0.4% scrap.",
      },
      {
        id: "c",
        text: "Fire Shift B operators immediately without studying the method.",
        isCorrect: false,
        feedback:
          "Violates OE investigation discipline; Shift B may lack a fixture gauge or visual standard Shift A uses.",
      },
      {
        id: "d",
        text: "Average the two shifts together (2.25%) and ignore the gap.",
        isCorrect: false,
        feedback:
          "Averaging hides actionable variation.",
      },
    ],
    explanation:
      "Is / Is-Not stratification prevents false root causes by matching where the defect occurs against what differs.",
  },
  {
    id: "s3-q4",
    setId: "set-3",
    competency: "Metrics & Impact",
    difficulty: "Advanced",
    scenario:
      "A team automates daily report reconciliation, cutting manual spreadsheet work from 45 minutes/day to 3 minutes/day across 5 analysts.",
    prompt: "Which OE value-impact statement is accurate and audit-defensible?",
    options: [
      {
        id: "a",
        text: "Automated Python validation reduced reconciliation effort by 93.3% (45 to 3 mins/analyst/day), reclaiming 3.5 labor-hours/day (~73 hrs/month) and eliminating manual copy-paste errors.",
        isCorrect: true,
        feedback:
          "Accurate math: 42 mins saved × 5 analysts = 210 mins/day = 3.5 hrs/day (~73 hrs/21 workdays). Clear, verifiable impact.",
      },
      {
        id: "b",
        text: "Saved hundreds of hours every week by automating everything.",
        isCorrect: false,
        feedback:
          "Exaggerated, inaccurate math undermines audit trust.",
      },
      {
        id: "c",
        text: "Analysts don't have to reconcile reports anymore.",
        isCorrect: false,
        feedback:
          "False—they still spend 3 mins/day reviewing automated output.",
      },
      {
        id: "d",
        text: "Productivity improved enormously across the whole department.",
        isCorrect: false,
        feedback:
          "Vague puffery without verifiable baseline or math.",
      },
    ],
    explanation:
      "Credible OE documentation shows transparent arithmetic (before, after, unit volume, realistic monthly rollup).",
  },
  {
    id: "s3-q5",
    setId: "set-3",
    competency: "Objective Tone",
    difficulty: "Applied",
    scenario:
      "During a cross-functional review, an OE writer needs to document that Finance missed the Tuesday cutoff for budget sign-off.",
    prompt: "Which phrasing keeps the record factual and non-adversarial?",
    options: [
      {
        id: "a",
        text: "Budget sign-off for PO #7712 was received Thursday 16:10 (40 hrs past Tuesday 12:00 SLA cutoff), delaying vendor release by 2 business days; automated 24-hr pre-cutoff reminder was not configured.",
        isCorrect: true,
        feedback:
          "Factual timestamps, SLA reference, downstream impact, and neutral systemic observation.",
      },
      {
        id: "b",
        text: "Finance dragged their feet and delayed PO #7712 because they don't prioritize operations.",
        isCorrect: false,
        feedback:
          "Assigns motive ('don't prioritize') and uses unprofessional idiom ('dragged their feet').",
      },
      {
        id: "c",
        text: "Finance was late again, causing vendor issues.",
        isCorrect: false,
        feedback:
          "Lacks PO ID, timestamps, SLA, and exact delay.",
      },
      {
        id: "d",
        text: "Nothing should be logged because it might upset Finance.",
        isCorrect: false,
        feedback:
          "Suppressing factual SLA misses prevents process improvement.",
      },
    ],
    explanation:
      "Timestamps + SLA benchmark + systemic gap keep OE records objective even across sensitive departmental boundaries.",
  },
  {
    id: "s3-q6",
    setId: "set-3",
    competency: "Actionable CAPA",
    difficulty: "Core",
    scenario:
      "You are defining an Effectiveness Check for a new Poka-Yoke fixture designed to stop upside-down part insertion.",
    prompt: "Which verification criterion proves the CAPA actually worked?",
    options: [
      {
        id: "a",
        text: "Zero inverted-part defects across 30 consecutive production runs (min. 5,000 units) plus operator sign-off that fixture cannot accept reversed parts.",
        isCorrect: true,
        feedback:
          "Combines physical challenge-test proof (cannot accept reversed part) with sustained production run data.",
      },
      {
        id: "b",
        text: "Confirm the purchase order for the fixture was paid.",
        isCorrect: false,
        feedback:
          "Payment confirms procurement, not defect elimination.",
      },
      {
        id: "c",
        text: "Ask the supervisor if things feel better now.",
        isCorrect: false,
        feedback:
          "Subjective perception is not verification.",
      },
      {
        id: "d",
        text: "Wait until a customer complains again.",
        isCorrect: false,
        feedback:
          "Relying on customer escapes means zero internal verification.",
      },
    ],
    explanation:
      "Effectiveness verification requires measurable defect-free output over a defined sample/window plus functional challenge testing.",
  },
  {
    id: "s3-q7",
    setId: "set-3",
    competency: "Problem Clarity",
    difficulty: "Core",
    scenario:
      "A training quiz asks: What are the core building blocks of a complete OE Problem Statement?",
    prompt: "Select the most complete checklist.",
    options: [
      {
        id: "a",
        text: "Specific Process/Location + Timeframe + Quantified Gap (Actual vs. Target/Spec) + Measurable Operational/Customer Impact.",
        isCorrect: true,
        feedback:
          "Yes! Those four pillars make any OE problem statement immediately actionable without guessing.",
      },
      {
        id: "b",
        text: "Employee Name + Blame Assignment + Desired Punishment + Quick Guess.",
        isCorrect: false,
        feedback:
          "Punitive blame statements violate OE culture and methodology.",
      },
      {
        id: "c",
        text: "Proposed Solution + Budget Request + Software Vendor Quote.",
        isCorrect: false,
        feedback:
          "Solutions belong after root cause analysis, not inside the problem statement.",
      },
      {
        id: "d",
        text: "One-line summary with emotional urgency ('ASAP / Critical!!').",
        isCorrect: false,
        feedback:
          "Urgency tags cannot substitute for facts and metrics.",
      },
    ],
    explanation:
      "Process/Where + When + Quantified Gap + Impact = gold-standard OE Problem Statement.",
  },
  {
    id: "s3-q8",
    setId: "set-3",
    competency: "Root Cause & 5-Why",
    difficulty: "Applied",
    scenario:
      "An automated email alert fired, yet nobody responded for 6 hours. Investigation shows alerts went to an unmonitored legacy distribution list.",
    prompt: "Which root cause statement accurately guides a permanent fix?",
    options: [
      {
        id: "a",
        text: "Alert routing pointed to deprecated DL 'ops-old@' with no active on-call roster integration or escalation fallback.",
        isCorrect: true,
        feedback:
          "Pinpoints the exact configuration failure and missing escalation fallback.",
      },
      {
        id: "b",
        text: "On-call engineers ignored their inbox for 6 hours.",
        isCorrect: false,
        feedback:
          "Inaccurate—the active team never received the alert.",
      },
      {
        id: "c",
        text: "Too many emails exist in the company.",
        isCorrect: false,
        feedback:
          "Broad complaint that doesn't identify the routing defect.",
      },
      {
        id: "d",
        text: "System crashed at night.",
        isCorrect: false,
        feedback:
          "Describes the trigger event, not why response took 6 hours.",
      },
    ],
    explanation:
      "Accurate root causes ensure the team fixes alert routing & escalation rules rather than lecturing people for alerts they never saw.",
  },
  {
    id: "s3-q9",
    setId: "set-3",
    competency: "Metrics & Impact",
    difficulty: "Core",
    scenario:
      "You are preparing the monthly Operational Excellence dashboard for an assembly cell's scrap reduction initiative.",
    prompt:
      "Which pair of metrics prevents 'gaming the numbers' when reporting scrap reduction?",
    options: [
      {
        id: "a",
        text: "Scrap % alongside First-Pass Yield (FPY) and Rework Hours—so defects aren't merely reclassified as rework.",
        isCorrect: true,
        feedback:
          "Balanced guardrails! Tracking Scrap % + FPY + Rework ensures genuine quality improvement rather than reclassification.",
      },
      {
        id: "b",
        text: "Only total scrap bin weight once per quarter.",
        isCorrect: false,
        feedback:
          "Delayed and misses rework/FPY shifts.",
      },
      {
        id: "c",
        text: "Number of motivational posters displayed on the line.",
        isCorrect: false,
        feedback:
          "Not an operational performance metric.",
      },
      {
        id: "d",
        text: "Only Shift A metrics while excluding Shift B.",
        isCorrect: false,
        feedback:
          "Cherry-picking shifts distorts true cell performance.",
      },
    ],
    explanation:
      "Paired guardrail metrics (e.g., Speed + Quality, Scrap + FPY) keep OE reporting honest and meaningful.",
  },
  {
    id: "s3-q10",
    setId: "set-3",
    competency: "Objective Tone",
    difficulty: "Applied",
    scenario:
      "An employee retakes an OE assessment and complains that memorizing answers isn't working because options rotated. How does OE mindset explain why rigorous practice matters?",
    prompt: "Which principle aligns with OE Standard Work & Competency Verification?",
    options: [
      {
        id: "a",
        text: "Verification tests true understanding of principles (clarity, metrics, causal depth, CAPA) under varied scenarios rather than rote position recall.",
        isCorrect: true,
        feedback:
          "Spot on! Randomizing sets and option order ensures genuine capability rather than '1-B, 2-C' memorization.",
      },
      {
        id: "b",
        text: "Quizzes should always keep exact same option order so everyone passes quickly.",
        isCorrect: false,
        feedback:
          "Static option order rewards memorization instead of competence.",
      },
      {
        id: "c",
        text: "Only managers need to understand OE writing standards.",
        isCorrect: false,
        feedback:
          "Frontline staff generate most observations and Kaizens—everyone needs OE clarity.",
      },
      {
        id: "d",
        text: "Real-time feedback should never be shown during training practice.",
        isCorrect: false,
        feedback:
          "Immediate feedback during training accelerates skill building before formal qualification.",
      },
    ],
    explanation:
      "Training practice uses immediate feedback to build skill; qualification assessment uses rotating sets & shuffled options to certify real mastery.",
  },
];

export const BUILTIN_MCQ_QUESTIONS: McqQuestion[] = RAW_SEED_MCQS.map((q) => ({
  ...q,
  topicId: COMPETENCY_TO_TOPIC_ID[q.competency],
  isSeeded: true,
  createdBy: "Admin Seed",
}));

const RAW_SEED_WRITING_PROMPTS: Omit<WritingPrompt, "topicId">[] = [
  // SET 1 WRITING PROMPTS
  {
    id: "wp-s1-1",
    setId: "set-1",
    title: "Rewrite Vague Packaging Defect Observation",
    competency: "Problem Clarity",
    context:
      "Line 2 Pouch Sealing had 27 leaking pouches out of 450 inspected between 08:00 and 10:00 (target defect rate < 0.5%). Seal jaw temperature drifted 12°C below the 165°C spec because the thermocouple clip loosened. Operator paused the line for 20 mins and Maintenance Lead (A. Roy) will install locking brackets by 18-Dec, verified across 3 shifts.",
    weakDraft:
      "Line 2 operators made bad pouches this morning because the machine was careless and heating wasn't working properly. Someone needs to fix it soon.",
    requirements: [
      "Identify exact process/location and time window",
      "Include quantified defect count/rate vs. target/spec",
      "State causal factor objectively without blaming operators",
      "Specify corrective action, owner, timeline, and verification",
    ],
    keywordsHint: ["27", "450", "6%", "165°C", "thermocouple", "owner", "by"],
    modelAnswer:
      "On Line 2 Pouch Sealing (08:00–10:00), 27 of 450 pouches (6.0% vs. <0.5% target) failed seal integrity, causing a 20-minute line stop. Root cause: loosened thermocouple clip caused seal jaw temperature to drift 12°C below the 165°C specification. Action: Maintenance Lead (A. Roy) will install locking thermocouple brackets and add a startup clamp check by 18-Dec, verified via 3 consecutive shifts at <0.5% defect rate.",
  },
  {
    id: "wp-s1-2",
    setId: "set-1",
    title: "Escalation Entry for Delayed Order Dispatch",
    competency: "Metrics & Impact",
    context:
      "At Dispatch Hub West on Tuesday, 38 of 190 same-day orders missed the 17:00 carrier cutoff (baseline miss rate 2%). Printer spooler crashed after an unscheduled ERP patch, halting manifest printing for 50 minutes. IT Ops (N. Patel) will stage patches during 02:00 maintenance windows starting 20-Dec, verified by 14-day zero-cutoff-miss audit.",
    weakDraft:
      "Many orders went out late on Tuesday because IT broke the printer system again and ruined our day.",
    requirements: [
      "Replace 'many' with exact volume and % vs. baseline",
      "Use neutral, non-blaming technical cause",
      "Include downtime/operational impact",
      "Define preventive action, owner, date, and verification",
    ],
    keywordsHint: ["38", "190", "20%", "50", "ERP", "N. Patel", "verified"],
    modelAnswer:
      "At Dispatch Hub West on Tuesday, 38 of 190 same-day orders (20.0% vs. 2.0% baseline) missed the 17:00 carrier cutoff after an unscheduled ERP patch crashed the manifest spooler for 50 minutes. Root cause: change-control policy permitted midday production patches without print-queue checks. CAPA: IT Ops Lead (N. Patel) will restrict ERP patching to 02:00 maintenance windows with automated spooler smoke-test by 20-Dec, verified across 14 days of on-time cutoffs.",
  },
  {
    id: "wp-s1-3",
    setId: "set-1",
    title: "Safety & Compliance Log Correction",
    competency: "Objective Tone",
    context:
      "During Forklift Bay 1 audit on 12-Dec, 4 of 10 pre-shift inspection checklists were blank because tablet chargers at the dock were unplugged and batteries died mid-shift. Safety Coordinator (D. Das) will hardwire wall-mounted charging docks by 21-Dec and verify 100% digital completion for 30 days.",
    weakDraft:
      "Drivers were lazy and didn't bother filling out forklift inspection forms on 12-Dec. Give them a warning.",
    requirements: [
      "Remove judgmental words ('lazy', 'didn't bother')",
      "State exact audit ratio (4 of 10)",
      "Identify equipment/process root cause",
      "Specify physical CAPA, owner, due date, and verification",
    ],
    keywordsHint: ["4", "10", "40%", "charger", "D. Das", "30 days"],
    modelAnswer:
      "During the 12-Dec Forklift Bay 1 audit, 4 of 10 pre-shift safety checklists (40%) were unrecorded. Root cause: portable tablet chargers were unplugged at the shared dock, depleting batteries before shift start. CAPA: Safety Coordinator (D. Das) will install hardwired wall-mounted tablet docks with shift-start lockout alerts by 21-Dec, verified via 30-day 100% log completion audit.",
  },

  // SET 2 WRITING PROMPTS
  {
    id: "wp-s2-1",
    setId: "set-2",
    title: "5-Why Root Cause & CAPA for Wrong Billing Tier",
    competency: "Root Cause & 5-Why",
    context:
      "In November Enterprise Onboarding, 14 of 80 new client accounts (17.5%) were billed on Standard Tier instead of Enterprise Tier, causing $11,200 underbilling. Why? Sales CRM plan code didn't sync to Billing ERP, forcing manual dropdown selection without validation. RevOps Lead (K. Rao) will deploy API field-mapping sync by 24-Dec, verified via 100% reconciliation across next 50 accounts.",
    weakDraft:
      "Billing team picked the wrong tier for 14 clients and lost money. They need to read contracts carefully.",
    requirements: [
      "Quantify account rate (14/80 = 17.5%) and financial impact ($11,200)",
      "Trace causal chain past manual selection to CRM-ERP sync gap",
      "Avoid blaming Billing staff",
      "Specify automated CAPA, owner, timeline, and verification",
    ],
    keywordsHint: ["14", "80", "$11,200", "CRM", "API", "K. Rao", "24-Dec"],
    modelAnswer:
      "In November onboarding, 14 of 80 Enterprise accounts (17.5%) were billed at Standard rates, creating $11,200 revenue leakage (target: $0). Root cause: Sales CRM plan codes were not integrated with Billing ERP, forcing manual tier entry without contract cross-check. CAPA: RevOps Lead (K. Rao) will enable automated CRM-to-ERP API plan sync with validation lock by 24-Dec, verified via 100% invoice audit across the next 50 onboardings.",
  },
  {
    id: "wp-s2-2",
    setId: "set-2",
    title: "Machine Changeover Delay Documentation",
    competency: "Problem Clarity",
    context:
      "Press Line 3 changeover took 74 minutes vs. 35-minute SMED standard on 3 consecutive runs this week (117 mins lost capacity). Die-bolt wrenches were stored in a central crib 120 meters away instead of point-of-use shadow boards. Production Engineer (P. Sen) will install shadow-board tool carts at Line 3 by 23-Dec, targeting <=35 min across 10 runs.",
    weakDraft:
      "Line 3 changeovers are super slow because operators take too long walking around looking for tools.",
    requirements: [
      "Compare actual changeover time (74 min) to SMED target (35 min) and lost capacity",
      "State systemic layout gap (central crib 120m away)",
      "Define point-of-use CAPA with owner, due date, and target verification",
    ],
    keywordsHint: ["74", "35", "117", "120", "shadow", "P. Sen", "23-Dec"],
    modelAnswer:
      "Press Line 3 averaged 74-minute changeovers across 3 runs this week versus the 35-minute SMED standard (+111% overrun, losing 117 production minutes). Root cause: required die-bolt tooling is stored in a central crib 120 meters from the press rather than at point-of-use. CAPA: Production Engineer (P. Sen) will deploy dedicated shadow-board tool carts beside Line 3 by 23-Dec, verified by achieving <=35-minute changeovers across 10 consecutive runs.",
  },
  {
    id: "wp-s2-3",
    setId: "set-2",
    title: "Customer Support SLA Breach Analysis",
    competency: "Actionable CAPA",
    context:
      "Priority-1 outage tickets exceeded the 15-minute first-response SLA in 9 of 25 incidents (36%) during weekend shifts, peaking at 48 minutes. PagerDuty routing lacked a secondary escalation backup when primary engineer was on an active bridge call. SRE Lead (T. Bose) will configure 5-minute auto-escalation to secondary on-call by 19-Dec, verified over 4 weekends at >=98% SLA.",
    weakDraft:
      "Weekend P1 response was terrible and missed SLA many times. Engineers must answer faster.",
    requirements: [
      "Specify exact breach ratio (9/25 = 36%) and peak vs. 15-min SLA",
      "Describe routing/escalation root cause objectively",
      "Include owner, date, technical fix, and verification window",
    ],
    keywordsHint: ["9", "25", "15", "48", "escalation", "T. Bose", "19-Dec"],
    modelAnswer:
      "Weekend Priority-1 incidents breached the 15-minute first-response SLA in 9 of 25 cases (36%, max response 48 minutes). Root cause: PagerDuty alert routing had no secondary escalation rule when the primary on-call engineer was occupied on an existing bridge call. CAPA: SRE Lead (T. Bose) will configure a 5-minute unacknowledged auto-escalation to secondary on-call by 19-Dec, verified by achieving >=98% SLA compliance over 4 consecutive weekends.",
  },

  // SET 3 WRITING PROMPTS
  {
    id: "wp-s3-1",
    setId: "set-3",
    title: "Cold-Chain Excursion Audit CAPA",
    competency: "Actionable CAPA",
    context:
      "Warehouse Cold Room B drifted to 9.4°C for 40 minutes (spec: 2–8°C), risking $18,500 of biologics inventory (quarantined for stability check). Strip-curtain door seal had a 4 cm tear and door-ajar alarm delay was set to 45 mins instead of 5 mins. Facilities Manager (R. Iyer) will replace curtains and reset alarm delay to 5 mins across Cold Rooms A–C by 21-Dec, verified by 30-day logger review.",
    weakDraft:
      "Cold room got warm yesterday and almost ruined stock because the door was left open too long. Fix the door.",
    requirements: [
      "State exact temperature excursion vs. 2–8°C spec, duration, and inventory at risk",
      "Include both physical seal tear and 45-min alarm delay root causes",
      "Include horizontal deployment (Rooms A–C), owner, deadline, and verification",
    ],
    keywordsHint: ["9.4", "2–8", "40", "$18,500", "5 min", "R. Iyer", "Rooms A"],
    modelAnswer:
      "Cold Room B experienced a 40-minute excursion reaching 9.4°C (spec: 2–8°C), placing $18,500 of biologics under stability quarantine. Root cause: a 4 cm tear in the strip curtain combined with a 45-minute door-ajar alarm delay prevented timely intervention. CAPA: Facilities Manager (R. Iyer) will replace damaged curtains and reconfigure alarm thresholds to 5 minutes across Cold Rooms A–C by 21-Dec, verified via 30-day continuous logger audit showing zero excursions.",
  },
  {
    id: "wp-s3-2",
    setId: "set-3",
    title: "Kaizen Impact & Standardization Summary",
    competency: "Metrics & Impact",
    context:
      "Kit Assembly Cell 1 suffered 18 missing-part customer complaints in Q3 (2.4% of 750 kits). Team introduced gravimetric check-weighing scales with barcode pass/fail lock. In Q4 (first 600 kits), missing-part complaints dropped to 0 (0.0%), saving $6,300 in express re-shipments. Cell Lead (M. Verma) will roll out scale locks to Cells 2 and 3 by 15-Jan.",
    weakDraft:
      "We put a scale on Cell 1 and missing parts went down a lot. Good job team, we will put it in other cells later.",
    requirements: [
      "Quantify Before vs. After rates and sample volumes (18/750 vs. 0/600)",
      "State financial/cost avoidance impact ($6,300)",
      "Document horizontal deployment (Cells 2–3), owner, and date",
    ],
    keywordsHint: ["18", "750", "600", "0%", "$6,300", "Cells 2", "15-Jan"],
    modelAnswer:
      "Introducing gravimetric check-weighing with barcode pass/fail interlock on Kit Assembly Cell 1 reduced missing-part complaints by 100%—from 18 of 750 kits (2.4%) in Q3 to 0 of 600 kits (0.0%) in Q4—avoiding $6,300 in express re-shipment costs. Standardization plan: Cell Lead (M. Verma) will deploy identical check-weigh locks to Assembly Cells 2 and 3 by 15-Jan, verified by 30-day post-launch zero-defect tracking.",
  },
  {
    id: "wp-s3-3",
    setId: "set-3",
    title: "Supplier Receiving Inspection Gap",
    competency: "Objective Tone",
    context:
      "Receiving Dock accepted 3 pallets (1,200 units) of Alloy Brackets without Certificate of Analysis (CoA), halting Assembly Line 1 for 3 hours ($4,800 downtime) when hardness failed. ERP receiving screen allowed GRN posting without CoA PDF attachment. Supply Quality Lead (S. Menon) will enforce mandatory CoA upload gate in ERP by 26-Dec, verified via 100% GRN audit over 4 weeks.",
    weakDraft:
      "Receiving guys accepted bad brackets from the vendor without checking papers and shut down our line. Always check paperwork!",
    requirements: [
      "Replace blame ('receiving guys', 'bad brackets') with exact quantities and downtime cost",
      "Identify ERP system control gap allowing GRN without CoA",
      "Define systemic CAPA, owner, date, and 4-week verification",
    ],
    keywordsHint: ["1,200", "CoA", "$4,800", "ERP", "S. Menon", "26-Dec", "4 weeks"],
    modelAnswer:
      "Receiving Dock posted GRN for 3 pallets (1,200 alloy brackets) lacking a Certificate of Analysis (CoA), causing a 3-hour Line 1 stoppage ($4,800 impact) when parts failed hardness testing. Root cause: ERP receiving workflow permitted GRN completion without mandatory CoA attachment verification. CAPA: Supply Quality Lead (S. Menon) will implement a hard ERP upload gate blocking GRN posting without verified CoA by 26-Dec, verified via 4-week 100% incoming GRN audit.",
  },
];

export const BUILTIN_WRITING_PROMPTS: WritingPrompt[] =
  RAW_SEED_WRITING_PROMPTS.map((p) => ({
    ...p,
    topicId: COMPETENCY_TO_TOPIC_ID[p.competency],
    isSeeded: true,
    createdBy: "Admin Seed",
  }));

/**
 * Fisher-Yates shuffle returning a new array without mutating input.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

/**
 * Picks the next question set in rotation so re-attempts avoid repeating the same set.
 */
export function pickNextRotatedSet(lastSetId?: QuestionSetId | "mixed"): QuestionSetId {
  if (lastSetId === "set-1") return "set-2";
  if (lastSetId === "set-2") return "set-3";
  if (lastSetId === "set-3") return "set-1";
  return "set-1";
}

/**
 * Samples MCQs cleanly across competencies, shuffles question order (if enabled),
 * and shuffles each question's option sequence (A/B/C/D) so options never stay static.
 */
export function sampleMcqQuestions(params: {
  allQuestions: McqQuestion[];
  setChoice: QuestionSetChoice;
  count: number;
  topicIds?: string[];
  lastSetId?: QuestionSetId | "mixed";
  excludeIds?: string[];
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
}): { resolvedSetId: QuestionSetId | "mixed"; questions: SampledMcqQuestion[] } {
  const {
    allQuestions,
    setChoice,
    count,
    topicIds,
    lastSetId,
    excludeIds = [],
    shuffleQuestions = true,
    shuffleOptions = true,
  } = params;

  const resolvedSetId: QuestionSetId | "mixed" =
    setChoice === "auto" ? pickNextRotatedSet(lastSetId) : setChoice;

  const setFiltered =
    resolvedSetId === "mixed"
      ? [...allQuestions]
      : allQuestions.filter((q) => q.setId === resolvedSetId);

  const topicFiltered =
    topicIds && topicIds.length > 0
      ? setFiltered.filter((q) => topicIds.includes(q.topicId))
      : setFiltered;

  const pool =
    topicFiltered.length > 0
      ? topicFiltered
      : topicIds && topicIds.length > 0
      ? allQuestions.filter((q) => topicIds.includes(q.topicId))
      : setFiltered;

  // Prefer unseen questions first when sampling within a pool
  const unseen = pool.filter((q) => !excludeIds.includes(q.id));
  const seen = pool.filter((q) => excludeIds.includes(q.id));

  const orderedPool = shuffleQuestions
    ? [...shuffleArray(unseen), ...shuffleArray(seen)]
    : [...unseen, ...seen];

  // Ensure balanced competency coverage when sampling fewer than pool length
  const selected: McqQuestion[] = [];
  const usedIds = new Set<string>();

  if (count < orderedPool.length) {
    for (const comp of ALL_COMPETENCIES) {
      if (selected.length >= count) break;
      const match = orderedPool.find(
        (q) => q.competency === comp && !usedIds.has(q.id)
      );
      if (match) {
        selected.push(match);
        usedIds.add(match.id);
      }
    }
  }

  for (const q of orderedPool) {
    if (selected.length >= count) break;
    if (!usedIds.has(q.id)) {
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  const finalOrder = shuffleQuestions ? shuffleArray(selected) : selected;

  const sampled: SampledMcqQuestion[] = finalOrder.map((q) => {
    const shuffledOptions = shuffleOptions
      ? shuffleArray(q.options)
      : [...q.options];
    return {
      ...q,
      shuffledOptions,
      optionLabels: shuffledOptions.map(
        (_, idx) => OPTION_LETTERS[idx] ?? String(idx + 1)
      ),
    };
  });

  return { resolvedSetId, questions: sampled };
}

/**
 * Samples writing prompts matching the resolved set (or mixed across all sets).
 */
export function sampleWritingPrompts(params: {
  allPrompts: WritingPrompt[];
  resolvedSetId: QuestionSetId | "mixed";
  count: number;
  topicIds?: string[];
  excludeIds?: string[];
}): WritingPrompt[] {
  const { allPrompts, resolvedSetId, count, topicIds, excludeIds = [] } = params;
  const setFiltered =
    resolvedSetId === "mixed"
      ? [...allPrompts]
      : allPrompts.filter((p) => p.setId === resolvedSetId);

  const topicFiltered =
    topicIds && topicIds.length > 0
      ? setFiltered.filter((p) => topicIds.includes(p.topicId))
      : setFiltered;

  const pool =
    topicFiltered.length > 0
      ? topicFiltered
      : topicIds && topicIds.length > 0
      ? allPrompts.filter((p) => topicIds.includes(p.topicId))
      : setFiltered;

  const unseen = shuffleArray(pool.filter((p) => !excludeIds.includes(p.id)));
  const seen = shuffleArray(pool.filter((p) => excludeIds.includes(p.id)));
  return [...unseen, ...seen].slice(0, count);
}
