export const LOW_SCORE = 65;

// One low month can be an exam week. Two in a row needs a conversation.
export function isLowTwice(scores, month) {
  return scores[month] < LOW_SCORE && scores[month - 1] < LOW_SCORE;
}

export function missingEntries(department, month) {
  return Object.entries(department.missing[month] ?? {}).filter(([, count]) => count > 0);
}

export function isReady(department, month) {
  return missingEntries(department, month).length === 0;
}

export function daysBetween(from, to) {
  return Math.round((new Date(to) - new Date(from)) / 86_400_000);
}

export function summarise(departments, month) {
  const members = departments.flatMap(({ members: list }) => list);
  return {
    ready: departments.filter((department) => isReady(department, month)).length,
    low: members.filter(({ scores }) => isLowTwice(scores, month)).length,
    finished: departments.filter(({ decisions }) => decisions[month - 1].finished).length,
    total: departments.length,
  };
}

export function toMessage(departments, month, label) {
  const lines = departments.map(({ name, decisions }) => {
    const { problem, action, output, owner, due } = decisions[month];
    return `${name}: ${problem}\n${action}. Minimum output: ${output}. ${owner}, before ${due}.`;
  });
  return [`${label} decisions (sample data)`, ...lines].join('\n\n');
}
