/**
 * Mithran Automations — Google Apps Script Webhook
 * Deploy as Web App (Execute as: Me, Who has access: Anyone)
 * Appends incoming leads from Website AI Agent, Discovery Form, or Instagram Bot.
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    // Ensure header row exists
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp',
        'Source / Channel',
        'Name',
        'Company / Brand',
        'Industry',
        'Preferred Language',
        'Contact (WhatsApp / Email)',
        'Requirement / Bottleneck',
        'Owner Summary (TA)'
      ]);
    }

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.channel || data.source || 'Website',
      data.name || '',
      data.company || '',
      data.industry || '',
      data.language || 'English',
      data.contact || '',
      data.requirement || data.bottleneck || '',
      data.owner_summary_ta || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
