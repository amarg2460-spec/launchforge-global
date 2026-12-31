/* LaunchForge Global — Interactive App Controller
 * Safe DOM escaping everywhere, localStorage persistence, SVG charts,
 * CSV/Markdown exports, optional live webhook forwarding, accessible tabs & chat.
 */
(function () {
  "use strict";

  const DATA = window.LFG_DATA;
  const ENG = window.LFG_ENGINES;
  if (!DATA || !ENG) return;

  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const fmtUsd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  const fmtCompact = (n) => {
    const v = Number(n) || 0;
    if (v >= 1e9) return "$" + (v / 1e9).toFixed(2) + "B";
    if (v >= 1e6) return "$" + (v / 1e6).toFixed(2) + "M";
    if (v >= 1e3) return "$" + (v / 1e3).toFixed(1) + "K";
    return "$" + Math.round(v);
  };
  const fmtMdLite = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>");

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  function copy(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(label || "Copied!")).catch(() => fallbackCopy(text, label));
    } else fallbackCopy(text, label);
  }
  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast(label || "Copied!");
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* Theme */
  function syncThemeIcons(theme) {
    document.getElementById("icon-sun").toggleAttribute("hidden", theme === "light");
    document.getElementById("icon-moon").toggleAttribute("hidden", theme !== "light");
  }
  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    syncThemeIcons(theme);
    try { localStorage.setItem("lfg_theme", theme); } catch (_) {}
  }
  syncThemeIcons(document.documentElement.getAttribute("data-theme") || "dark");
  document.getElementById("theme-toggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    setTheme(cur === "dark" ? "light" : "dark");
  });

  /* Primary Navigation */
  const views = ["home", "viability", "market", "calculators", "consult", "sales", "launch"];
  const mobileNav = document.getElementById("mobile-nav");
  const mobileBtn = document.getElementById("mobile-menu-btn");

  function buildMobileNav() {
    mobileNav.innerHTML = Array.from(document.querySelectorAll("#primary-tablist .nav-tab"))
      .map((btn) => `<button type="button" class="nav-tab" data-mobile-view="${esc(btn.dataset.view)}">${esc(btn.textContent)}</button>`)
      .join("");
    mobileNav.querySelectorAll("[data-mobile-view]").forEach((b) => {
      b.addEventListener("click", () => { switchView(b.dataset.mobileView); closeMobileNav(); });
    });
  }
  function closeMobileNav() {
    mobileNav.hidden = true;
    mobileBtn.setAttribute("aria-expanded", "false");
  }
  mobileBtn.addEventListener("click", () => {
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    mobileBtn.setAttribute("aria-expanded", String(open));
  });
  window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => {
    if (e.matches) closeMobileNav();
  });

  function switchView(viewId) {
    if (!views.includes(viewId)) viewId = "home";
    views.forEach((v) => {
      document.getElementById("view-" + v).hidden = v !== viewId;
      document.getElementById("tab-" + v).setAttribute("aria-selected", String(v === viewId));
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  document.querySelectorAll("#primary-tablist .nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.goto));
  });

  /* Home Benchmarks */
  document.getElementById("home-benchmarks-tbody").innerHTML = DATA.marketSources.map((s) => `
    <tr>
      <td><strong>${esc(s.metric)}</strong></td>
      <td class="mono" style="color:var(--accent-primary); white-space:nowrap;">${esc(s.value)}</td>
      <td class="secondary">${esc(s.detail)}</td>
      <td class="muted">${esc(s.source)}</td>
    </tr>`).join("");

  /* Shared Live Context for Consultants */
  const appState = { viability: null, tam: null, fin: null, activeAgent: "maya", activeGeo: "tier1_na", mktMode: "zero", scenario: "base" };

  /* 1. Viability Gate */
  const vIds = ["demand", "wtp", "zero", "moat", "speed", "margin"];
  function renderViability() {
    vIds.forEach((k) => {
      document.getElementById("v-" + k + "-val").textContent = document.getElementById("v-" + k).value + "/10";
    });
    const res = ENG.scoreViability({
      demand: document.getElementById("v-demand").value,
      wtp: document.getElementById("v-wtp").value,
      zeroBudget: document.getElementById("v-zero").value,
      moat: document.getElementById("v-moat").value,
      speed: document.getElementById("v-speed").value,
      margin: document.getElementById("v-margin").value
    });
    appState.viability = res;
    const badgeCls = res.status === "go" ? "badge--go" : res.status === "pilot" ? "badge--pilot" : "badge--stop";
    const barColor = res.status === "go" ? "var(--status-go)" : res.status === "pilot" ? "var(--status-pilot)" : "var(--status-stop)";
    document.getElementById("v-result-panel").innerHTML = `
      <div class="row-between">
        <span class="badge ${badgeCls}">${esc(res.verdict)}</span>
        <span class="mono muted" style="font-size:0.78rem;">Weighted Score</span>
      </div>
      <div class="mono" style="font-size:2.8rem; font-weight:700; line-height:1;">${res.score}<span class="muted" style="font-size:1.1rem;">/100</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${res.score}%; background:${barColor};"></div></div>
      <p class="secondary" style="margin:0; font-size:0.92rem;">${esc(res.summary)}</p>
      ${res.blockers.length ? `<div style="border-top:1px solid var(--border-subtle); padding-top:12px;">
        <div class="mono muted" style="font-size:0.72rem; margin-bottom:6px;">RISK FLAGS</div>
        <ul style="margin:0; padding-left:18px; color:var(--status-stop); font-size:0.86rem;">
          ${res.blockers.map((b) => `<li>${esc(b)}</li>`).join("")}
        </ul></div>` : `<div class="kpi-card"><div style="color:var(--status-go); font-weight:600; font-size:0.86rem;">No critical blockers flagged.</div></div>`}
      <div class="chip-row" style="margin-top:auto;">
        <button type="button" class="btn btn--sm btn--primary" id="v-next-calc">Run Financial Model →</button>
        <button type="button" class="btn btn--sm" id="v-ask-maya">Consult Maya (Strategist)</button>
      </div>`;
    document.getElementById("v-next-calc").onclick = () => { switchView("calculators"); selectCalcTab("fin"); };
    document.getElementById("v-ask-maya").onclick = () => { switchView("consult"); selectAgent("maya"); document.getElementById("consult-brief").value = document.getElementById("v-idea").value; runConsult(); };
  }
  vIds.forEach((k) => document.getElementById("v-" + k).addEventListener("input", renderViability));
  function setViabilityPreset(idea, vals, activeId) {
    document.getElementById("v-idea").value = idea;
    vIds.forEach((k, i) => { document.getElementById("v-" + k).value = vals[i]; });
    ["v-preset-hybrid", "v-preset-clone", "v-preset-niche"].forEach((id) => {
      document.getElementById(id).dataset.active = String(id === activeId);
    });
    renderViability();
  }
  document.getElementById("v-preset-hybrid").onclick = () => setViabilityPreset("LaunchForge Global (Productized B2B Sprints + Free Diagnostic Tools)", [8,8,8,7,9,9], "v-preset-hybrid");
  document.getElementById("v-preset-clone").onclick = () => setViabilityPreset("Generic FirstMRR Clone (Consumer AI Tips, $0 Ads)", [7,4,4,3,6,7], "v-preset-clone");
  document.getElementById("v-preset-niche").onclick = () => setViabilityPreset("Vertical AI Lead-Capture & QA Sprint for US/UK SMBs", [9,9,7,8,8,9], "v-preset-niche");

  /* 2. Market Lab */
  document.querySelectorAll("[data-mtab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.mtab;
      document.querySelectorAll("[data-mtab]").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      document.getElementById("mpanel-seg").hidden = t !== "seg";
      document.getElementById("mpanel-uvp").hidden = t !== "uvp";
    });
  });

  function renderGeo() {
    document.getElementById("geo-chips").innerHTML = DATA.geoTiers.map((g) => `
      <button type="button" class="chip" data-geo="${esc(g.id)}" data-active="${g.id === appState.activeGeo}">${esc(g.region)}</button>`).join("");
    document.querySelectorAll("[data-geo]").forEach((b) => {
      b.onclick = () => { appState.activeGeo = b.dataset.geo; renderGeo(); };
    });
    const cur = DATA.geoTiers.find((g) => g.id === appState.activeGeo) || DATA.geoTiers[0];
    document.getElementById("geo-detail").innerHTML = `
      <div class="row-between" style="margin-bottom:14px;">
        <div>
          <span class="badge badge--brass">${esc(cur.tier)} · PPP ${cur.pppFactor}×</span>
          <h3 style="margin:6px 0 0;">${esc(cur.region)}</h3>
        </div>
        <div style="text-align:right;">
          <div class="mono" style="font-size:1.1rem; font-weight:700; color:var(--accent-primary);">${esc(cur.suggestedSub)} · ${esc(cur.suggestedSprint)}</div>
          <div class="muted" style="font-size:0.75rem;">Currency: ${esc(cur.currencyHint)}</div>
        </div>
      </div>
      <div class="grid-2">
        <div class="kpi-card"><div class="mono muted" style="font-size:0.7rem;">DEMOGRAPHICS</div><p style="margin:6px 0 0; font-size:0.88rem;">${esc(cur.demographics)}</p></div>
        <div class="kpi-card"><div class="mono muted" style="font-size:0.7rem;">PSYCHOGRAPHICS</div><p style="margin:6px 0 0; font-size:0.88rem;">${esc(cur.psychographics)}</p></div>
        <div class="kpi-card"><div class="mono muted" style="font-size:0.7rem;">BEHAVIORAL</div><p style="margin:6px 0 0; font-size:0.88rem;">${esc(cur.behavioral)}</p></div>
        <div class="kpi-card"><div class="mono muted" style="font-size:0.7rem;">TOP $0 GEOGRAPHIC CHANNELS</div><ul style="margin:6px 0 0; padding-left:18px; font-size:0.86rem;">${cur.channels.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>
      </div>`;

    document.getElementById("geo-matrix-tbody").innerHTML = DATA.geoTiers.map((g) => `
      <tr>
        <td><strong>${esc(g.region)}</strong></td>
        <td class="muted">${esc(g.tier)}</td>
        <td class="mono">${g.pppFactor.toFixed(2)}×</td>
        <td class="mono">${esc(g.suggestedSub)}</td>
        <td class="mono">${esc(g.suggestedSprint)}</td>
        <td class="secondary">${esc(g.channels.slice(0, 2).join(" · "))}</td>
      </tr>`).join("");
  }

  document.getElementById("export-seg-md").onclick = () => {
    const md = DATA.geoTiers.map((g) => `## ${g.region} (${g.tier}, PPP ${g.pppFactor}x)\n- Suggested: ${g.suggestedSub} | Sprint: ${g.suggestedSprint}\n- Demographics: ${g.demographics}\n- Psychographics: ${g.psychographics}\n- Behavioral: ${g.behavioral}\n- Channels: ${g.channels.join(", ")}`).join("\n\n");
    copy(md, "Copied all 6 global segments!");
  };

  /* UVP Builder */
  const uIds = ["u-aud","u-pain","u-outcome","u-time","u-proof","u-risk","u-dream","u-like","u-delay","u-effort"];
  function renderUVP() {
    ["dream","like","delay","effort"].forEach((k) => {
      document.getElementById("u-" + k + "-val").textContent = document.getElementById("u-" + k).value;
    });
    const res = ENG.generateUVP({
      audience: document.getElementById("u-aud").value,
      pain: document.getElementById("u-pain").value,
      outcome: document.getElementById("u-outcome").value,
      timeframe: document.getElementById("u-time").value,
      proof: document.getElementById("u-proof").value,
      riskReversal: document.getElementById("u-risk").value,
      dream: document.getElementById("u-dream").value,
      likelihood: document.getElementById("u-like").value,
      delay: document.getElementById("u-delay").value,
      effort: document.getElementById("u-effort").value
    });
    document.getElementById("u-output").innerHTML = `
      <div class="row-between">
        <span class="badge badge--brass">Value Equation Score</span>
        <span class="mono" style="font-size:1.4rem; font-weight:700; color:var(--accent-primary);">${res.valueScore}</span>
      </div>
      <div class="kpi-card">
        <div class="mono muted" style="font-size:0.7rem;">LANDING PAGE HEADLINE</div>
        <div style="font-size:1.15rem; font-weight:700; margin-top:6px;">${esc(res.headline)}</div>
        <div class="secondary" style="font-size:0.86rem; margin-top:6px;">${esc(res.subheadline)}</div>
      </div>
      <div class="kpi-card"><div class="mono muted" style="font-size:0.7rem;">FULL UVP STATEMENT</div><p style="margin:6px 0 0; font-size:0.88rem;">${esc(res.statement)}</p></div>
      <div class="kpi-card"><div class="mono muted" style="font-size:0.7rem;">10-SECOND ELEVATOR PITCH</div><p style="margin:6px 0 0; font-size:0.88rem;">${esc(res.pitch)}</p></div>
      <div class="kpi-card"><div class="mono" style="font-size:0.7rem; color:var(--status-pilot);">HIGHEST-LEVERAGE UPGRADE</div><p style="margin:6px 0 0; font-size:0.86rem;">${esc(res.weakest)}</p></div>
      <button type="button" class="btn btn--sm btn--primary" id="u-copy">Copy Complete UVP Kit</button>`;
    document.getElementById("u-copy").onclick = () => copy(`HEADLINE:\n${res.headline}\n\nSUBHEADLINE:\n${res.subheadline}\n\nUVP:\n${res.statement}\n\nPITCH:\n${res.pitch}`, "Copied UVP Kit!");
  }
  uIds.forEach((id) => document.getElementById(id).addEventListener("input", renderUVP));

  /* 3. Calculators */
  function selectCalcTab(t) {
    document.querySelectorAll("[data-ctab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.ctab === t)));
    ["tam","mkt","fin"].forEach((k) => { document.getElementById("cpanel-" + k).hidden = k !== t; });
  }
  document.querySelectorAll("[data-ctab]").forEach((btn) => {
    btn.addEventListener("click", () => selectCalcTab(btn.dataset.ctab));
  });

  /* TAM/SAM/SOM */
  document.getElementById("tam-preset-chips").innerHTML = DATA.tamPresets.map((p, i) => `
    <button type="button" class="chip" data-tampreset="${esc(p.id)}" data-active="${i === 0}">${esc(p.label)}</button>`).join("");
  document.querySelectorAll("[data-tampreset]").forEach((b) => {
    b.onclick = () => {
      const p = DATA.tamPresets.find((x) => x.id === b.dataset.tampreset);
      if (!p) return;
      document.querySelectorAll("[data-tampreset]").forEach((x) => x.dataset.active = String(x === b));
      document.getElementById("t-univ").value = p.universe;
      document.getElementById("t-elig").value = p.eligiblePct;
      document.getElementById("t-reach").value = p.reachablePct;
      document.getElementById("t-arpu").value = p.annualArpu;
      document.getElementById("t-share").value = p.targetSharePct;
      document.getElementById("t-note").textContent = p.notes;
      renderTam();
    };
  });
  document.getElementById("t-note").textContent = DATA.tamPresets[0].notes;

  function renderTam() {
    const elig = Number(document.getElementById("t-elig").value);
    const reach = Number(document.getElementById("t-reach").value);
    const share = Number(document.getElementById("t-share").value);
    document.getElementById("t-elig-val").textContent = elig + "%";
    document.getElementById("t-reach-val").textContent = reach + "%";
    document.getElementById("t-share-val").textContent = share + "%";

    const res = ENG.calcTamSamSom({
      universe: document.getElementById("t-univ").value,
      eligiblePct: elig,
      reachablePct: reach,
      annualArpu: document.getElementById("t-arpu").value,
      targetSharePct: share
    });
    appState.tam = res;
    const maxVal = Math.max(1, res.tam);
    const pctBar = (v) => Math.max(3, Math.round((Math.log10(Math.max(10, v)) / Math.log10(Math.max(10, maxVal))) * 100));

    document.getElementById("t-output").innerHTML = `
      <div class="grid-3">
        <div class="kpi-card"><div class="kpi-lbl">TAM (Total)</div><div class="kpi-num" style="color:var(--chart-3);">${fmtCompact(res.tam)}</div><div class="muted mono" style="font-size:0.72rem;">${res.tamAccounts.toLocaleString()} accts</div></div>
        <div class="kpi-card"><div class="kpi-lbl">SAM (Serviceable)</div><div class="kpi-num" style="color:var(--chart-2);">${fmtCompact(res.sam)}</div><div class="muted mono" style="font-size:0.72rem;">${res.samAccounts.toLocaleString()} accts</div></div>
        <div class="kpi-card"><div class="kpi-lbl">SOM (Obtainable/yr)</div><div class="kpi-num" style="color:var(--chart-1);">${fmtCompact(res.som)}</div><div class="muted mono" style="font-size:0.72rem;">${res.somAccounts.toLocaleString()} accts</div></div>
      </div>
      <div class="stack" style="gap:10px;">
        <div><div class="row-between" style="font-size:0.78rem;"><span>TAM (log scale)</span><span class="mono">${fmtCompact(res.tam)}/yr</span></div><div class="bar-track"><div class="bar-fill" style="width:100%; background:var(--chart-3);"></div></div></div>
        <div><div class="row-between" style="font-size:0.78rem;"><span>SAM (${elig}% eligible)</span><span class="mono">${fmtCompact(res.sam)}/yr</span></div><div class="bar-track"><div class="bar-fill" style="width:${pctBar(res.sam)}%; background:var(--chart-2);"></div></div></div>
        <div><div class="row-between" style="font-size:0.78rem;"><span>SOM (${share}% of reachable)</span><span class="mono">${fmtCompact(res.som)}/yr (${fmtUsd(res.somMonthly)}/mo)</span></div><div class="bar-track"><div class="bar-fill" style="width:${pctBar(res.som)}%; background:var(--chart-1);"></div></div></div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Scenario</th><th class="num">Share</th><th class="num">Clients</th><th class="num">Annual Rev</th><th class="num">Monthly</th></tr></thead>
          <tbody>${res.sensitivity.map((s) => `<tr><td>${esc(s.label)}</td><td class="num mono">${s.sharePct.toFixed(2)}%</td><td class="num mono">${s.accounts.toLocaleString()}</td><td class="num mono">${fmtUsd(s.annualRev)}</td><td class="num mono">${fmtUsd(s.monthlyRev)}</td></tr>`).join("")}</tbody>
        </table>
      </div>`;
  }
  ["t-univ","t-elig","t-reach","t-arpu","t-share"].forEach((id) => document.getElementById(id).addEventListener("input", renderTam));

  /* Marketing Budget */
  function renderMkt() {
    const hrs = Number(document.getElementById("m-hours").value);
    const rpct = Number(document.getElementById("m-rpct").value);
    document.getElementById("m-hours-val").textContent = hrs + " hrs";
    document.getElementById("m-rpct-val").textContent = rpct + "%";
    const res = ENG.calcMarketingBudget({
      mode: appState.mktMode,
      hoursPerWeek: hrs,
      currentMrr: document.getElementById("m-mrr").value,
      reinvestPct: rpct
    });
    document.getElementById("m-output").innerHTML = `
      <div class="row-between">
        <span class="badge badge--go">${esc(res.tierName)}</span>
        <span class="mono" style="font-weight:700; color:var(--accent-primary);">Cash Spend: ${fmtUsd(res.cashBudget)}/mo</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>$0 Organic Channel</th><th class="num">Share</th><th class="num">Hrs/Wk</th><th class="num">Hrs/Mo</th></tr></thead>
          <tbody>${res.timeChannels.map((c) => `<tr><td><strong>${esc(c.name)}</strong><div class="muted" style="font-size:0.76rem;">${esc(c.note)}</div></td><td class="num mono">${c.pct}%</td><td class="num mono">${c.hoursWeek}</td><td class="num mono">${c.hoursMonth}</td></tr>`).join("")}</tbody>
        </table>
      </div>
      ${res.cashAllocation.length ? `<div style="border-top:1px solid var(--border-subtle); padding-top:12px;">
        <div class="mono muted" style="font-size:0.72rem; margin-bottom:8px;">REVENUE REINVESTMENT ALLOCATION</div>
        ${res.cashAllocation.map((a) => `<div style="margin-bottom:6px;"><div class="row-between" style="font-size:0.8rem;"><span>${esc(a.name)}</span><span class="mono">${fmtUsd(a.usd)}/mo (${a.pct}%)</span></div><div class="bar-track"><div class="bar-fill" style="width:${a.pct}%; background:var(--chart-1);"></div></div></div>`).join("")}
      </div>` : ""}
      <div class="kpi-card"><div class="mono muted" style="font-size:0.7rem;">UNLOCKS AT THIS STAGE</div><ul style="margin:6px 0 0; padding-left:18px; font-size:0.84rem;">${res.unlocks.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></div>`;
  }
  document.getElementById("m-mode-zero").onclick = () => {
    appState.mktMode = "zero";
    document.getElementById("m-mode-zero").dataset.active = "true";
    document.getElementById("m-mode-reinvest").dataset.active = "false";
    document.getElementById("m-reinvest-fields").hidden = true;
    renderMkt();
  };
  document.getElementById("m-mode-reinvest").onclick = () => {
    appState.mktMode = "reinvest";
    document.getElementById("m-mode-reinvest").dataset.active = "true";
    document.getElementById("m-mode-zero").dataset.active = "false";
    document.getElementById("m-reinvest-fields").hidden = false;
    renderMkt();
  };
  ["m-hours","m-mrr","m-rpct"].forEach((id) => document.getElementById(id).addEventListener("input", renderMkt));

  /* Financial Planner */
  document.getElementById("f-region").innerHTML = DATA.geoTiers.map((g) => `<option value="${g.pppFactor}">${esc(g.region)} (${g.pppFactor}× PPP)</option>`).join("");
  document.getElementById("f-gateway").innerHTML = Object.values(DATA.gateways).map((gw) => `<option value="${esc(gw.id)}">${esc(gw.label)}</option>`).join("");
  document.getElementById("f-gateway").value = "polar_free";

  document.querySelectorAll("[data-scenario]").forEach((b) => {
    b.onclick = () => {
      appState.scenario = b.dataset.scenario;
      document.querySelectorAll("[data-scenario]").forEach((x) => x.dataset.active = String(x === b));
      renderFin();
    };
  });

  function renderFinChart(months) {
    const W = 720, H = 220, padL = 56, padR = 16, padT = 18, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxY = Math.max(100, ...months.map((m) => Math.max(m.grossRev, m.netProfit)));
    const minY = Math.min(0, ...months.map((m) => m.netProfit));
    const rangeY = Math.max(1, maxY - minY);
    const xPos = (i) => padL + (i / (months.length - 1)) * plotW;
    const yPos = (v) => padT + ((maxY - v) / rangeY) * plotH;

    const revPath = months.map((m, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yPos(m.grossRev).toFixed(1)}`).join(" ");
    const profPath = months.map((m, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yPos(m.netProfit).toFixed(1)}`).join(" ");

    const yTicks = [0, 0.5, 1].map((t) => {
      const val = minY + t * rangeY;
      const y = yPos(val);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border-subtle)" stroke-dasharray="3 3"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-muted)" font-family="var(--font-mono)">${fmtCompact(val)}</text>`;
    }).join("");
    const xTicks = [0, 11, 23, 35].map((i) => `<text x="${xPos(i)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--text-muted)" font-family="var(--font-mono)">M${i + 1}</text>`).join("");

    document.getElementById("f-chart-wrap").innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="36-month gross revenue and net profit chart">
        ${yTicks}${xTicks}
        <path d="${revPath}" fill="none" stroke="var(--chart-1)" stroke-width="2.5"/>
        <path d="${profPath}" fill="none" stroke="var(--chart-2)" stroke-width="2.5" stroke-dasharray="5 3"/>
        <rect x="${padL}" y="2" width="12" height="4" fill="var(--chart-1)"/>
        <text x="${padL + 18}" y="8" font-size="11" fill="var(--text-secondary)">Gross Monthly Revenue</text>
        <rect x="${padL + 170}" y="2" width="12" height="4" fill="var(--chart-2)"/>
        <text x="${padL + 188}" y="8" font-size="11" fill="var(--text-secondary)">Net Monthly Profit</text>
      </svg>`;
  }

  function renderFin() {
    const gw = DATA.gateways[document.getElementById("f-gateway").value] || DATA.gateways.polar_free;
    document.getElementById("f-gw-note").textContent = gw.note;
    const res = ENG.calcFinancialModel({
      monthlyVisitors: document.getElementById("f-vis").value,
      visitorGrowthPct: document.getElementById("f-growth").value,
      leadRatePct: document.getElementById("f-lead").value,
      subConvPct: document.getElementById("f-subconv").value,
      sprintConvPct: document.getElementById("f-sprintconv").value,
      subPrice: document.getElementById("f-subprice").value,
      sprintPrice: document.getElementById("f-sprintprice").value,
      pppFactor: document.getElementById("f-region").value,
      monthlyChurnPct: document.getElementById("f-churn").value,
      fixedMonthlyCost: document.getElementById("f-fixed").value,
      variableDeliveryPct: document.getElementById("f-var").value,
      scenario: appState.scenario
    }, gw);
    appState.fin = res;

    document.getElementById("f-output").innerHTML = `
      <div class="grid-2">
        <div class="kpi-card"><div class="kpi-lbl">Effective Prices (PPP)</div><div class="kpi-num" style="color:var(--accent-primary);">${fmtUsd(res.effSubPrice)}/mo · ${fmtUsd(res.effSprintPrice)}</div><div class="muted mono" style="font-size:0.72rem;">Fee drag: ${res.effSubFeePct}% sub / ${res.effSprintFeePct}% sprint</div></div>
        <div class="kpi-card"><div class="kpi-lbl">Gross Margin &amp; LTV</div><div class="kpi-num" style="color:var(--status-go);">${res.grossMarginPct}% · ${fmtUsd(res.ltvSub)}</div><div class="muted mono" style="font-size:0.72rem;">Annual churn: ${res.annualChurnPct}%</div></div>
        <div class="kpi-card"><div class="kpi-lbl">Month 12 Run-Rate</div><div class="kpi-num">${fmtUsd(res.m12.grossRev)}/mo</div><div class="muted mono" style="font-size:0.72rem;">Net: ${fmtUsd(res.m12.netProfit)} · ${res.m12.activeSubs} subs</div></div>
        <div class="kpi-card"><div class="kpi-lbl">Month 36 Run-Rate</div><div class="kpi-num">${fmtUsd(res.m36.grossRev)}/mo</div><div class="muted mono" style="font-size:0.72rem;">Break-even: ${res.breakEvenMonth ? "Month " + res.breakEvenMonth : "Unprofitable"}</div></div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Period</th><th class="num">Gross Revenue</th><th class="num">Net Profit</th><th class="num">Margin</th></tr></thead>
          <tbody>${res.years.map((y) => `<tr><td><strong>${y.year}</strong></td><td class="num mono">${fmtUsd(y.revenue)}</td><td class="num mono" style="color:${y.profit >= 0 ? "var(--status-go)" : "var(--status-stop)"};">${fmtUsd(y.profit)}</td><td class="num mono">${y.revenue > 0 ? ((y.profit / y.revenue) * 100).toFixed(1) : "0.0"}%</td></tr>`).join("")}</tbody>
        </table>
      </div>
      <p class="muted" style="font-size:0.76rem; margin:0;">*Cash break-even sprint count: <strong>${res.breakEvenSprints} sprint(s)/mo</strong> (at $0 fixed burn, profitable from Client #1). Modeled estimates — not guaranteed revenue.</p>`;

    renderFinChart(res.months);
  }
  ["f-region","f-gateway","f-vis","f-growth","f-lead","f-subconv","f-sprintconv","f-churn","f-subprice","f-sprintprice","f-fixed","f-var"]
    .forEach((id) => document.getElementById(id).addEventListener("input", renderFin));

  document.getElementById("export-fin-csv").onclick = () => {
    if (!appState.fin) return;
    const header = "Month,Visitors,Leads,ActiveSubs,Sprints,SubRev,SprintRev,GrossRev,TxFees,TotalCosts,NetProfit,CumulativeProfit\n";
    const rows = appState.fin.months.map((m) => [m.month,m.visitors,m.leads,m.activeSubs,m.sprints,m.subRev,m.sprintRev,m.grossRev,m.txFees,m.totalCosts,m.netProfit,m.cumulativeProfit].join(",")).join("\n");
    downloadFile("launchforge-36mo-financial-plan.csv", header + rows, "text/csv;charset=utf-8");
    toast("Exported 36-month CSV!");
  };

  /* 4. AI Employee Consultation Desk */
  function selectAgent(id) {
    appState.activeAgent = id;
    document.querySelectorAll("[data-agent]").forEach((el) => {
      el.dataset.active = String(el.dataset.agent === id);
    });
    const a = DATA.agents.find((x) => x.id === id) || DATA.agents[0];
    document.getElementById("consult-active-header").innerHTML = `
      <div style="display:flex; align-items:center; gap:12px;">
        <span class="agent-avatar" style="background:var(${esc(a.accent)});">${esc(a.name.split(" ").map((p) => p[0]).join(""))}</span>
        <div>
          <div style="font-weight:700;">${esc(a.name)} — ${esc(a.role)}</div>
          <div class="mono muted" style="font-size:0.74rem;">Skill: ${esc(a.skill)}</div>
        </div>
      </div>
      <p class="secondary" style="font-size:0.86rem; margin:10px 0 0;">${esc(a.intro)}</p>`;
  }

  document.getElementById("agents-grid").innerHTML = DATA.agents.map((a) => `
    <button type="button" class="agent-card" data-agent="${esc(a.id)}" data-active="${a.id === "maya"}">
      <div style="display:flex; align-items:center; gap:10px;">
        <span class="agent-avatar" style="background:var(${esc(a.accent)});">${esc(a.name.split(" ").map((p) => p[0]).join(""))}</span>
        <div><div style="font-weight:700; font-size:0.95rem;">${esc(a.name)}</div><div class="muted" style="font-size:0.78rem;">${esc(a.role)}</div></div>
      </div>
      <div class="secondary" style="font-size:0.82rem;">${esc(a.tagline)}</div>
    </button>`).join("");
  document.querySelectorAll("[data-agent]").forEach((b) => {
    b.onclick = () => { selectAgent(b.dataset.agent); runConsult(); };
  });
  document.querySelectorAll(".consult-preset").forEach((b) => {
    b.onclick = () => { document.getElementById("consult-brief").value = b.dataset.text; runConsult(); };
  });

  function runConsult() {
    const brief = document.getElementById("consult-brief").value;
    const a = DATA.agents.find((x) => x.id === appState.activeAgent) || DATA.agents[0];
    const r = ENG.consultAgent(a.id, brief, appState);
    document.getElementById("consult-output").innerHTML = `
      <div class="row-between">
        <span class="badge badge--go">${esc(a.name)} Verdict</span>
        <span class="mono muted" style="font-size:0.72rem;">${esc(r.verdict)}</span>
      </div>
      <h3 style="margin:0;">${esc(r.headline)}</h3>
      <p class="secondary" style="margin:0; font-size:0.9rem;">${fmtMdLite(r.analysis)}</p>
      <div>
        <div class="mono muted" style="font-size:0.72rem; margin-bottom:6px;">PRIORITY ACTION PLAN</div>
        <ol style="margin:0; padding-left:18px; font-size:0.86rem; display:flex; flex-direction:column; gap:5px;">
          ${r.actions.map((x) => `<li>${esc(x)}</li>`).join("")}
        </ol>
      </div>
      <div class="kpi-card">
        <div class="mono" style="font-size:0.7rem; color:var(--status-stop);">KEY RISKS TO WATCH</div>
        <ul style="margin:5px 0 0; padding-left:18px; font-size:0.83rem;">${r.risks.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
      <div class="mono muted" style="font-size:0.78rem;"><strong>Success KPI:</strong> ${esc(r.kpi)}</div>
      <button type="button" class="btn btn--sm btn--primary" id="consult-copy-prompt">Copy Full Live-AI Agent Prompt</button>`;
    document.getElementById("consult-copy-prompt").onclick = () => copy(r.prompt, "Copied specialist prompt!");
  }
  document.getElementById("consult-run").onclick = runConsult;

  /* 5. Sales, Proposals, CRM & Webhook */
  document.querySelectorAll("[data-stab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.stab;
      document.querySelectorAll("[data-stab]").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      ["crm","proposal","scripts"].forEach((k) => { document.getElementById("spanel-" + k).hidden = k !== t; });
    });
  });

  const CRM_KEY = "lfg_crm_v1";
  const WH_KEY = "lfg_webhook_url";
  const DEFAULT_LEADS = [
    { id: "LFG-1001", name: "Sample: BrightSmile Dental", email: "demo@example.com", region: "North America (USD)", value: 1299, need: "Website redesign + automated booking intake", source: "outreach", status: "NEW", syncPending: false },
    { id: "LFG-1002", name: "Sample: Orbit Analytics", email: "sample@example.com", region: "India (INR PPP)", value: 299, need: "TAM/SAM/SOM audit + Playwright test suite", source: "calculator", status: "QUALIFIED", syncPending: false }
  ];
  let leads = [];
  try { leads = JSON.parse(localStorage.getItem(CRM_KEY) || "null") || DEFAULT_LEADS.slice(); } catch (_) { leads = DEFAULT_LEADS.slice(); }
  let webhookUrl = "";
  try { webhookUrl = localStorage.getItem(WH_KEY) || ""; } catch (_) {}
  document.getElementById("webhook-url").value = webhookUrl;

  function syncChatModeLabel() {
    document.getElementById("chat-mode-label").textContent = webhookUrl
      ? "Instant AI + Live Webhook Active"
      : "Instant AI Mode · CRM Sync Ready";
  }
  syncChatModeLabel();

  function saveLeads() {
    try { localStorage.setItem(CRM_KEY, JSON.stringify(leads)); } catch (_) {}
  }

  async function forwardWebhook(lead) {
    if (!webhookUrl || !/^https:\/\//i.test(webhookUrl)) return false;
    try {
      await fetch(webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(lead)
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async function addLead(leadObj) {
    const lead = {
      id: "LFG-" + Math.floor(1000 + Math.random() * 9000),
      name: String(leadObj.name || "Unknown").slice(0, 120),
      email: String(leadObj.email || "").trim().toLowerCase().slice(0, 180),
      region: String(leadObj.region || "Global").slice(0, 80),
      value: Number(leadObj.value) || 0,
      need: String(leadObj.need || "").slice(0, 1000),
      source: String(leadObj.source || "manual"),
      status: "NEW",
      ts: new Date().toISOString(),
      syncPending: Boolean(webhookUrl)
    };
    const sent = await forwardWebhook(lead);
    if (sent) lead.syncPending = false;
    leads.unshift(lead);
    saveLeads();
    renderCrm();
    return { lead, webhookAttempted: Boolean(webhookUrl), sent };
  }

  function renderCrm() {
    const totalVal = leads.reduce((s, l) => s + (Number(l.value) || 0), 0);
    const qualified = leads.filter((l) => l.status === "QUALIFIED" || l.status === "WON").length;
    document.getElementById("crm-kpis").innerHTML = `
      <div class="kpi-card"><div class="kpi-lbl">Total Leads</div><div class="kpi-num">${leads.length}</div></div>
      <div class="kpi-card"><div class="kpi-lbl">Pipeline Value</div><div class="kpi-num" style="color:var(--accent-primary);">${fmtUsd(totalVal)}</div><div class="muted mono" style="font-size:0.7rem;">${qualified} qualified/won</div></div>`;

    document.getElementById("crm-tbody").innerHTML = leads.map((l) => {
      const badgeCls = l.status === "WON" ? "badge--go" : l.status === "QUALIFIED" ? "badge--info" : "badge--brass";
      return `<tr>
        <td><strong>${esc(l.name)}</strong><div class="muted mono" style="font-size:0.72rem;">${esc(l.email)} · ${esc(l.id)}</div></td>
        <td class="muted">${esc(l.region)}</td>
        <td class="secondary">${esc(l.need)}${l.syncPending ? ` <span class="badge badge--pilot">Sync pending</span>` : ""}</td>
        <td class="num mono">${fmtUsd(l.value)}</td>
        <td><select class="select crm-status" data-lid="${esc(l.id)}" style="padding:5px 8px; font-size:0.78rem;">
          ${["NEW","CONTACTED","QUALIFIED","WON","LOST"].map((st) => `<option ${st === l.status ? "selected" : ""}>${st}</option>`).join("")}
        </select><span class="sr-only badge ${badgeCls}">${esc(l.status)}</span></td>
        <td><button type="button" class="btn btn--sm crm-del" data-lid="${esc(l.id)}" aria-label="Delete lead">×</button></td>
      </tr>`;
    }).join("") || `<tr><td colspan="6" class="muted" style="text-align:center;">No leads yet.</td></tr>`;

    document.querySelectorAll(".crm-status").forEach((sel) => {
      sel.onchange = () => {
        const l = leads.find((x) => x.id === sel.dataset.lid);
        if (l) { l.status = sel.value; saveLeads(); renderCrm(); }
      };
    });
    document.querySelectorAll(".crm-del").forEach((b) => {
      b.onclick = () => { leads = leads.filter((x) => x.id !== b.dataset.lid); saveLeads(); renderCrm(); };
    });
  }

  document.getElementById("crm-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("crm-name").value.trim();
    const email = document.getElementById("crm-email").value.trim();
    const msg = document.getElementById("crm-msg");
    if (!name || !email.includes("@")) {
      msg.textContent = "Please provide a valid name and email.";
      msg.style.color = "var(--status-stop)";
      return;
    }
    const { lead, webhookAttempted, sent } = await addLead({
      name, email,
      region: document.getElementById("crm-region").value,
      value: document.getElementById("crm-value").value,
      need: document.getElementById("crm-need").value,
      source: "crm_form"
    });
    msg.style.color = "var(--status-go)";
    msg.textContent = webhookAttempted ? (sent ? `Saved ${lead.id} & sent to webhook.` : `Saved ${lead.id} locally (webhook failed).`) : `Saved ${lead.id} to local CRM.`;
    e.target.reset();
    document.getElementById("crm-value").value = "999";
  });

  document.getElementById("save-webhook").onclick = () => {
    const val = document.getElementById("webhook-url").value.trim();
    if (val && !/^https:\/\//i.test(val)) { toast("Webhook must start with https://"); return; }
    webhookUrl = val;
    try { localStorage.setItem(WH_KEY, webhookUrl); } catch (_) {}
    syncChatModeLabel();
    toast(webhookUrl ? "Webhook saved!" : "Webhook cleared");
  };
  document.getElementById("clear-webhook").onclick = () => {
    webhookUrl = "";
    document.getElementById("webhook-url").value = "";
    try { localStorage.removeItem(WH_KEY); } catch (_) {}
    syncChatModeLabel();
    toast("Webhook cleared");
  };
  document.getElementById("crm-reset").onclick = () => { leads = DEFAULT_LEADS.slice(); saveLeads(); renderCrm(); toast("Sample leads restored"); };
  document.getElementById("export-crm-csv").onclick = () => {
    const q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const csv = "ID,Name,Email,Region,ValueUSD,Status,Source,Need\n" +
      leads.map((l) => [l.id,l.name,l.email,l.region,l.value,l.status,l.source,l.need].map(q).join(",")).join("\n");
    downloadFile("launchforge-crm-leads.csv", csv, "text/csv;charset=utf-8");
    toast("CRM exported to CSV!");
  };

  /* Proposal Builder */
  function renderProposal() {
    const client = document.getElementById("p-client").value;
    const project = document.getElementById("p-project").value;
    const price = document.getElementById("p-price").value;
    const days = document.getElementById("p-days").value;
    const lines = document.getElementById("p-scope").value.split("\n").map((s) => s.trim()).filter(Boolean);
    const paylink = document.getElementById("p-paylink").value.trim() || "[Paste Your Razorpay / Polar / Stripe Link]";
    const text = `PROPOSAL — ${project}\nPrepared for: ${client}\nPrepared by: LaunchForge Global\n\nDELIVERABLES\n${lines.map((l) => "• " + l).join("\n")}\n\nTIMELINE: ${days}\nFIXED INVESTMENT: ${price}\nTERMS: 50% deposit to start, 50% on delivery (or 100% upfront for quick audits).\nGUARANTEE: Revision loop until all agreed acceptance criteria pass.\n\nPAYMENT LINK: ${paylink}`;
    document.getElementById("p-preview").innerHTML = `
      <div class="row-between"><span class="badge badge--brass">Proposal Preview</span><span class="mono muted" style="font-size:0.75rem;">${esc(days)}</span></div>
      <h3 style="margin:0;">${esc(project)}</h3>
      <div class="muted" style="font-size:0.86rem;">Prepared for <strong>${esc(client)}</strong></div>
      <ul style="margin:0; padding-left:18px; font-size:0.9rem;">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
      <div class="kpi-card row-between">
        <div><div class="kpi-lbl">Fixed Total</div><div class="kpi-num" style="color:var(--accent-primary);">${esc(price)}</div></div>
        <div class="mono muted" style="font-size:0.76rem; word-break:break-all; max-width:240px;">${esc(paylink)}</div>
      </div>
      <pre class="code-box" hidden id="p-raw-text">${esc(text)}</pre>`;
    document.getElementById("p-copy").onclick = () => copy(text, "Proposal copied!");
  }
  ["p-client","p-project","p-price","p-days","p-scope","p-paylink"].forEach((id) => document.getElementById(id).addEventListener("input", renderProposal));
  document.getElementById("p-print").onclick = () => window.print();

  /* Scripts */
  document.getElementById("spanel-scripts").innerHTML = Object.entries(DATA.scripts).map(([k, s]) => `
    <div class="surface-block stack">
      <div class="row-between">
        <div><h3 style="margin:0; font-size:1rem;">${esc(s.title)}</h3><span class="mono muted" style="font-size:0.74rem;">${esc(s.channel)}</span></div>
        <button type="button" class="btn btn--sm script-copy" data-sk="${esc(k)}">Copy</button>
      </div>
      <pre class="code-box">${esc(s.body)}</pre>
    </div>`).join("");
  document.querySelectorAll(".script-copy").forEach((b) => {
    b.onclick = () => copy(DATA.scripts[b.dataset.sk].body, "Script copied!");
  });

  /* 6. Launch Kit */
  document.getElementById("formats-grid").innerHTML = DATA.videoFormats.map((f) => `
    <div class="kpi-card stack" style="gap:6px;">
      <div class="row-between"><span class="badge badge--info">${esc(f.category)}</span><span class="mono muted" style="font-size:0.72rem;">${esc(f.time)}</span></div>
      <strong>${f.id}. ${esc(f.name)}</strong>
      <div style="font-size:0.82rem; color:var(--accent-primary);">${esc(f.hook)}</div>
      <div class="muted" style="font-size:0.78rem;">${esc(f.structure)}</div>
    </div>`).join("");

  document.getElementById("hooks-grid").innerHTML = DATA.viralHooks.map((h, i) => `
    <button type="button" class="agent-card hook-copy" data-idx="${i}" style="padding:11px 14px; font-size:0.84rem;">
      <span class="mono muted" style="font-size:0.7rem;">HOOK ${String(i + 1).padStart(2, "0")}</span>
      <span>${esc(h)}</span>
    </button>`).join("");
  document.querySelectorAll(".hook-copy").forEach((b) => {
    b.onclick = () => copy(DATA.viralHooks[Number(b.dataset.idx)], "Hook copied!");
  });
  document.getElementById("copy-all-hooks").onclick = () => copy(DATA.viralHooks.map((h, i) => `${i + 1}. ${h}`).join("\n"), "Copied all 30 hooks!");

  document.getElementById("faq-list").innerHTML = DATA.faq.map((f) => `
    <details class="faq-item"><summary>${esc(f.q)}</summary><p>${fmtMdLite(f.a)}</p></details>`).join("");

  /* 7. Real-Time Support Chat Widget */
  const chatDrawer = document.getElementById("chat-drawer");
  const chatFab = document.getElementById("chat-fab");
  const chatBody = document.getElementById("chat-body");
  const chatLeadBox = document.getElementById("chat-lead-box");

  function appendMsg(role, text) {
    const div = document.createElement("div");
    div.className = "msg " + (role === "user" ? "msg--user" : "msg--bot");
    div.innerHTML = role === "user" ? esc(text) : fmtMdLite(text);
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function openChat() {
    chatDrawer.hidden = false;
    chatFab.setAttribute("aria-expanded", "true");
    document.getElementById("chat-input").focus();
  }
  function closeChat() {
    chatDrawer.hidden = true;
    chatFab.setAttribute("aria-expanded", "false");
    chatFab.focus();
  }
  chatFab.onclick = () => (chatDrawer.hidden ? openChat() : closeChat());
  document.getElementById("chat-close").onclick = closeChat;
  document.querySelectorAll("[data-open-chat]").forEach((b) => b.addEventListener("click", openChat));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !chatDrawer.hidden) closeChat(); });

  appendMsg("bot", "Hi! I'm **LaunchForge Support** (zero-cost instant mode). Ask me about **pricing/PPP**, **\$0 launch**, **payment fees**, **TAM/SAM/SOM**, or click **Book / Human** to send a brief straight to your CRM.");

  function handleChatQuery(q) {
    if (!q.trim()) return;
    appendMsg("user", q);
    const res = ENG.matchSupportChat(q, DATA.chatKB);
    setTimeout(() => {
      appendMsg("bot", res.reply);
      if (res.escalate) chatLeadBox.hidden = false;
    }, 120);
  }
  document.getElementById("chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("chat-input");
    const q = inp.value;
    inp.value = "";
    handleChatQuery(q);
  });
  document.querySelectorAll(".chat-quick").forEach((b) => b.addEventListener("click", () => handleChatQuery(b.dataset.q)));
  document.getElementById("chat-escalate-btn").onclick = () => { chatLeadBox.hidden = false; document.getElementById("cl-name").focus(); };
  document.getElementById("cl-cancel").onclick = () => { chatLeadBox.hidden = true; };
  document.getElementById("cl-submit").onclick = async () => {
    const name = document.getElementById("cl-name").value.trim();
    const email = document.getElementById("cl-email").value.trim();
    const need = document.getElementById("cl-need").value.trim();
    if (!name || !email.includes("@")) { appendMsg("bot", "Please enter both your **name** and a valid **email**."); return; }
    const { lead, webhookAttempted, sent } = await addLead({ name, email, need: need || "Requested via Live Chat", source: "live_chat" });
    chatLeadBox.hidden = true;
    document.getElementById("cl-name").value = "";
    document.getElementById("cl-email").value = "";
    document.getElementById("cl-need").value = "";
    appendMsg("bot", `Logged as **${lead.id}** in your **Sales & CRM** pipeline.${webhookAttempted ? (sent ? " Live webhook notification triggered!" : " Webhook unreachable — safely saved locally.") : " Add your free Apps Script webhook in Sales & CRM for instant email alerts."}`);
    toast(`Lead ${lead.id} saved!`);
  };

  /* Init All */
  buildMobileNav();
  renderViability();
  renderGeo();
  renderUVP();
  renderTam();
  renderMkt();
  renderFin();
  selectAgent("maya");
  runConsult();
  renderCrm();
  renderProposal();
})();
