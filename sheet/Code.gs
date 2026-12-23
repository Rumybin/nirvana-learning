/**
 * Receives one row per member from the learning site and keeps the latest version of it.
 * The next line limits the script to this spreadsheet.
 * @OnlyCurrentDoc
 */
const TAB = 'Progress';
const COLUMNS = [
  'id', 'name', 'department', 'module', 'status', 'started', 'finished', 'questions', 'answered',
  'right_first_try', 'score_percent', 'needed_more_tries', 'cards_known', 'cards', 'action_step',
];

function doPost(event) {
  const row = JSON.parse(event.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    saveRow_(row);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('saved');
}

function saveRow_(row) {
  const tab = getTab_();
  const values = COLUMNS.map((column) => asText_(row[column]));
  const keys = tab.getRange(1, 1, tab.getLastRow(), 4).getValues().map((cells) => `${cells[0]} ${cells[3]}`);
  const position = keys.indexOf(`${row.id} ${row.module}`);
  const line = position === -1 ? tab.getLastRow() + 1 : position + 1;
  tab.getRange(line, 1, 1, COLUMNS.length).setNumberFormat('@').setValues([values]);
}

function getTab_() {
  const file = SpreadsheetApp.getActive();
  const existing = file.getSheetByName(TAB);
  if (existing) return existing;
  const tab = file.insertSheet(TAB);
  tab.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight('bold');
  tab.setFrozenRows(1);
  return tab;
}

// Plain text only, so nobody can plant a formula through the site.
function asText_(value) {
  const text = String(value === undefined ? '' : value).slice(0, 700);
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}
