# Automation Governance Spec: Lead Intake, Scoring & Alerting

**Workflow Name:** `PROD-LFG-LeadIntake-TriageAlert-v1.0`  
**Owner:** Marcus Vance (`agency-automation-governance-architect`)  
**Verdict:** `APPROVE` *(High recurring time savings, zero upfront software cost, full manual fallback)*

## 1. Governance Evaluation
| Dimension | Assessment |
|---|---|
| Time Savings | Saves ~8–12 hrs/month of manual copy-paste, lead logging, and follow-up tracking |
| Data Criticality | Medium-High (lead contact emails & project briefs) — keep minimal PII, no card data |
| External Dependency Risk | Low — standard HTTPS webhook to Google Sheets Apps Script (or Telegram/Slack/n8n) |
| Scalability (1× to 100×) | Free Apps Script handles hundreds of leads/day; upgrade to Supabase/PostgreSQL + n8n only past 500 leads/mo |

## 2. 10-Stage Resilient Workflow Structure
1. **Trigger:** Client submits Support Chat "Book / Escalate" form or Consultation Brief.
2. **Input Validation:** Verify email contains `@`, cap field lengths (`name <= 120`, `need <= 2000`), reject empty payloads.
3. **Data Normalization:** Trim whitespace, lowercase email, attach UTC ISO-8601 timestamp + unique `leadId`.
4. **Business Logic:** Score region PPP tier (`Tier 1 USD` / `Tier 2 India INR` / `Tier 2 Growth`) + route to recommended specialist (`Maya`/`Priya`/`Zara`).
5. **External Action:** `POST` JSON payload to user-configured webhook (`Google Apps Script` / `Slack` / `Discord` / `n8n`).
6. **Result Validation:** Confirm HTTP 2xx or local queue fallback status (`no-cors` mode acknowledged transparently when browser CORS restricts reading response body).
7. **Logging / Audit Trail:** Append row (`Timestamp`, `Lead ID`, `Name`, `Email`, `Region`, `Budget`, `Source`, `Need`, `Status=NEW`) into CRM Sheet + browser `localStorage`.
8. **Error Branch:** On network timeout / non-2xx, keep lead safely stored in `localStorage` CRM marked `syncPending: true` so **zero leads are ever silently dropped**.
9. **Fallback / Manual Recovery:** 1-click **Export CRM CSV** inside LaunchForge Global → Sales & CRM.
10. **Completion / Writeback:** Show honest confirmation message in Support Chat with Lead ID and next step.

## 3. Mandatory Pre-Launch Test Cases
- Happy path: valid lead logs to local CRM & triggers webhook
- Invalid input: missing/bad email blocked with clear error
- Duplicate event: same `leadId` ignored idempotently by Apps Script
- Offline/webhook failure: lead preserved in local CRM with `syncPending` flag
- Manual recovery: CSV export opens cleanly in Google Sheets / Excel
