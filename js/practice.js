const ACTIVITY = /\b(attend|attending|join|joining|hadir|ikut|menghadiri|mengikuti)\b/i;

// The minimum output has to be something a Team Leader can check, not another activity.
export function reviewOutput(output) {
  const notes = [];
  if (!/\d/.test(output)) notes.push('There is no number yet. How many would be enough?');
  if (ACTIVITY.test(output)) notes.push('Attending is an activity. What should come out of it?');
  return notes;
}
