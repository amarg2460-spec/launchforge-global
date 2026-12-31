/**
 * LaunchForge Global — Zero-Cost Lead Capture & Real-Time Email Alert Webhook
 * Workflow ID: PROD-LFG-LeadIntake-LogAndAlert-v1.0
 *
 * COST: $0/month forever (Google Sheets + Apps Script free quota)
 *
 * SETUP (3 minutes):
 * 1. Create a new Google Sheet named "LaunchForge Global CRM".
 * 2. Open Extensions → Apps Script, paste this entire file, save.
 * 3. Replace OWNER_EMAIL with your own email address.
 * 4. Click Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL and paste it into LaunchForge Global → Sales & CRM → Webhook Settings.
 */

const OWNER_EMAIL = "YOU@EXAMPLE.COM";
const SHEET_NAME = "Leads";

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    // Input Validation
    const email = String(data.email || "").trim().toLowerCase();
    const name = String(data.name || "Unknown").trim().slice(0, 120);
    const source = String(data.source || "web_chat").trim().slice(0, 60);
    const need = String(data.need || "").trim().slice(0, 2000);
    const region = String(data.region || "Global").trim().slice(0, 80);
    const budget = String(data.budget || "Unspecified").trim().slice(0, 80);
    const leadId = String(data.id || Utilities.getUuid());

    if (!email || email.indexOf("@") === -1) {
      return jsonResponse({ ok: false, error: "Invalid email address", code: "VALIDATION_ERROR" }, 400);
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(["Timestamp (UTC)", "Lead ID", "Name", "Email", "Region", "Budget", "Source", "Need / Message", "Status"]);
    }

    // Idempotency / duplicate guard (check last 200 rows by Lead ID)
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const startRow = Math.max(2, lastRow - 200);
      const existingIds = sheet.getRange(startRow, 2, lastRow - startRow + 1, 1).getValues().flat();
      if (existingIds.includes(leadId)) {
        return jsonResponse({ ok: true, duplicate: true, id: leadId });
      }
    }

    const ts = new Date().toISOString();
    sheet.appendRow([ts, leadId, name, email, region, budget, source, need, "NEW"]);

    // Instant email notification to owner
    if (OWNER_EMAIL && OWNER_EMAIL.indexOf("@") !== -1 && OWNER_EMAIL !== "YOU@EXAMPLE.COM") {
      MailApp.sendEmail({
        to: OWNER_EMAIL,
        subject: `[LaunchForge Lead] ${name} (${region}) — ${source}`,
        body:
          `New qualified inquiry logged:\n\n` +
          `Name: ${name}\n` +
          `Email: ${email}\n` +
          `Region: ${region}\n` +
          `Budget/Tier: ${budget}\n` +
          `Source: ${source}\n` +
          `Need:\n${need}\n\n` +
          `Sheet: ${ss.getUrl()}\nLead ID: ${leadId}\nTimestamp: ${ts}`
      });
    }

    return jsonResponse({ ok: true, id: leadId, timestamp: ts });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message || err), code: "INTERNAL_ERROR" }, 500);
  }
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
