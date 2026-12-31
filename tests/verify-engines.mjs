import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const DATA = require("../js/data.js");
const ENG = require("../js/engines.js");

// 1. Viability Gate
const go = ENG.scoreViability({ demand: 8, wtp: 8, zeroBudget: 8, moat: 7, speed: 9, margin: 9 });
assert.equal(go.status, "go", "Hybrid model should score GO");
assert.ok(go.score >= 76);

const clone = ENG.scoreViability({ demand: 7, wtp: 4, zeroBudget: 4, moat: 3, speed: 6, margin: 7 });
assert.equal(clone.status, "stop", "Generic $0-ads clone should honestly score HOLD/stop (51/100)");
assert.ok(clone.blockers.length >= 2, "Clone should flag blockers");

const pilot = ENG.scoreViability({ demand: 6, wtp: 6, zeroBudget: 6, moat: 5, speed: 6, margin: 7 });
assert.equal(pilot.status, "pilot");

const stop = ENG.scoreViability({ demand: 2, wtp: 2, zeroBudget: 2, moat: 2, speed: 2, margin: 2 });
assert.equal(stop.status, "stop");

// 2. TAM / SAM / SOM math
const tam = ENG.calcTamSamSom({ universe: 1000000, eligiblePct: 20, reachablePct: 10, annualArpu: 100, targetSharePct: 1 });
assert.equal(tam.tam, 100000000);
assert.equal(tam.sam, 20000000);
assert.equal(tam.som, 20000); // 1,000,000 * 0.2 * 0.1 * 0.01 * 100 = 20,000
assert.equal(tam.somAccounts, 200);
assert.equal(tam.sensitivity.length, 3);
assert.equal(tam.sensitivity[0].annualRev, 10000);
assert.equal(tam.sensitivity[2].annualRev, 40000);

// 3. Gateway fee math (Razorpay India 2% + 18% GST on fee = 2.36%)
const rzFee = ENG.calcGatewayFee(1000, DATA.gateways.razorpay_in);
assert.ok(Math.abs(rzFee - 23.6) < 0.001, `Expected 23.6, got ${rzFee}`);

const rzIntl = ENG.calcGatewayFee(1000, DATA.gateways.razorpay_intl);
assert.ok(Math.abs(rzIntl - 35.4) < 0.001, `Expected 35.4, got ${rzIntl}`);

// 4. Financial Model monotonicity across scenarios
const base = ENG.calcFinancialModel({
  monthlyVisitors: 1500, visitorGrowthPct: 8, leadRatePct: 8,
  subConvPct: 4, sprintConvPct: 1.5, subPrice: 39, sprintPrice: 999,
  pppFactor: 1, monthlyChurnPct: 4, fixedMonthlyCost: 0, variableDeliveryPct: 10, scenario: "base"
}, DATA.gateways.polar_free);

const cons = ENG.calcFinancialModel({
  monthlyVisitors: 1500, visitorGrowthPct: 8, leadRatePct: 8,
  subConvPct: 4, sprintConvPct: 1.5, subPrice: 39, sprintPrice: 999,
  pppFactor: 1, monthlyChurnPct: 4, fixedMonthlyCost: 0, variableDeliveryPct: 10, scenario: "conservative"
}, DATA.gateways.polar_free);

const up = ENG.calcFinancialModel({
  monthlyVisitors: 1500, visitorGrowthPct: 8, leadRatePct: 8,
  subConvPct: 4, sprintConvPct: 1.5, subPrice: 39, sprintPrice: 999,
  pppFactor: 1, monthlyChurnPct: 4, fixedMonthlyCost: 0, variableDeliveryPct: 10, scenario: "upside"
}, DATA.gateways.polar_free);

assert.equal(base.months.length, 36);
assert.ok(cons.m36.grossRev < base.m36.grossRev && base.m36.grossRev < up.m36.grossRev, "Scenarios must be ordered");
assert.equal(base.breakEvenMonth, 1, "$0 fixed cost should break even Month 1");
assert.ok(base.ltvSub > 0 && base.grossMarginPct > 80);

// 5. Marketing Budget sums to 100%
const mkt = ENG.calcMarketingBudget({ mode: "zero", hoursPerWeek: 20, currentMrr: 0 });
assert.equal(mkt.cashBudget, 0);
assert.equal(mkt.timeChannels.reduce((s, c) => s + c.pct, 0), 100);

const mktR = ENG.calcMarketingBudget({ mode: "reinvest", hoursPerWeek: 20, currentMrr: 4000, reinvestPct: 40 });
assert.equal(mktR.cashBudget, 1600);
assert.equal(mktR.cashAllocation.reduce((s, c) => s + c.pct, 0), 100);

// 6. UVP Generator
const uvp = ENG.generateUVP({ dream: 9, likelihood: 8, delay: 2, effort: 2 });
assert.ok(uvp.headline.length > 10 && uvp.valueScore === 180);

// 7. All 6 AI consultants & Chat KB
for (const a of DATA.agents) {
  const r = ENG.consultAgent(a.id, "India freelancer automation SaaS", { viability: go, tam, fin: base });
  assert.ok(r.actions.length >= 3 && r.prompt.length > 20, `Agent ${a.id} failed`);
}
assert.equal(ENG.matchSupportChat("I want to book a call", DATA.chatKB).escalate, true);
assert.ok(ENG.matchSupportChat("stripe vs razorpay fees", DATA.chatKB).reply.includes("2.36%"));
assert.ok(ENG.matchSupportChat("What are Razorpay fees?", DATA.chatKB).reply.includes("2.36%"));
assert.ok(ENG.matchSupportChat("Payment gateway fees", DATA.chatKB).reply.includes("2.36%"));

console.log("ALL ENGINE UNIT TESTS PASSED (Viability, TAM/SAM/SOM, Gateways, 36-Mo P&L, Budget, UVP, 6 Consultants, Chat KB)");
