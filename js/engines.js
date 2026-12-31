/* LaunchForge Global — Pure Business, Financial, Market Sizing,
 * Marketing Budget, UVP, Consultation & Real-Time Support Chat Engines.
 * Zero external dependencies. Shared by Browser UI & Node.js unit tests.
 */
(function (root) {
  function clamp(val, min, max) {
    const n = Number(val);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function safeNum(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  /* 1. Viability Gate — Honest Go / Pilot / Stop Analyzer */
  function scoreViability(inputs) {
    const demand = clamp(inputs.demand, 1, 10);         // Active search/pain urgency
    const wtp = clamp(inputs.wtp, 1, 10);               // Proven willingness to pay
    const zeroBudget = clamp(inputs.zeroBudget, 1, 10); // Can reach buyers at $0 cash
    const moat = clamp(inputs.moat, 1, 10);             // Differentiation vs free/incumbents
    const speed = clamp(inputs.speed, 1, 10);           // Time-to-deliver first paid value
    const margin = clamp(inputs.margin, 1, 10);         // Gross margin / low delivery cost

    // Weighted score out of 100
    const weighted = (
      demand * 0.22 +
      wtp * 0.22 +
      zeroBudget * 0.18 +
      moat * 0.14 +
      speed * 0.12 +
      margin * 0.12
    ) * 10;

    const score = Math.round(weighted);
    let verdict = "HOLD / DO NOT LAUNCH";
    let status = "stop";
    let summary = "Too risky at zero investment. Do not build full code yet — narrow the audience, raise outcome specificity, or pick a sharper pain point with existing buyers.";
    let blockers = [];

    if (demand < 5) blockers.push("Low pain urgency — buyers may browse free content instead of paying.");
    if (wtp < 5) blockers.push("Weak willingness-to-pay — validate with 3 pre-sale/audit commitments before coding.");
    if (zeroBudget < 5) blockers.push("Hard to acquire clients at $0 — requires paid ads or paid creators you shouldn't fund yet.");
    if (moat < 4) blockers.push("Commodity risk — differentiate via interactive tools, niche focus, or done-with-you speed.");

    if (score >= 76 && demand >= 6 && wtp >= 6) {
      verdict = "GO — HIGH REVENUE PROBABILITY";
      status = "go";
      summary = "Strong fit for zero-investment launch. Execute Phase 1 immediately: deploy free diagnostic tools, run ethical direct outreach + organic video, and pitch fixed-fee sprints alongside self-serve access.";
    } else if (score >= 56 && wtp >= 4) {
      verdict = "CONDITIONAL PILOT — VALIDATE FIRST";
      status = "pilot";
      summary = "Promising but not yet bulletproof. Run a 14-day zero-cost validation sprint (100 targeted touches + 10 organic posts) to secure 3 real leads or 1 paid pilot before expanding scope.";
    }

    return { score, verdict, status, summary, blockers };
  }

  /* 2. Bottom-Up TAM / SAM / SOM Calculator */
  function calcTamSamSom(inputs) {
    const universe = Math.max(0, safeNum(inputs.universe, 0));
    const eligiblePct = clamp(inputs.eligiblePct, 0, 100);
    const reachablePct = clamp(inputs.reachablePct, 0, 100);
    const annualArpu = Math.max(0, safeNum(inputs.annualArpu, 0));
    const targetSharePct = clamp(inputs.targetSharePct, 0, 100);

    const tamAccounts = universe;
    const samAccounts = universe * (eligiblePct / 100);
    const reachableAccounts = samAccounts * (reachablePct / 100);
    const somAccounts = reachableAccounts * (targetSharePct / 100);

    const tam = tamAccounts * annualArpu;
    const sam = samAccounts * annualArpu;
    const som = somAccounts * annualArpu;

    const sensitivity = [0.5, 1.0, 2.0].map((mult) => {
      const share = clamp(targetSharePct * mult, 0, 100);
      const accts = reachableAccounts * (share / 100);
      return {
        label: mult === 0.5 ? "Conservative (0.5x)" : mult === 1.0 ? "Base Plan (1x)" : "Upside (2x)",
        sharePct: share,
        accounts: Math.round(accts),
        annualRev: Math.round(accts * annualArpu),
        monthlyRev: Math.round((accts * annualArpu) / 12)
      };
    });

    return {
      tamAccounts: Math.round(tamAccounts),
      samAccounts: Math.round(samAccounts),
      reachableAccounts: Math.round(reachableAccounts),
      somAccounts: Math.round(somAccounts),
      tam: Math.round(tam),
      sam: Math.round(sam),
      som: Math.round(som),
      somMonthly: Math.round(som / 12),
      sensitivity
    };
  }

  /* 3. UVP & Hormozi Value Equation Generator */
  function generateUVP(inputs) {
    const audience = (inputs.audience || "solo founders and micro-agencies").trim();
    const pain = (inputs.pain || "wasting months guessing what to build with no paying clients").trim();
    const outcome = (inputs.outcome || "launch a validated, revenue-ready digital offer").trim();
    const timeframe = (inputs.timeframe || "14 days").trim();
    const proof = (inputs.proof || "verified calculators, 6 specialist AI advisors, and strict QA gates").trim();
    const riskReversal = (inputs.riskReversal || "free standalone diagnostic tools + clear fixed-scope acceptance criteria").trim();

    const dream = clamp(inputs.dream, 1, 10);
    const likelihood = clamp(inputs.likelihood, 1, 10);
    const delay = clamp(inputs.delay, 1, 10);     // 1 = instant, 10 = very slow
    const effort = clamp(inputs.effort, 1, 10);   // 1 = effortless, 10 = huge sacrifice

    const valueScore = Number(((dream * likelihood) / Math.max(1, delay * effort) * 10).toFixed(1));
    const headline = `${capitalize(outcome)} in ${timeframe} — without ${pain}.`;
    const subheadline = `Built for ${audience}. Powered by ${proof}, backed by ${riskReversal}.`;
    const statement = `For ${audience} who struggle with ${pain}, we deliver ${outcome} within ${timeframe} using ${proof} — unlike generic courses or prompt lists, every step is quantified and risk-reversed with ${riskReversal}.`;
    const pitch = `"We help ${audience} ${outcome} in ${timeframe} instead of ${pain}. You get ${proof}, starting free."`;

    let weakest = "Increase Dream Outcome specificity with concrete measurable deliverables.";
    const ratioMap = [
      { key: "dream", score: dream, tip: "Sharpen the Dream Outcome — frame the exact financial or time win in the buyer's words." },
      { key: "likelihood", score: likelihood, tip: "Boost Perceived Likelihood — add proof, transparent math, live demo tools, and a clear risk reversal." },
      { key: "delay", score: 11 - delay, tip: "Compress Time Delay — ship a working quick-win audit or prototype in 24–72 hours." },
      { key: "effort", score: 11 - effort, tip: "Reduce Effort & Sacrifice — remove setup steps using pre-built templates and done-with-you handoffs." }
    ].sort((a, b) => a.score - b.score);
    weakest = ratioMap[0].tip;

    return { valueScore, headline, subheadline, statement, pitch, weakest };
  }

  function capitalize(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /* 4. Zero-Investment Marketing Budget & Reinvestment Ladder */
  function calcMarketingBudget(inputs) {
    const hoursPerWeek = clamp(inputs.hoursPerWeek, 2, 60);
    const currentMrr = Math.max(0, safeNum(inputs.currentMrr, 0));
    const mode = inputs.mode === "reinvest" ? "reinvest" : "zero";

    // Fixed organic time allocation summing to 100%
    const timeChannels = [
      { id: "outreach", name: "Ethical Direct Outreach (B2B Value Teardowns)", pct: 35, estConv: "2–5% reply → call", cashCost: 0, note: "Highest probability of first sprint revenue in Days 1–30." },
      { id: "video", name: "Short-Form Video (Reels / Shorts / TikTok)", pct: 25, estConv: "Compounding reach", cashCost: 0, note: "3–5 faceless tool demos/week using free screen recording." },
      { id: "seo_tools", name: "SEO & Interactive Calculator Magnets", pct: 15, estConv: "High-intent inbound", cashCost: 0, note: "Free calculators rank & get shared far more than blog posts." },
      { id: "communities", name: "Communities (Reddit / LinkedIn / Discords)", pct: 15, estConv: "Trust & warm leads", cashCost: 0, note: "Answer real questions with numbers — never drop spam links." },
      { id: "referrals", name: "Partner & Customer Referral Loop (25% rev share)", pct: 10, estConv: "$0 upfront CPA", cashCost: 0, note: "Paid only AFTER a client pays you — zero upfront cash risk." }
    ].map((c) => ({
      ...c,
      hoursWeek: Number(((hoursPerWeek * c.pct) / 100).toFixed(1)),
      hoursMonth: Number((((hoursPerWeek * 4.33) * c.pct) / 100).toFixed(1))
    }));

    const reinvestPct = mode === "reinvest" ? clamp(inputs.reinvestPct, 0, 50) : 0;
    const cashBudget = Math.round(currentMrr * (reinvestPct / 100));

    let tierName = "Stage 0 · Pure $0 Bootstrap";
    let unlocks = ["Free Cloudflare/Vercel/Firebase hosting", "Free Google Sheets + Apps Script lead CRM", "Manual DMs & personalized outreach", "Subdomain launch (*.pages.dev / *.web.app)"];
    let cashAllocation = [];

    if (cashBudget >= 1500) {
      tierName = "Stage 3 · Profitable Growth Engine";
      unlocks = ["Custom .com + business email", "Live metered LLM API + Polar Pro (3.8%+$0.40)", "Performance UGC creators ($3–$4 CPM)", "Targeted retargeting ads on proven offers"];
      cashAllocation = [
        { name: "Performance UGC Creators", pct: 40 },
        { name: "Retargeting / Proven Paid Ads", pct: 25 },
        { name: "Infra, LLM Credits & Polar Pro", pct: 20 },
        { name: "Domain, Email & Automation SaaS", pct: 15 }
      ];
    } else if (cashBudget >= 250) {
      tierName = "Stage 2 · Early Revenue Reinvestment";
      unlocks = ["Custom .com domain (~$10/yr)", "Professional email workspace", "ManyChat / automation upgrade", "Small UGC test batch"];
      cashAllocation = [
        { name: "Small UGC Test / Creator Rev-Share", pct: 45 },
        { name: "Live LLM API Credits", pct: 25 },
        { name: "Domain & Outreach Email Hygiene", pct: 15 },
        { name: "Analytics & Testing Tools", pct: 15 }
      ];
    } else if (cashBudget > 0) {
      tierName = "Stage 1 · First-Sale Essentials";
      unlocks = ["Custom .com domain (~$10/yr)", "Low-cost email or LLM top-up", "Keep 80%+ cash profit"];
      cashAllocation = [
        { name: "Custom .com Domain Reserve", pct: 40 },
        { name: "API / Tool Credits", pct: 35 },
        { name: "Cash Buffer", pct: 25 }
      ];
    }

    cashAllocation = cashAllocation.map((a) => ({
      ...a,
      usd: Math.round((cashBudget * a.pct) / 100)
    }));

    return { hoursPerWeek, cashBudget, tierName, unlocks, timeChannels, cashAllocation };
  }

  /* 5. Financial Planning & 36-Month Unit Economics Engine */
  function calcGatewayFee(amount, gateway) {
    if (!gateway || amount <= 0) return 0;
    const baseFee = amount * (gateway.pctFee / 100) + (gateway.fixedFee || 0);
    const gstMultiplier = 1 + (gateway.gstOnFeePct || 0) / 100;
    return baseFee * gstMultiplier;
  }

  function calcFinancialModel(inputs, gateway) {
    const monthlyVisitors = Math.max(0, safeNum(inputs.monthlyVisitors, 1000));
    const visitorGrowthPct = clamp(inputs.visitorGrowthPct, 0, 40);
    const leadRatePct = clamp(inputs.leadRatePct, 0, 50);
    const subConvPct = clamp(inputs.subConvPct, 0, 50);         // % of leads becoming subscribers
    const sprintConvPct = clamp(inputs.sprintConvPct, 0, 30);   // % of leads buying a sprint
    const subPrice = Math.max(0, safeNum(inputs.subPrice, 29));
    const sprintPrice = Math.max(0, safeNum(inputs.sprintPrice, 799));
    const pppFactor = clamp(inputs.pppFactor, 0.15, 1.5);
    const monthlyChurnPct = clamp(inputs.monthlyChurnPct, 0.1, 30);
    const fixedMonthlyCost = Math.max(0, safeNum(inputs.fixedMonthlyCost, 0));
    const variableDeliveryPct = clamp(inputs.variableDeliveryPct, 0, 70);
    const scenario = inputs.scenario || "base"; // conservative | base | upside

    const scenarioMult = scenario === "conservative" ? 0.55 : scenario === "upside" ? 1.5 : 1.0;
    const effSubPrice = subPrice * pppFactor;
    const effSprintPrice = sprintPrice * pppFactor;

    const gw = gateway || { pctFee: 5.0, gstOnFeePct: 0, fixedFee: 0.50, monthlyFee: 0 };
    const subFeePerTx = calcGatewayFee(effSubPrice, gw);
    const sprintFeePerTx = calcGatewayFee(effSprintPrice, gw);

    const effSubFeePct = effSubPrice > 0 ? (subFeePerTx / effSubPrice) * 100 : 0;
    const effSprintFeePct = effSprintPrice > 0 ? (sprintFeePerTx / effSprintPrice) * 100 : 0;

    let activeSubs = 0;
    let cumulativeProfit = 0;
    let breakEvenMonth = null;
    const months = [];

    for (let m = 1; m <= 36; m++) {
      // Cap visitor growth realistically to avoid runaway exponential fantasy
      const growthFactor = Math.min(25, Math.pow(1 + (visitorGrowthPct * scenarioMult) / 100, m - 1));
      const visitors = Math.round(monthlyVisitors * growthFactor);
      const leads = visitors * (leadRatePct / 100);
      const newSubs = leads * ((subConvPct * scenarioMult) / 100);
      const sprints = leads * ((sprintConvPct * scenarioMult) / 100);

      activeSubs = Math.max(0, activeSubs * (1 - monthlyChurnPct / 100) + newSubs);

      const subRev = activeSubs * effSubPrice;
      const sprintRev = sprints * effSprintPrice;
      const grossRev = subRev + sprintRev;

      const txFees = activeSubs * subFeePerTx + sprints * sprintFeePerTx;
      const varDelivery = grossRev * (variableDeliveryPct / 100);
      const totalCosts = fixedMonthlyCost + (gw.monthlyFee || 0) + txFees + varDelivery;
      const netProfit = grossRev - totalCosts;
      cumulativeProfit += netProfit;

      if (breakEvenMonth === null && netProfit >= 0 && grossRev > 0) {
        breakEvenMonth = m;
      }

      months.push({
        month: m,
        visitors,
        leads: Math.round(leads),
        activeSubs: Math.round(activeSubs),
        sprints: Number(sprints.toFixed(1)),
        subRev: Math.round(subRev),
        sprintRev: Math.round(sprintRev),
        grossRev: Math.round(grossRev),
        txFees: Math.round(txFees),
        totalCosts: Math.round(totalCosts),
        netProfit: Math.round(netProfit),
        cumulativeProfit: Math.round(cumulativeProfit)
      });
    }

    const grossMarginPct = clamp(100 - effSubFeePct - variableDeliveryPct, 0, 100);
    const ltvSub = monthlyChurnPct > 0 ? (effSubPrice * (grossMarginPct / 100)) / (monthlyChurnPct / 100) : 0;
    const annualChurnPct = (1 - Math.pow(1 - monthlyChurnPct / 100, 12)) * 100;
    const m12 = months[11];
    const m36 = months[35];
    const yr1Rev = months.slice(0, 12).reduce((s, r) => s + r.grossRev, 0);
    const yr1Profit = months.slice(0, 12).reduce((s, r) => s + r.netProfit, 0);
    const yr2Rev = months.slice(12, 24).reduce((s, r) => s + r.grossRev, 0);
    const yr2Profit = months.slice(12, 24).reduce((s, r) => s + r.netProfit, 0);
    const yr3Rev = months.slice(24, 36).reduce((s, r) => s + r.grossRev, 0);
    const yr3Profit = months.slice(24, 36).reduce((s, r) => s + r.netProfit, 0);

    // Zero-cash implied CAC uses time cost benchmark only if fixed cost = 0
    const breakEvenSprints = effSprintPrice > 0
      ? Math.ceil(Math.max(0, fixedMonthlyCost + (gw.monthlyFee || 0)) / Math.max(1, effSprintPrice - sprintFeePerTx - effSprintPrice * (variableDeliveryPct / 100)))
      : 0;

    return {
      effSubPrice: Number(effSubPrice.toFixed(2)),
      effSprintPrice: Number(effSprintPrice.toFixed(2)),
      effSubFeePct: Number(effSubFeePct.toFixed(2)),
      effSprintFeePct: Number(effSprintFeePct.toFixed(2)),
      grossMarginPct: Number(grossMarginPct.toFixed(1)),
      ltvSub: Math.round(ltvSub),
      annualChurnPct: Number(annualChurnPct.toFixed(1)),
      breakEvenMonth: fixedMonthlyCost === 0 ? 1 : breakEvenMonth,
      breakEvenSprints,
      m12,
      m36,
      years: [
        { year: "Year 1", revenue: Math.round(yr1Rev), profit: Math.round(yr1Profit) },
        { year: "Year 2", revenue: Math.round(yr2Rev), profit: Math.round(yr2Profit) },
        { year: "Year 3", revenue: Math.round(yr3Rev), profit: Math.round(yr3Profit) }
      ],
      months
    };
  }

  /* 6. AI Employee Consultation Desk Engine (6 Specialists) */
  function consultAgent(agentId, rawBrief, ctx) {
    const brief = (rawBrief || "").trim() || "Launch a zero-investment global digital service & calculator studio";
    const lower = brief.toLowerCase();
    const isIndia = /india|inr|upi|razorpay|bengaluru|mumbai|delhi/.test(lower);
    const isSaas = /saas|app|software|subscription|mrr/.test(lower);
    const isAuto = /automate|automation|n8n|sheet|email|crm|bot|workflow/.test(lower);
    const isService = /agency|service|sprint|client|freelanc|consult|website/.test(lower);

    const viabilityScore = ctx && ctx.viability ? ctx.viability.score : 74;
    const som = ctx && ctx.tam ? ctx.tam.som : 75000;
    const m12Rev = ctx && ctx.fin && ctx.fin.m12 ? ctx.fin.m12.grossRev : 2400;

    const responses = {
      maya: {
        verdict: viabilityScore >= 76 ? "GO — Execute Focused Beachhead" : viabilityScore >= 56 ? "CONDITIONAL PILOT — Prove 1 Paid Client First" : "HOLD — Reposition Before Building",
        headline: "Strategic Positioning & Trade-Off Decision",
        analysis: `For "${brief}", the biggest trap at $0 investment is competing horizontally against funded platforms. ${isSaas ? "Low-priced consumer SaaS (<$25/mo) suffers ~6.2%/mo churn in 2026 — pair software tools with high-margin implementation sprints." : "Productized outcomes beat open-ended hourly services for speed and pricing power."} Your current viability score is **${viabilityScore}/100**.`,
        actions: [
          "Choose ONE beachhead buyer segment (e.g., B2B micro-agencies or solo consultants in Tier-1 USD markets).",
          "Explicitly deprioritize: paid ads, custom mobile apps, multi-language translations, and custom backend auth until 5 paying clients close.",
          "Pre-sell 1 fixed-scope sprint or audit using live free calculators as your proof.",
          "Set a 30-day decision gate: 100 targeted touches → target 3 discovery calls → 1 paid client."
        ],
        risks: ["Trying to serve 'everyone globally' dilutes messaging and kills reply rates.", "Building features for 60 days without talking to real buyers."],
        kpi: "3 qualified discovery calls & 1 paid pilot inside 30 days",
        prompt: `Act as Chief Business Strategist (agency-business-strategist). Evaluate this zero-investment global business idea: "${brief}". Run Porter's Five Forces, SWOT, identify 3 hidden flawed assumptions, pick 1 narrow beachhead market, list what NOT to do, and give a 30-day Go/No-Go execution plan.`
      },
      arjun: {
        verdict: isIndia ? "Tier-2 High Volume (INR PPP) + Tier-1 Export Mix" : "Tier-1 USD Primary + Global Self-Serve Long Tail",
        headline: "Global Segmentation & Bottom-Up Sizing Brief",
        analysis: `Anchor sizing on real 2026 populations (~1.57B global freelancers, $375.6B SaaS market, 50M+ creators). Your model's current **SOM estimate is $${som.toLocaleString()}/yr**. Never multiply the entire global population by your price — restrict to digitally active English-literate buyers experiencing the exact pain today.`,
        actions: [
          "Lock 4-basis targeting: Age/Role (Demographic), Pain Urgency & Skepticism (Psychographic), Tool-First Evaluation (Behavioral), and Tier-1/Tier-2 PPP region (Geographical).",
          "Validate search & community demand by collecting 15 verbatim complaints from Reddit, LinkedIn, and YouTube comments.",
          "Separate buyers (who pay $499–$1,499 for speed) from browsers (who share free calculators and feed organic SEO).",
          "Benchmark 3 direct competitors' pricing, guarantees, and weakest onboarding step."
        ],
        risks: ["Top-down vanity TAM numbers mask real acquisition difficulty.", "Single-price USD tags suppress conversion by 50–70% in India/LatAm."],
        kpi: "15 verbatim buyer pain quotes & validated 3-tier TAM/SAM/SOM sensitivity table",
        prompt: `Act as Market Research Lead (agency-trend-researcher). Produce a cited 4-basis segmentation (Demographic, Psychographic, Behavioral, Geographical), competitor matrix, and conservative bottom-up TAM/SAM/SOM model for: "${brief}".`
      },
      priya: {
        verdict: "Protect Cash Runway ($0 Fixed Burn) & Hybrid Margins",
        headline: "CFO Unit Economics & Pricing Recommendation",
        analysis: `Current modeled Month-12 gross revenue is **$${m12Rev.toLocaleString()}/mo**. With $0 fixed overhead, every closed client generates near-90%+ contribution margin after payment fees. ${isIndia ? "For India domestic sales, Razorpay charges 2.36% effective (2% + 18% GST on fee)." : "For cross-border global sales, Polar.sh free tier (5% + $0.50, MoR) eliminates multi-country VAT/GST filing headaches until scale."}`,
        actions: [
          "Use PPP pricing: Tier 1 US/EU ($39/mo sub or $1,299–$1,499 sprint), Tier 2 India (₹999/mo or ₹24,999 sprint), Tier 2 SEA/LatAm ($16–$21/mo).",
          "Require 100% upfront payment on low-ticket audits and 50% deposit / 50% on delivery for custom sprints.",
          "Track monthly churn ruthlessly: >5%/mo on subscriptions demands onboarding fixes or annual billing incentives (2 months free).",
          "Hold $0 cash spending on ads/UGC until cumulative net profit exceeds $1,000, then cap reinvestment at 25–30%."
        ],
        risks: ["Underpricing sprints destroys time-value margin and attracts high-maintenance buyers.", "Ignoring foreign VAT/sales tax without a Merchant of Record."],
        kpi: "Gross margin ≥ 88%, LTV:CAC ≥ 3:1, positive net cash from Client #1",
        prompt: `Act as CFO & Pricing Analyst (agency-chief-financial-officer + agency-pricing-analyst). Build a 3-scenario (Conservative/Base/Upside) P&L, ±20% price sensitivity table, payment gateway fee comparison (Stripe, Polar, Razorpay, Lemon Squeezy), and PPP tier structure for: "${brief}".`
      },
      elena: {
        verdict: "Lead With Free Interactive Value (Solve Archetype)",
        headline: "Grand Slam Offer, UVP & Funnel Blueprint",
        analysis: `Most offers fail because they sell *deliverables* ("AI prompts") instead of *outcomes* ("Validated offer + live client system in 14 days"). Your calculators are already a high-converting **Solve-a-Problem lead magnet** — buyers get standalone value before paying a cent.`,
        actions: [
          "Rewrite your hero headline around 1 concrete outcome + timeframe + objection removed (zero vague jargon).",
          "Stack a risk reversal guarantee: 'We revise until every agreed acceptance check passes — zero surprise bills.'",
          "Wire the 3-step funnel BEFORE posting content: Free Calculator → Instant Tailored Result → Chat/Brief Capture → Sprint Proposal.",
          "Add a 2-sided referral incentive (25% partner commission paid only after closed payment)."
        ],
        risks: ["Weak capture behind strong traffic wastes viral attention.", "Too many choices on the checkout page cause decision paralysis."],
        kpi: "≥ 10% calculator-to-lead capture rate; ≥ 15% qualified lead-to-proposal rate",
        prompt: `Act as Offer & Lead Gen Strategist (agency-offer-lead-gen-strategist). Design a Grand Slam Offer using the Value Equation, 1 standalone Solve-a-Problem lead magnet, a 5-email nurture sequence, and a clear Core Four channel rollout plan for: "${brief}".`
      },
      marcus: {
        verdict: isAuto ? "APPROVE AS PILOT — Zero-Cost Resilient Stack" : "APPROVE — Static-First + Apps Script Webhook",
        headline: "Automation Governance & $0 Architecture Spec",
        analysis: `Follow strict governance: automate **repeatable lead intake, scoring, alerts, and documentation**, while keeping **payments/KYC, client approvals, and live social logins human-owned**. Never pay for Zapier/Make before revenue when **Google Sheets + Apps Script** handles webhooks for $0/month.`,
        actions: [
          "Host static front-end on Cloudflare Pages, Vercel, or Firebase Hosting free tier (global HTTPS CDN, $0/mo).",
          "Deploy the included `automations/google-apps-script-lead-webhook.js` behind your chat/brief form to log every lead and send instant email alerts.",
          "Use naming convention `PROD-LFG-[Process]-[Action]-v1.0` with input validation, duplicate protection, error branch, and manual fallback.",
          "Back up all local CRM exports weekly via CSV until you connect a cloud database (Supabase/Firestore free tier)."
        ],
        risks: ["Silent webhook failures losing warm buyer leads — always retain local CRM fallback.", "Exposing API keys in front-end JavaScript (never hardcode secrets client-side)."],
        kpi: "100% lead capture reliability, 0 lost inquiries, < 5 min alert latency",
        prompt: `Act as Automation Governance & Workflow Architect (agency-automation-governance-architect + agency-workflow-architect). Design a branch-complete workflow spec for: "${brief}" covering trigger, validation, idempotency, retries, error branch, manual fallback, and $0 implementation.`
      },
      zara: {
        verdict: "Rule of 100 — Direct Value Outreach First",
        headline: "Zero-Ad Global Client Acquisition Plan",
        analysis: `With $0 ad spend, your fastest path to cash is **personalized value-first outreach** (high reply intent) paired with **compounding short-form build demos**. Posting random Reels without direct B2B outreach delays revenue by months.`,
        actions: [
          "Daily cadence (pick 1 primary channel first): 15–30 ultra-personalized LinkedIn/email teardowns OR 1 short-form calculator demo Reel/Short.",
          "Use the included DM Makeover & 3-sentence Cold Email scripts — lead with a *real observation + free calculator link*, never a pitch wall.",
          "Qualify every reply on our 15-min Discovery Call outline (Need, Budget/ROI, Timeline, Decision-Maker).",
          "Send the generated Proposal + Payment Link inside 2 hours of the call while momentum is hot; follow up gently on Day 2, Day 5, and Day 10."
        ],
        risks: ["Sending copy-paste mass spam gets accounts flagged and destroys brand trust.", "Stopping outreach after 1 week before compounding kicks in."],
        kpi: "100 targeted outreach touches/week → 10+ replies → 3 calls → 1 closed deal",
        prompt: `Act as Global Outbound & Growth Strategist (agency-outbound-strategist + agency-growth-hacker). Build a 30-day $0 client-acquisition sprint for "${brief}" with exact target list filters, personalized cold email/DM cadence, 10 short-form video scripts, and objection handlers.`
      }
    };

    return responses[agentId] || responses.maya;
  }

  /* 7. Real-Time Support Chat Intent Engine */
  function matchSupportChat(rawMessage, kbList) {
    const text = (rawMessage || "").trim();
    const lower = text.toLowerCase();
    if (!text) return { reply: "Type a question — for example: *pricing*, *₹0 budget*, *TAM/SAM/SOM*, *Stripe vs Razorpay*, or *book a call*.", escalate: false };

    if (/\b(book|hire|human|founder|callback|schedule|call me|quote|email me|contact|buy|purchase)\b/.test(lower)) {
      return {
        reply: "I'd be glad to log your inquiry directly for the founder! Fill out the quick **Book / Escalate** form right below — your brief saves immediately into the **Sales & CRM** pipeline (and forwards to your connected webhook in real time if configured).",
        escalate: true
      };
    }

    let best = null;
    let bestScore = 0;
    for (const item of kbList) {
      let score = 0;
      for (const kw of item.keys) {
        if (lower.includes(kw)) score += kw.includes(" ") ? 3 : 2;
      }
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }

    if (best && bestScore > 0) {
      return { reply: best.answer, escalate: false };
    }

    return {
      reply: `Great question about **"${text.slice(0, 80)}"**! I run in zero-cost instant mode covering **pricing/PPP**, **\$0 launch stack**, **segmentation**, **TAM/SAM/SOM**, **payment fees (Stripe/Polar/Razorpay)**, **AI consultations**, and **client acquisition**. Try asking one of those, or tap **Request Human / Book Sprint** below so your question is saved to the CRM.`,
      escalate: true
    };
  }

  const LFG_ENGINES = {
    clamp,
    scoreViability,
    calcTamSamSom,
    generateUVP,
    calcMarketingBudget,
    calcGatewayFee,
    calcFinancialModel,
    consultAgent,
    matchSupportChat
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = LFG_ENGINES;
  } else {
    root.LFG_ENGINES = LFG_ENGINES;
  }
})(typeof window !== "undefined" ? window : globalThis);
