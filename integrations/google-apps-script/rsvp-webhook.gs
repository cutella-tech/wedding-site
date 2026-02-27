const CONFIG = {
  SPREADSHEET_ID: "1ksckDxfFQvpWU5bj20XPj7m8y4BZy1gu3VqaD8oeFP8",
  RESPONSES_SHEET_NAME: "Guest list",
  HEADER_ROW: 1,
  SHARED_TOKEN: "09a0693165f778df7b9d06890b0c432912b7fe5f6b93e434bcc2027dd631ef2c",
};

const RESPONSE_HEADERS = [
  "Submitted at",
  "Guest",
  "Email",
  "Confirmation of coming",
  "Dietary concerns",
  "Transport needed?",
  "Notes",
  "Additional guest?",
  "Source",
];

function doGet() {
  return jsonResponse_({
    status: "ok",
    service: "rsvp-webhook",
    sheet: CONFIG.RESPONSES_SHEET_NAME,
  });
}

function doPost(e) {
  try {
    const payload = parsePayload_(e);
    const result = appendResponses_(payload);
    return jsonResponse_({
      status: "ok",
      appended: result.appended,
      sheet: CONFIG.RESPONSES_SHEET_NAME,
    });
  } catch (error) {
    return jsonResponse_({
      status: "error",
      message: error && error.message ? error.message : "Unknown webhook error.",
    });
  }
}

function parsePayload_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    throw new Error("Missing request payload.");
  }

  let payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (error) {
    throw new Error("Payload is not valid JSON.");
  }

  if (CONFIG.SHARED_TOKEN && payload.token !== CONFIG.SHARED_TOKEN) {
    throw new Error("Invalid token.");
  }

  const defaultAttending = normalizeAttending_(payload.attending);
  const rawGuests = Array.isArray(payload.guests) ? payload.guests : [];
  if (!rawGuests.length) {
    throw new Error("Payload must contain at least one guest.");
  }

  const guests = rawGuests.map((guest) => {
    const cleanGuest = sanitizeGuest_(guest);
    if (!cleanGuest.firstName || !cleanGuest.lastName) {
      throw new Error("Each guest must include firstName and lastName.");
    }
    cleanGuest.attending = normalizeAttending_(cleanGuest.attending || defaultAttending);
    return cleanGuest;
  });

  return {
    guests: guests,
    submittedAt: toSafeString_(payload.submittedAt) || new Date().toISOString(),
    source: toSafeString_(payload.source),
  };
}

function sanitizeGuest_(guest) {
  return {
    firstName: toSafeString_(guest && guest.firstName),
    lastName: toSafeString_(guest && guest.lastName),
    email: toSafeString_(guest && guest.email),
    dietary: toSafeString_(guest && guest.dietary),
    transportHelp: toSafeString_(guest && guest.transportHelp),
    message: toSafeString_(guest && guest.message),
    attending: toSafeString_(guest && guest.attending),
    isAdditionalGuest: Boolean(guest && guest.isAdditionalGuest),
  };
}

function appendResponses_(payload) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ensureResponseSheet_(ss);
  const colMap = ensureHeadersAndGetColumnMap_(sheet);

  const width = Math.max(sheet.getLastColumn(), RESPONSE_HEADERS.length);
  const rows = payload.guests.map((guest) => {
    const row = Array(width).fill("");
    setByHeader_(row, colMap, "Submitted at", payload.submittedAt);
    setByHeader_(row, colMap, "Guest", guest.firstName + " " + guest.lastName);
    setByHeader_(row, colMap, "Email", guest.email);
    setByHeader_(row, colMap, "Confirmation of coming", guest.attending);
    setByHeader_(row, colMap, "Dietary concerns", guest.dietary);
    setByHeader_(row, colMap, "Transport needed?", guest.transportHelp);
    setByHeader_(row, colMap, "Notes", guest.message);
    setByHeader_(row, colMap, "Additional guest?", guest.isAdditionalGuest ? "yes" : "no");
    setByHeader_(row, colMap, "Source", payload.source);
    return row;
  });

  const startRow = Math.max(CONFIG.HEADER_ROW + 1, sheet.getLastRow() + 1);
  sheet.getRange(startRow, 1, rows.length, width).setValues(rows);

  return {
    appended: rows.length,
  };
}

function ensureResponseSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.RESPONSES_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.RESPONSES_SHEET_NAME);
  }
  return sheet;
}

function ensureHeadersAndGetColumnMap_(sheet) {
  const lastColumn = Math.max(sheet.getLastColumn(), RESPONSE_HEADERS.length);
  const existingHeaders = sheet
    .getRange(CONFIG.HEADER_ROW, 1, 1, lastColumn)
    .getValues()[0]
    .map((value) => toSafeString_(value));

  const colMap = {};

  for (let i = 0; i < RESPONSE_HEADERS.length; i += 1) {
    const header = RESPONSE_HEADERS[i];
    let colIndex = existingHeaders.indexOf(header);

    if (colIndex === -1) {
      colIndex = existingHeaders.length;
      sheet.getRange(CONFIG.HEADER_ROW, colIndex + 1).setValue(header);
      existingHeaders.push(header);
    }

    colMap[header] = colIndex;
  }

  return colMap;
}

function setByHeader_(row, colMap, header, value) {
  if (typeof colMap[header] !== "number") {
    return;
  }
  row[colMap[header]] = value || "";
}

function normalizeAttending_(value) {
  const normalized = toSafeString_(value).toLowerCase();
  if (["yes", "y", "accept", "joyfully accept", "going", "attending"].indexOf(normalized) !== -1) {
    return "yes";
  }
  if (["no", "n", "decline", "regretfully decline", "not attending"].indexOf(normalized) !== -1) {
    return "no";
  }
  throw new Error("Attending must be yes/no.");
}

function toSafeString_(value) {
  return String(value == null ? "" : value).trim();
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
