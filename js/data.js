/* LaunchForge Global — Verified 2026 Market Data, Global Segmentation,
 * AI Employee Consultation Personas, Content Library & Chat Knowledge Base.
 * All external figures cite public 2025-2026 research; editable model assumptions are flagged.
 */
(function (root) {
  const LFG_DATA = {
    brand: {
      name: "LaunchForge Global",
      tagline: "Zero-to-First-Client Launch Studio & AI Business Operating System",
      version: "1.0.0",
      verdict: "CONDITIONAL GO — High Probability via Productized B2B + Tools Hybrid"
    },

    marketSources: [
      { metric: "Global Freelancers & Independent Workers", value: "~1.57 Billion", detail: "~46.4% of global workforce (US ~72.9M, India ~15M; 52% Gen Z, 44% Millennials)", source: "World Bank / DemandSage (Oct 2026)" },
      { metric: "Global SaaS Market", value: "$375.57B (2026)", detail: "Up from $315.68B in 2025; strong surge in lean AI-assisted vertical micro-SaaS", source: "Fortune Business Insights (Oct 2026)" },
      { metric: "Global Creator Economy", value: "$221B–$388B (2026)", detail: "50M+ creators worldwide (Goldman Sachs); estimate varies by market scope definition", source: "US Chamber / Goldman Sachs / FBI (2026)" },
      { metric: "SMB / Micro-SaaS Monthly Churn", value: "3.5%–6.2%/mo", detail: "Median B2B SaaS 3.5%/mo; <$25 ARPA runs ~6.2%/mo (~54% annual loss); top quartile <2.5%", source: "ChartMogul / Sotros / Koji (2026)" },
      { metric: "Healthy LTV:CAC Ratio", value: "3:1 to 5:1", detail: "B2B SaaS median 3.2:1; bootstrapped target payback <6 months (<12mo best-in-class)", source: "Zulu Method / GrowthSpree (2026)" }
    ],

    gateways: {
      razorpay_in: {
        id: "razorpay_in",
        label: "Razorpay (India Domestic — UPI/Cards)",
        pctFee: 2.0,
        gstOnFeePct: 18.0,
        fixedFee: 0.0,
        monthlyFee: 0,
        mor: false,
        note: "2.0% + 18% GST on fee = 2.36% effective (₹0 setup/AMC). Optional 90-day 0% promo on first ₹5L GMV for new merchants."
      },
      razorpay_intl: {
        id: "razorpay_intl",
        label: "Razorpay (India Export — Intl Cards)",
        pctFee: 3.0,
        gstOnFeePct: 18.0,
        fixedFee: 0.0,
        monthlyFee: 0,
        mor: false,
        note: "3.0% + 18% GST on fee = 3.54% effective (seller remains responsible for foreign VAT/GST)."
      },
      stripe_us: {
        id: "stripe_us",
        label: "Stripe (US Domestic Cards + Billing)",
        pctFee: 3.6,
        gstOnFeePct: 0.0,
        fixedFee: 0.30,
        monthlyFee: 0,
        mor: false,
        note: "2.9% + $0.30 card + 0.7% Billing pay-as-you-go (+1.5% intl cards, +1% FX). Non-MoR (tax compliance is yours)."
      },
      polar_free: {
        id: "polar_free",
        label: "Polar.sh MoR (Free Tier — Tax Handled)",
        pctFee: 5.0,
        gstOnFeePct: 0.0,
        fixedFee: 0.50,
        monthlyFee: 0,
        mor: true,
        note: "Merchant of Record: handles global VAT/GST automatically. $0/mo fixed; +1.5% on non-US cards. Drops to 3.8%+$0.40 on Pro ($20/mo)."
      },
      lemon_squeezy: {
        id: "lemon_squeezy",
        label: "Lemon Squeezy / SMP MoR (Tax Handled)",
        pctFee: 5.5,
        gstOnFeePct: 0.0,
        fixedFee: 0.50,
        monthlyFee: 0,
        mor: true,
        note: "Legacy 5.0% + $0.50 (+0.5% renewals); migrating to Stripe Managed Payments (~6.4% + $0.30 US). Handles global VAT/GST."
      }
    },

    geoTiers: [
      {
        id: "tier1_na",
        region: "North America (US / Canada)",
        tier: "Tier 1 · High ARPU",
        pppFactor: 1.0,
        currencyHint: "USD",
        suggestedSub: "$39/mo",
        suggestedSprint: "$1,499",
        demographics: "24–44 yrs, solo founders, tech consultants, fractional execs, side-hustling professionals; $75k–$180k household income.",
        psychographics: "Time-starved, ROI-driven, skeptical of hype courses, values speed-to-revenue, proof, and clean execution over DIY grinding.",
        behavioral: "Buys via Stripe/cards, evaluates free interactive tools first, responds to LinkedIn case studies & short-form build breakdowns, prefers async Slack/chat delivery.",
        channels: ["LinkedIn value posts & DMs", "YouTube Shorts / Reels", "SEO interactive calculators", "X / IndieHackers"]
      },
      {
        id: "tier1_eu_uk",
        region: "UK, Western Europe & ANZ",
        tier: "Tier 1 · High ARPU",
        pppFactor: 0.9,
        currencyHint: "EUR / GBP / AUD",
        suggestedSub: "$35/mo",
        suggestedSprint: "$1,299",
        demographics: "26–48 yrs, independent agencies, B2B freelancers, boutique SaaS builders, career switchers; strong digital literacy.",
        psychographics: "Privacy-conscious (GDPR-aware), values rigor, transparent pricing, realistic forecasts, and structured governance over aggressive sales claims.",
        behavioral: "Checks Terms/Privacy/VAT invoice support (MoR preferred), prefers low-friction self-serve trials before upgrading to done-with-you sprints.",
        channels: ["Organic SEO & tools", "LinkedIn thought leadership", "Newsletter partnerships", "Product Hunt / BetaList"]
      },
      {
        id: "tier2_in",
        region: "India (Metros & Tier-1/2 Tech Hubs)",
        tier: "Tier 2 · Volume & High Talent",
        pppFactor: 0.30,
        currencyHint: "INR (₹)",
        suggestedSub: "₹999/mo (~$12)",
        suggestedSprint: "₹24,999 (~$299)",
        demographics: "20–36 yrs, 15M+ freelancers, engineering students, indie devs, D2C founders, small IT/agency owners in Bengaluru, Mumbai, Delhi NCR, Hyderabad, Pune.",
        psychographics: "Ambitious, price-sensitive upfront yet willing to invest when ROI is concrete and fast; aspires to earn USD export income via global clients.",
        behavioral: "Pays instantly via UPI/Razorpay, discovers via Instagram Reels (`Comment AI`) & YouTube, heavily shares useful free calculators on WhatsApp/LinkedIn.",
        channels: ["Instagram Reels + YouTube Shorts", "WhatsApp/Discord builder groups", "LinkedIn India SaaS", "Campus/tech communities"]
      },
      {
        id: "tier2_sea_mena",
        region: "Southeast Asia & MENA (SG, AE, MY, PH, ID)",
        tier: "Tier 2 · Rapid Digital Growth",
        pppFactor: 0.55,
        currencyHint: "USD / SGD / AED",
        suggestedSub: "$21/mo",
        suggestedSprint: "$799",
        demographics: "22–42 yrs, agency operators, e-commerce founders, expat consultants, AI automation builders across Dubai, Singapore, Manila, Jakarta.",
        psychographics: "Fast-moving, pragmatic, growth-hungry, open to AI automation and global cross-border business models.",
        behavioral: "Active on Instagram, TikTok, and LinkedIn; responds strongly to speed demos, done-for-you automation kits, and WhatsApp/live chat follow-up.",
        channels: ["TikTok & Reels demos", "LinkedIn outreach", "Founder communities", "Referral partners"]
      },
      {
        id: "tier2_latam",
        region: "Latin America (BR, MX, CO, AR)",
        tier: "Tier 2 · Emerging USD Earners",
        pppFactor: 0.40,
        currencyHint: "USD (PPP)",
        suggestedSub: "$16/mo",
        suggestedSprint: "$599",
        demographics: "21–38 yrs, remote developers, digital marketers, freelance designers looking to sell global USD services.",
        psychographics: "Resilient, entrepreneurial, community-oriented, strongly motivated by hard-currency income and low-risk remote businesses.",
        behavioral: "Mobile-first browsing, discovers through Spanish/Portuguese/English Reels & TikTok, high conversion on free downloadable kits & PPP discounts.",
        channels: ["TikTok / Reels", "YouTube tutorials", "Remote-work communities", "Affiliate creators (25% rev share)"]
      },
      {
        id: "tier3_global",
        region: "Global Emerging / Rest of World",
        tier: "Tier 3 · Long-Tail Self-Serve",
        pppFactor: 0.25,
        currencyHint: "USD (PPP)",
        suggestedSub: "$9/mo (self-serve)",
        suggestedSprint: "Self-serve kit only",
        demographics: "18–35 yrs, students, aspiring solo builders, side-hustlers across Africa, South Asia, Eastern Europe.",
        psychographics: "Zero-capital constraint, resourceful, seeks clear step-by-step templates without expensive SaaS lock-in.",
        behavioral: "High free-tool traffic, high referral sharing, lower direct card conversion — monetize strictly via low-cost self-serve digital kits & affiliates.",
        channels: ["SEO free calculators", "YouTube Shorts", "Open-source templates", "Two-sided referral links"]
      }
    ],

    tamPresets: [
      { id: "global_founders", label: "Global Solo Founders & Freelancers (Hybrid Launch OS)", universe: 15000000, eligiblePct: 25, reachablePct: 12, annualArpu: 348, targetSharePct: 0.25, notes: "Subset of 1.57B global independents who are English-literate digital builders actively seeking SaaS/service revenue (15M core active market assumption)." },
      { id: "b2b_sprints", label: "Global B2B Micro-Agencies & SMBs (Done-With-You Sprints)", universe: 4000000, eligiblePct: 20, reachablePct: 10, annualArpu: 1499, targetSharePct: 0.15, notes: "Boutique digital agencies, consultants & solo SMBs wanting fast websites, QA automation, and zero-code lead workflows." },
      { id: "india_export", label: "India Digital Freelancers Selling Globally (PPP Tier)", universe: 15000000, eligiblePct: 15, reachablePct: 15, annualArpu: 144, targetSharePct: 0.50, notes: "15M estimated Indian freelancers (DemandSage 2026); targeting the digitally active export-oriented segment at ₹999/mo (~$12/mo)." }
    ],

    agents: [
      {
        id: "maya",
        name: "Maya Chen",
        role: "Chief Strategist & Go/No-Go Advisor",
        skill: "agency-business-strategist",
        accent: "--chart-1",
        tagline: "Kills weak ideas early and designs defensible moats.",
        intro: "Share your idea, audience, and constraints. I score viability, call out hidden assumptions, and give you a blunt Go / Pilot / Stop plan."
      },
      {
        id: "arjun",
        name: "Arjun Mehta",
        role: "Market Research & TAM/SAM/SOM Lead",
        skill: "agency-trend-researcher",
        accent: "--chart-3",
        tagline: "Bottom-up sizing across global segments & buyer demand.",
        intro: "Tell me your target geography and buyer type. I map demographics, psychographics, behavioral triggers, competitors, and realistic capture math."
      },
      {
        id: "priya",
        name: "Priya Nair",
        role: "CFO & Zero-Budget Financial Planner",
        skill: "agency-chief-financial-officer",
        accent: "--chart-2",
        tagline: "Protects margin, models downside risk, enforces $0 burn.",
        intro: "Give me your pricing and revenue goal. I check payment gateway drag, churn risk, LTV:CAC, break-even volume, and PPP global pricing."
      },
      {
        id: "elena",
        name: "Elena Rostova",
        role: "Offer, UVP & Funnel Architect",
        skill: "agency-offer-lead-gen-strategist",
        accent: "--chart-4",
        tagline: "Turns vague tools into irresistible offers & lead magnets.",
        intro: "Tell me what you sell. I apply the Value Equation to sharpen your UVP, guarantee, free calculator magnet, and upsell ladder."
      },
      {
        id: "marcus",
        name: "Marcus Vance",
        role: "Automation & Systems Architect",
        skill: "agency-automation-governance-architect",
        accent: "--chart-3",
        tagline: "Automates lead capture & delivery with zero fragile hacks.",
        intro: "Describe a repetitive task (lead intake, follow-up, onboarding, reporting). I issue an automation verdict plus a $0 resilient workflow spec."
      },
      {
        id: "zara",
        name: "Zara Al-Mansoor",
        role: "Global Sales, Outbound & Growth Lead",
        skill: "agency-outbound-strategist",
        accent: "--chart-1",
        tagline: "Finds real paying clients globally with $0 ad spend.",
        intro: "Tell me your niche and ticket price. I build your ethical cold outreach cadence, short-form Reel hooks, objection handlers, and closing script."
      }
    ],

    videoFormats: [
      { id: 1, name: "Speed-Build Timer", category: "No-Face", time: "25 min", hook: "\"I built a [niche] client-finder website in 37 seconds — watch every step.\"", structure: "0–3s bold timer hook → 3–20s fast screen build → 20–30s live working tool → 30–35s CTA." },
      { id: 2, name: "Brutal Reality Teardown", category: "Face/Voice", time: "20 min", hook: "\"Stop copying '$689 in 37 sec' reels. Here's the real math.\"", structure: "Show flashy claim → reveal real churn/fees/CAC → show working calculator → CTA." },
      { id: 3, name: "Zero-Dollar Stack Challenge", category: "No-Face", time: "20 min", hook: "\"Day 1 building a global online business with ₹0 / $0 spent.\"", structure: "Empty wallet visual → free tools stack → live link → daily follow CTA." },
      { id: 4, name: "Live TAM Calculator Test", category: "No-Face", time: "15 min", hook: "\"Is your startup idea actually worth building? Let's run the math.\"", structure: "Commented idea → plug numbers live → reveal GO/STOP score → ask viewers to comment theirs." },
      { id: 5, name: "Before vs After UVP", category: "No-Face", time: "15 min", hook: "\"This headline gets ignored. This one gets booked calls.\"", structure: "Show weak generic pitch → cross out → rewrite using UVP formula → CTA." },
      { id: 6, name: "Hidden Fee Exposed", category: "No-Face", time: "15 min", hook: "\"Why a $29/mo SaaS only keeps $26 before you even pay taxes.\"", structure: "Show Stripe vs Polar vs Razorpay deduction live → tip for higher-ticket hybrid pricing." },
      { id: 7, name: "3 Mistakes Founders Make", category: "Face/Voice", time: "20 min", hook: "\"3 reasons zero-budget startups make $0 in their first 90 days.\"", structure: "Mistake 1 (no niche) → 2 (no offer) → 3 (no outreach) → link to free diagnostic." },
      { id: 8, name: "One Client Math", category: "No-Face", time: "12 min", hook: "\"You don't need 100,000 followers to make your first $1,000 online.\"", structure: "Show 2 sprint clients × $500 = $1,000 vs 35 subs × $29 → CTA." },
      { id: 9, name: "AI Team Roll Call", category: "No-Face", time: "20 min", hook: "\"How I run Strategy, Finance, Design & QA with 6 specialized AI roles.\"", structure: "Quick clicks through Consultation Desk → show crisp output → CTA." },
      { id: 10, name: "Cold DM Makeover", category: "No-Face", time: "15 min", hook: "\"Delete this spammy DM and send this 3-line message instead.\"", structure: "Show bad pitch → explain why ignored → show value-first calculator DM." },
      { id: 11, name: "Global PPP Pricing Hack", category: "No-Face", time: "15 min", hook: "\"Why charging $39/mo in India and the US kills half your conversions.\"", structure: "Toggle PPP multiplier → show adjusted INR/USD pricing → lift in conversion." },
      { id: 12, name: "Real-Time Churn Shock", category: "No-Face", time: "15 min", hook: "\"6% monthly churn quietly wipes out 52% of your customers every year.\"", structure: "Slide churn from 2% to 6% → watch 36-month profit curve bend → takeaway." }
    ],

    viralHooks: [
      "I checked whether that viral AI business reel actually makes money — here's the honest spreadsheet.",
      "You don't need investors to launch globally. You need these 4 free calculators and 1 sharp offer.",
      "Before writing a single line of code, score your business idea with this 60-second gate.",
      "Why 90% of beginners target 'everyone' — and how 4-part segmentation finds paying buyers.",
      "Watch me turn a messy business idea into a full UVP, TAM/SAM/SOM, and 3-year P&L in 2 minutes.",
      "How a ₹0 / $0 founder in India can sell $1,499 launch sprints to North American clients.",
      "Stripe vs Polar vs Razorpay in 2026: which one leaves you the most cash per sale?",
      "Comment 'CALC' and I'll send the free zero-investment business builder link.",
      "The 1 number beginners ignore that kills micro-SaaS businesses in 6 months (churn math).",
      "Don't hire an agency. Run your idea through 6 specialist AI advisors first — free.",
      "Generic AI prompts won't land clients. A working diagnostic tool will.",
      "How to get your first 3 paying clients with $0 ads using the Rule of 100.",
      "3 free tools that replace a $3,000/month startup tech stack in 2026.",
      "If your LTV:CAC isn't at least 3:1, stop scaling immediately — test yours free.",
      "Most people pick the wrong market tier. Compare North America vs India vs LatAm ARPU.",
      "Built a full client-ready proposal & payment-link invoice in 45 seconds without paying SaaS fees.",
      "Why I stopped chasing 1,000 $9 subscribers and started selling 3 $999 sprints instead.",
      "Every solo founder needs a Go / Pilot / Stop rule before wasting 3 months building.",
      "This free Google Sheets + Apps Script trick automates lead alerts with ₹0 Zapier bills.",
      "Here is the exact 5-line ethical DM that gets business owners to actually reply.",
      "Can you really launch a global agency from your laptop with zero upfront cash? Full audit.",
      "What FirstMRR charges monthly for — organized into an open zero-cost launch toolkit.",
      "How to price your digital service so you're never competing on cheap hourly rates.",
      "The difference between TAM (vanity) and SOM (actual cash you can earn this year).",
      "Stop sending PDF brochures. Send prospects an interactive ROI calculator instead.",
      "36-month profit projection for a 2-client-a-month AI Launch Studio (realistic downside included).",
      "Don't spend $10 on a domain or $500 on ads until 3 strangers leave a qualified lead brief.",
      "Every freelancer should stop selling 'hours' and start selling a fixed-outcome sprint.",
      "How to handle 'I'll think about it' using a risk-free diagnostic preview.",
      "Day 14 building a global AI studio — exact leads, conversations, and lessons learned."
    ],

    scripts: {
      dm_value: {
        title: "Ethical Value-First DM (Zero Spam)",
        channel: "Instagram / LinkedIn DM",
        body: `Hey [First Name] — saw your post about [specific project/goal]. Quick thought, not pitching anything: we built a free zero-signup calculator that scores market viability, TAM/SAM/SOM, and 3-year profit for [their niche]. Happy to send the link if you want to stress-test your numbers before building.`
      },
      cold_email: {
        title: "Global B2B Cold Outreach (3-Sentence)",
        channel: "Email (Individual, Personalized)",
        body: `Subject: Quick idea for [Company]'s [specific page/funnel]\n\nHi [Name] — noticed [specific real observation about their site, pricing, or offer].\n\nI run LaunchForge Global, where we pair specialist AI workflows with hands-on QA to ship conversion-ready sites, software tests, and lead-capture automations in 7 days (fixed fee, zero agency bloat).\n\nWould a 2-minute written teardown + free ROI estimate for [Company] be useful this week?`
      },
      comment_reply: {
        title: "Comment-to-DM Funnel Reply (Safe, Personal)",
        channel: "IG / YouTube / TikTok Comments",
        body: `Sent you the free LaunchForge Global toolkit! It includes the Go/No-Go scorer, TAM/SAM/SOM calculator, 36-month P&L planner, and 6 specialist AI consultation advisors — all ₹0/$0 to run. Let me know what business you're testing and I'll point you to the best starting tool.`
      },
      discovery_call: {
        title: "15-Minute Discovery Call Outline (BANT / Value)",
        channel: "Zoom / Google Meet (Free)",
        body: `1. Context (2 min): "What are you launching or trying to grow in the next 90 days?"\n2. Bottleneck (4 min): "What's slowing you down right now — offer clarity, website/tech build, testing, or lead follow-up?"\n3. Stakes / Value (3 min): "What is one new client worth to you in revenue?"\n4. Decision & Fit (3 min): "If we shipped this outcome in 7–14 days with a clear fixed scope, when would you want to start?"\n5. Next Step (3 min): Walk through the LaunchForge Proposal + Payment Link (no pushy close).`
      },
      objection_price: {
        title: "Objection Handler: 'It's too expensive right now'",
        channel: "Chat / Email / Call",
        body: `"Totally fair — never spend cash you don't have. Two zero-risk options: (1) use our free calculators & AI Consultation Desk to build your own plan at $0, or (2) start with a smaller fixed-scope Quick Audit sprint so we prove ROI before you commit to a full build. Which fits your stage better?"`
      },
      proposal_email: {
        title: "Proposal & Payment Link Follow-Up",
        channel: "Email",
        body: `Subject: Proposal — [Project Name] (Fixed Scope & Timeline)\n\nHi [Name],\n\nAttached/below is your structured LaunchForge Global scope for [Project Name]:\n- Deliverable: [exact outcome]\n- Timeline: [X] days with clear review milestones\n- Investment: [Price] (one-time fixed fee — zero surprise retainers)\n- Guarantee: Full revision loop until every agreed acceptance check passes\n\nTo kick off, complete onboarding via [Your Razorpay / Polar / Stripe Payment Link] and reply with your target launch date.\n\nBest,\n[Your Name] · LaunchForge Global`
      }
    },

    chatKB: [
      { keys: ["price", "pricing", "cost", "how much", "charge", "plan", "inr", "usd", "ppp"], answer: "We use transparent **Purchasing Power Parity (PPP)** global pricing so founders everywhere can afford us:\n• **Free Toolkit:** \$0 forever (all calculators, segmentation lab, AI consultation desk & templates).\n• **Launch OS Self-Serve:** \$39/mo (US/EU) · \$16–\$21/mo (LatAm/SEA/MENA) · ₹999/mo (India).\n• **Productized Done-With-You Sprint:** \$1,499 (North America) · \$1,299 (UK/EU/ANZ) · ₹24,999 (India).\nWant me to create a custom quote or book a consultation?" },
      { keys: ["free", "zero", "investment", "no money", "budget", "₹0", "$0"], answer: "Yes — **\$0 / ₹0 upfront capital** is built into our core stack: Vanilla static hosting (Cloudflare Pages / Vercel / Firebase free tier), Google Sheets + Apps Script lead webhook, organic short-form video + value outreach, and percentage-only payment gateways (Polar, Stripe, Razorpay). Paid upgrades (custom `.com`, live metered LLM API, paid UGC) happen *only after* your first paying clients cover them." },
      { keys: ["automate", "automation", "fully automated", "hands off", "passive"], answer: "Let's be **100% honest**: we automate ~80–90% of the *work* (lead scoring, segmentation, TAM/SAM/SOM math, financial modeling, proposal drafts, chat intake, Apps Script/n8n email alerts, video scripts, QA checks). **What stays human:** legal KYC/bank setup to receive money, posting on your logged-in social accounts, real client discovery conversations, and approving final terms. No honest system is 100% 'press button, free money appears.'" },
      { keys: ["revenue", "profit", "guarantee", "income", "make money", "roi", "earn"], answer: "No legitimate business can guarantee revenue — anyone promising guaranteed '\$689 in 37 sec' is selling hype. Our **Financial Planner** models Conservative / Base / Upside scenarios using real 2026 churn (3.5–6.2%/mo) and payment fees (2.36–5.5%+) so you only launch when your upside beats your effort. Just **2 sprint clients/month** typically creates far more cash flow than chasing hundreds of low-tier \$9 subscriptions." },
      { keys: ["tam", "sam", "som", "market size"], answer: "Jump to **Calculators → TAM / SAM / SOM**:\n• **TAM** = entire target universe × annual revenue per buyer (e.g., 15M global active builders × \$348/yr = \$5.22B).\n• **SAM** = TAM × eligible % (language, digital readiness, pain match).\n• **SOM** = realistic Year 1–3 capture (SAM × reachable % × target share %). We default to conservative bottom-up numbers — never hype percentages." },
      { keys: ["segment", "demographic", "psychographic", "behavioral", "geographic", "target"], answer: "Open **Market Lab** for our full **4-Basis Global Segmentation** engine covering 6 world regions (North America, UK/EU/ANZ, India, SEA/MENA, LatAm, Global Emerging) across **Demographic, Psychographic, Behavioral, and Geographical** axes — plus PPP pricing recommendations and exportable persona cards." },
      { keys: ["uvp", "value proposition", "positioning", "headline", "offer"], answer: "Our UVP Builder in **Market Lab** applies the **Value Equation**: `(Dream Outcome × Perceived Likelihood) ÷ (Time Delay × Effort)`. Enter your audience, painful problem, outcome, and proof to generate a crisp landing headline, positioning statement, and elevator pitch." },
      { keys: ["payment", "gateway", "fee", "fees", "stripe", "razorpay", "polar", "lemon", "tax", "vat", "gst"], answer: "Verified 2026 gateway rates built into our CFO calculator:\n• **Razorpay India Domestic:** 2.0% + 18% GST on fee = **2.36%** (₹0 setup).\n• **Razorpay India Export:** 3.0% + 18% GST on fee = **3.54%**.\n• **Stripe US:** 2.9% + \$0.30 (+0.7% Billing; non-MoR, you handle tax).\n• **Polar.sh (MoR free tier):** 5.0% + \$0.50 (handles global VAT/GST automatically!).\n• **Lemon Squeezy:** 5.0% + \$0.50 legacy (migrating to Stripe Managed Payments ~6.4% + \$0.30)." },
      { keys: ["consult", "agent", "employee", "advisor", "expert", "strategy", "cfo"], answer: "You can consult **6 specialist AI employees** inside the **Consultation Desk** tab: **Maya** (Strategy/Go-No-Go), **Arjun** (Market/TAM), **Priya** (CFO/Finance), **Elena** (UVP/Offer), **Marcus** (Automation/Tech), and **Zara** (Global Sales/Growth). Each generates a tailored diagnostic brief AND a copyable live-AI prompt." },
      { keys: ["client", "find client", "lead", "outreach", "sales", "sell", "crm"], answer: "Check **Sales & CRM** for ethical, high-converting client acquisition: value-first DM templates, 3-sentence cold emails, 15-minute discovery call outlines, objection handlers, and a printable Proposal & Payment-Link Invoice generator. Combine that with free calculator sharing and consistent Reels/Shorts using our **Launch Kit**." },
      { keys: ["webhook", "real time", "human", "support", "contact", "book", "hire", "callback"], answer: "I'm the instant zero-cost **LaunchForge AI Support Assistant** running locally right in your browser. To connect with the founder or log your request into the CRM, type **'book'** or click **'Request Human / Book Sprint'** below — it saves directly to your local CRM (and forwards to your Telegram, Slack, Discord, or Google Sheets Apps Script webhook if you configure one in **Sales & CRM**)." },
      { keys: ["hello", "hi", "hey", "start", "help"], answer: "Welcome to **LaunchForge Global**! Ask me anything about:\n• **Pricing & PPP** rates worldwide\n• **\$0 Launch stack** & automation boundaries\n• **TAM / SAM / SOM** & 4-basis segmentation\n• **Payment fees** (Stripe, Polar, Razorpay, Lemon Squeezy)\n• **Finding your first paying clients** or **booking a consultation**." }
    ],

    faq: [
      { q: "Is this business really possible with zero investment?", a: "Yes for the entire MVP, tools, hosting (free tiers), lead capture (Google Sheets Apps Script), and organic traffic (your time + content + ethical outreach). You only spend money on custom domains, paid UGC creators, or metered LLM hosting *after* early clients pay." },
      { q: "Why is a hybrid SaaS + Done-With-You Sprint model better than copying FirstMRR directly?", a: "In 2026, low-priced (<\$25/mo) consumer SaaS churns at ~6.2%/month (~54% lost per year), and FirstMRR already spends cash on paid UGC creators (\$300+/mo + \$3–\$4 CPM). Adding high-margin productized sprints (\$299 PPP – \$1,499 global) lets just **2 clients/month** generate meaningful cash flow immediately while your free calculators compound SEO & organic traffic." },
      { q: "Is the real-time chat support connected to a live human server?", a: "At \$0 upfront, the chat widget runs an **instant client-side AI knowledge assistant** plus local CRM lead capture. In **Sales & CRM → Webhook Settings**, you can paste your own free **Google Apps Script**, **Telegram Bot**, **Discord**, **Slack**, or **n8n** webhook URL to receive instant real-time notifications on every client inquiry." },
      { q: "Do I own 100% of the code, data, and client payments?", a: "Yes. All code runs cleanly on standard HTML/CSS/JS with zero vendor lock-in, lead records stay in your own browser/Google Sheet, and payment links point straight to *your* Razorpay, Polar, Stripe, or Whop account." },
      { q: "Does LaunchForge Global guarantee earnings?", a: "No. Like every credible business tool, we explicitly reject guaranteed-income claims. Every forecast uses editable assumptions with Conservative, Base, and Upside scenarios so you can make disciplined Go / Pilot / Stop decisions." }
    ]
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = LFG_DATA;
  } else {
    root.LFG_DATA = LFG_DATA;
  }
})(typeof window !== "undefined" ? window : globalThis);
