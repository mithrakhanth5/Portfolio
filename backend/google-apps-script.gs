/**
 * Mithran Automations — Google Apps Script for Website Leads (Sheet2)
 * Deploy as a SEPARATE Web App on the SAME Google Spreadsheet.
 * Execute as: Me | Who has access: Anyone
 *
 * Strictly targets "Sheet2" so your Instagram bot's Sheet1 remains untouched.
 */

var SHEET_NAME = 'Sheet2';

var HEADERS = [
  'Lead ID',
  'Created At',
  'Updated At',
  'Source',
  'Department',
  'Stage',
  'Name',
  'Company / Brand',
  'Industry',
  'Preferred Language',
  'Contact (WhatsApp / Email)',
  'Requirement / Bottleneck',
  'Owner Summary (TA)',
  'Form Filled',
  'Telegram Alerted',
  'State JSON'
];

function getTargetSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function doPost(e) {
  try {
    var sheet = getTargetSheet();
    var data = JSON.parse(e.postData.contents || '{}');
    var leadId = String(data.leadId || ('web_' + Date.now()));
    var nowIso = new Date().toISOString();

    var rowValues = [
      leadId,
      data.createdAt || nowIso,
      data.updatedAt || nowIso,
      data.source || 'Website',
      data.department || 'automation_client',
      data.stage || 'NEW',
      data.name || '',
      data.company || '',
      data.industry || '',
      data.language || 'English',
      data.contact || '',
      data.requirement || data.bottleneck || '',
      data.owner_summary_ta || '',
      data.formFilled ? 'YES' : 'NO',
      data.telegramAlerted ? 'YES' : 'NO',
      data.stateJson ? JSON.stringify(data.stateJson) : ''
    ];

    var lastRow = sheet.getLastRow();
    var existingRowIndex = -1;

    if (lastRow > 1) {
      var idColumn = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < idColumn.length; i++) {
        if (String(idColumn[i][0]) === leadId) {
          existingRowIndex = i + 2;
          break;
        }
      }
    }

    if (existingRowIndex !== -1) {
      // Preserve original Created At if updating an existing lead
      var existingCreatedAt = sheet.getRange(existingRowIndex, 2).getValue();
      if (existingCreatedAt) rowValues[1] = existingCreatedAt;
      sheet.getRange(existingRowIndex, 1, 1, HEADERS.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', sheet: SHEET_NAME, leadId: leadId }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  try {
    var sheet = getTargetSheet();
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: 'success', sheet: SHEET_NAME, rows: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    var rows = values.map(function (r) {
      return {
        leadId: r[0],
        createdAt: r[1],
        updatedAt: r[2],
        source: r[3],
        department: r[4],
        stage: r[5],
        name: r[6],
        company: r[7],
        industry: r[8],
        language: r[9],
        contact: r[10],
        requirement: r[11],
        owner_summary_ta: r[12],
        formFilled: r[13] === 'YES',
        telegramAlerted: r[14] === 'YES',
        stateJson: r[15] || ''
      };
    });

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', sheet: SHEET_NAME, rows: rows }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
