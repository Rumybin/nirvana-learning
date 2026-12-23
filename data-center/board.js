import { LOW_SCORE, daysBetween, isLowTwice, isReady, missingEntries, summarise, toMessage } from './rules.js';

const board = await (await fetch('sample.json')).json();
const template = document.querySelector('#department-template');
const find = (selector) => document.querySelector(selector);
let month = board.months.length - 1;

function element(tag, className, text = '') {
  return Object.assign(document.createElement(tag), { className, textContent: text });
}

function withIcon(node, name) {
  node.insertAdjacentHTML('afterbegin', `<svg class="icon"><use href="#icon-${name}"/></svg>`);
  return node;
}

function showTrend({ kpi }) {
  const top = Math.max(kpi.target, ...kpi.values);
  return board.months.slice(0, month + 1).map((label, index) => {
    const item = element('li', index === month ? 'is-current' : '');
    item.style.setProperty('--share', kpi.values[index] / top);
    item.style.setProperty('--target', kpi.target / top);
    item.append(element('b', '', kpi.values[index]), element('span', 'trend-bar'), element('span', '', label.slice(0, 3)));
    return item;
  });
}

function showTools(department) {
  const missing = Object.fromEntries(missingEntries(department, month));
  return board.tools.map((tool) => {
    const item = element('li', missing[tool] ? 'is-missing' : '', tool);
    item.append(element('span', '', missing[tool] ? `${missing[tool]} of ${department.size} missing` : 'Complete'));
    return withIcon(item, missing[tool] ? 'gap' : 'check');
  });
}

function showLowMembers(department) {
  const low = department.members.filter(({ scores }) => isLowTwice(scores, month));
  if (!low.length) return [element('li', '', 'Nobody has been low for two months.')];
  return low.map(({ code, scores }) => {
    const item = element('li', '', code);
    item.append(element('span', '', scores.slice(0, month + 1).join(', ')));
    return item;
  });
}

function showDepartment(department) {
  const node = template.content.cloneNode(true).querySelector('details');
  const { kpi, decisions } = department;
  const decision = decisions[month];
  const previous = decisions[month - 1];
  const inside = (selector) => node.querySelector(selector);
  const lowCount = department.members.filter(({ scores }) => isLowTwice(scores, month)).length;

  inside('.department-name b').textContent = department.name;
  if (!isReady(department, month)) inside('.flags').append(element('span', '', 'HR Tools incomplete'));
  if (lowCount) inside('.flags').append(element('span', '', `${lowCount} low twice`));

  inside('.kpi b').textContent = `${kpi.values[month]} of ${kpi.target}`;
  inside('.kpi-label').textContent = kpi.label;
  inside('.bar').style.setProperty('--share', Math.min(kpi.values[month] / kpi.target, 1));

  inside('.decision b').textContent = decision.problem;
  inside('.decision-action').textContent = `${decision.action}. Minimum output: ${decision.output}.`;
  inside('.decision-owner').textContent = `${decision.owner}, before ${decision.due}`;

  const last = inside('.last');
  last.classList.toggle('is-open', !previous.finished);
  last.append(element('b', '', previous.finished ? 'Finished' : 'Not finished'), element('span', '', previous.effect));
  withIcon(last, previous.finished ? 'check' : 'gap');

  inside('.trend').append(...showTrend(department));
  inside('.trend + .note').textContent = `${kpi.label}. The line marks the monthly target, ${kpi.target}.`;
  inside('.tools').append(...showTools(department));
  inside('.low').append(...showLowMembers(department));
  inside('.low + .note').textContent = lowCount ? `Scores since January. Low is under ${LOW_SCORE}.` : '';
  return node;
}

function render() {
  const summary = summarise(board.departments, month);
  const days = daysBetween(board.today[month], board.earlyBird[month]);
  const open = new Set(Array.from(document.querySelectorAll('.department[open] .department-name b'), (name) => name.textContent));

  find('[data-figure="ready"]').textContent = `${summary.ready} of ${summary.total}`;
  find('[data-figure="low"]').textContent = summary.low;
  find('[data-figure="finished"]').textContent = `${summary.finished} of ${summary.total}`;
  find('.cycle p').textContent =
    `${days} days until early bird. ${summary.total - summary.ready} departments still have empty entries.`;

  find('.departments').replaceChildren(...board.departments.map(showDepartment));
  document.querySelectorAll('.department').forEach((node) => {
    node.open = open.has(node.querySelector('.department-name b').textContent);
  });
}

// January has no month before it to follow up, so the board starts in February.
board.months.slice(1).forEach((label, index) => {
  const option = element('label', '');
  const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'month', checked: index + 1 === month });
  input.addEventListener('change', () => {
    month = index + 1;
    render();
  });
  option.append(input, element('span', '', label));
  find('.months').append(option);
});

find('[data-action="copy"]').addEventListener('click', async ({ target }) => {
  await navigator.clipboard.writeText(toMessage(board.departments, month, board.months[month]));
  target.textContent = 'Copied';
  setTimeout(() => {
    target.textContent = 'Copy for the group chat';
  }, 1600);
});

render();
