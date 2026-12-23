import { SHEET_ENDPOINT } from './config.js';

export const sendsToSheet = Boolean(SHEET_ENDPOINT);

export async function sendRow(row) {
  if (!sendsToSheet) return;
  const response = await fetch(SHEET_ENDPOINT, { method: 'POST', body: JSON.stringify(row) });
  if ((await response.text()) !== 'saved') throw new Error('The sheet did not confirm the row.');
}
