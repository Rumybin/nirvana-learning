// Members can send their file more than once. The row with the most work in it wins.
export function mergeRows(rows) {
  const latest = new Map();
  const work = (row) => Number(row.answered) + Number(row.cards_known) + (row.action_step ? 1 : 0);
  for (const row of rows) {
    const key = `${row.id} ${row.module}`;
    if (!latest.has(key) || work(row) >= work(latest.get(key))) latest.set(key, row);
  }
  return [...latest.values()].sort(
    (a, b) => a.department.localeCompare(b.department) || a.name.localeCompare(b.name),
  );
}

export function countMissed(rows) {
  const counts = new Map();
  for (const row of rows) {
    for (const id of row.needed_more_tries.split(' ').filter(Boolean)) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return [...counts].map(([id, members]) => ({ id, members })).sort((a, b) => b.members - a.members);
}

export function averageScore(rows) {
  return Math.round(rows.reduce((sum, row) => sum + Number(row.score_percent), 0) / rows.length);
}
