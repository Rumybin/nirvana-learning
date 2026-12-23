// Spreadsheet apps run cells that start with these characters as formulas.
const FORMULA_START = /^[=+\-@\t\r]/;

function encodeCell(value) {
  let text = String(value ?? '');
  if (FORMULA_START.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(rows) {
  const columns = Object.keys(rows[0]);
  const lines = [columns, ...rows.map((row) => columns.map((column) => row[column]))];
  return lines.map((cells) => cells.map(encodeCell).join(',')).join('\r\n');
}

export function parseCsv(text) {
  const lines = [['']];
  let quoted = false;
  const append = (char) => {
    const line = lines.at(-1);
    line[line.length - 1] += char;
  };

  for (let i = text.startsWith('\ufeff') ? 1 : 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted && char === '"' && text[i + 1] === '"') {
      append('"');
      i += 1;
    } else if (char === '"') quoted = !quoted;
    else if (quoted) append(char);
    else if (char === ',') lines.at(-1).push('');
    else if (char === '\n') lines.push(['']);
    else if (char !== '\r') append(char);
  }

  const [columns = [], ...body] = lines.filter((line) => line.some(Boolean));
  return body.map((line) => Object.fromEntries(columns.map((column, i) => [column, line[i] ?? ''])));
}

export function downloadCsv(filename, rows) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff', toCsv(rows)], { type: 'text/csv' }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
