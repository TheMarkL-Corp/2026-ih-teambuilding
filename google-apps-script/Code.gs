/**
 * Google Apps Script Web App for 2026 iH Team Building — Registration
 *
 * Sheet tab: "Registration" (5 columns: A–E)
 *   A: Employee ID
 *   B: English Name
 *   C: Chinese Name
 *   D: Display Name
 *   E: Suit (Spades / Hearts / Diamonds / Clubs; blank = not checked in)
 */

var SHEET_NAME = 'Registration';

var SUIT_TO_LABEL = {
  spades: 'Spades',
  hearts: 'Hearts',
  diamonds: 'Diamonds',
  clubs: 'Clubs',
};

function normalizeSuit_(value) {
  if (value === null || value === undefined) return null;
  var key = String(value).trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(SUIT_TO_LABEL, key)) {
    return key;
  }
  return null;
}

function normalizeEmpId_(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/^'+/, '').trim();
}

function getRegistrationSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error('Sheet "' + SHEET_NAME + '" not found.');
  }
  return sheet;
}

function readEmployees_(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }

  var values = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
  var employees = [];

  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var employeeId = normalizeEmpId_(row[0]);
    var englishName = String(row[1] || '').trim();
    var chineseName = String(row[2] || '').trim();
    var displayName = String(row[3] || '').trim();

    if (!employeeId && !englishName && !displayName) {
      continue;
    }

    var suit = normalizeSuit_(row[4]);

    employees.push({
      employeeId: employeeId,
      englishName: englishName,
      chineseName: chineseName,
      displayName: displayName || (chineseName ? englishName + ' （' + chineseName + '）' : englishName),
      org: '',
      checkedIn: suit !== null,
      suit: suit,
      checkedInAt: null,
    });
  }

  return employees;
}

function findEmployeeRow_(sheet, targetEmployeeId) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;

  var normalizedTarget = normalizeEmpId_(targetEmployeeId);
  var targetNumeric = normalizedTarget.replace(/^0+/, '');
  var idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();

  for (var i = 0; i < idValues.length; i++) {
    var cellId = normalizeEmpId_(idValues[i][0]);
    if (cellId === normalizedTarget) {
      return i + 2;
    }
    if (targetNumeric && cellId.replace(/^0+/, '') === targetNumeric) {
      return i + 2;
    }
  }

  return -1;
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet() {
  try {
    var sheet = getRegistrationSheet_();
    var employees = readEmployees_(sheet);
    return jsonResponse_({
      ok: true,
      employees: employees,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);
    var action = String(payload.action || '').trim();
    var sheet = getRegistrationSheet_();

    if (action === 'checkin') {
      var employeeId = normalizeEmpId_(payload.employeeId);
      var suit = normalizeSuit_(payload.suit);
      if (!employeeId) {
        return jsonResponse_({ ok: false, error: 'Missing employeeId.' });
      }
      if (!suit) {
        return jsonResponse_({
          ok: false,
          error: 'Invalid suit. Must be one of: spades, hearts, diamonds, clubs.',
        });
      }

      var rowIndex = findEmployeeRow_(sheet, employeeId);
      if (rowIndex === -1) {
        return jsonResponse_({ ok: false, error: 'Employee ID not found: ' + employeeId });
      }

      sheet.getRange(rowIndex, 5).setValue(SUIT_TO_LABEL[suit]);
    } else if (action === 'uncheckin') {
      var uncheckId = normalizeEmpId_(payload.employeeId);
      if (!uncheckId) {
        return jsonResponse_({ ok: false, error: 'Missing employeeId.' });
      }
      var uncheckRow = findEmployeeRow_(sheet, uncheckId);
      if (uncheckRow === -1) {
        return jsonResponse_({ ok: false, error: 'Employee ID not found: ' + uncheckId });
      }
      sheet.getRange(uncheckRow, 5).setValue('');
    } else if (action === 'reset_all') {
      var lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        sheet.getRange(2, 5, lastRow - 1, 1).clearContent();
      }
    } else {
      return jsonResponse_({ ok: false, error: 'Unknown action: ' + action });
    }

    SpreadsheetApp.flush();
    var employees = readEmployees_(sheet);
    return jsonResponse_({
      ok: true,
      employees: employees,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    lock.releaseLock();
  }
}
