import {
  validate, recursive, optimal, receipt, initial, toggle, undo
} from './model.mjs';

const $ = id => document.getElementById(id);
const svgNS = 'http://www.w3.org/2000/svg';
const fmt = n => n.toFixed(3);
let scenarios;
let scenario;
let state;
let current;
let currentReceipt;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function graphic(tag, attrs) {
  const node = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, String(value));
  }
  return node;
}

function option(value, title) {
  const node = element('option', title);
  node.value = value;
  return node;
}

function announce(text) {
  $('message').textContent = text;
}

function choose(id) {
  scenario = scenarios.find(item => item.id === id);
  state = initial();
  $('title').textContent = scenario.title;
  $('description').textContent = scenario.description;
  $('filter').value = 'all';
  render();
}

function draw(points, indices) {
  const lines = $('lines');
  lines.replaceChildren();
  const coords = xs => xs.map(([x, y]) => x + ',' + (100 - y)).join(' ');
  if ($('original').checked) {
    lines.append(graphic('polyline', {
      points: coords(points), class: 'original-line', fill: 'none'
    }));
  }
  lines.append(graphic('polyline', {
    points: coords(indices.map(i => points[i])), class: 'retained-line', fill: 'none'
  }));
  for (const i of indices) {
    const [x, y] = points[i];
    if (state.pins.includes(i)) {
      lines.append(graphic('rect', {
        x: x - 1.4, y: 100 - y - 1.4, width: 2.8, height: 2.8, class: 'pinned-point'
      }));
    } else {
      lines.append(graphic('circle', {
        cx: x, cy: 100 - y, r: 1.25, class: 'retained-point'
      }));
    }
  }
  $('plot').setAttribute('aria-label',
    'Stroke with ' + points.length + ' original vertices, ' + indices.length +
    ' retained, ' + state.pins.length + ' pinned interior. See the error receipt for details.');
}

function renderRows() {
  const rows = scenario.points.map(([x, y], i) => {
    const kept = current.includes(i);
    return {x, y, i, kept};
  }).filter(r => $('filter').value === 'all' ||
    ($('filter').value === 'retained') === r.kept);
  $('rows').replaceChildren(...rows.map(({x, y, i, kept}) => {
    const tr = element('tr', '');
    const status = state.pins.includes(i) ? 'Pinned' : kept ? 'Retained' : 'Removed';
    tr.append(element('td', String(i + 1)), element('td', x + ', ' + y),
      element('td', status), element('td', fmt(currentReceipt.errors[i])));
    return tr;
  }));
  $('rows-count').textContent = rows.length + ' of ' + scenario.points.length + ' visible';
  $('empty').hidden = rows.length !== 0;
}

function drawAnchors(focusId) {
  const last = scenario.points.length - 1;
  $('anchors').replaceChildren(...scenario.points.map(([x, y], i) => {
    const label = element('label', '');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.id = 'anchor-' + i;
    box.disabled = i === 0 || i === last;
    box.checked = box.disabled || state.pins.includes(i);
    box.addEventListener('change', () => {
      state = toggle(state, i, scenario.points);
      render(box.id);
      announce('Vertex ' + (i + 1) + (box.checked ? ' pinned' : ' unpinned'));
    });
    label.append(box, element('span', 'Vertex ' + (i + 1) + ' · ' + x + ', ' + y +
      (box.disabled ? ' · endpoint' : '')));
    return label;
  }));
  if (focusId) $(focusId).focus();
}

function render(focusId) {
  const points = scenario.points;
  const tolerance = Number($('tolerance').value);
  $('tolerance-value').textContent = tolerance;
  const a = recursive(points, tolerance, state.pins);
  const b = optimal(points, tolerance, state.pins);
  const ra = receipt(points, a);
  const rb = receipt(points, b);
  current = $('method').value === 'recursive' ? a : b;
  currentReceipt = $('method').value === 'recursive' ? ra : rb;
  $('original-count').textContent = points.length;
  $('recursive-count').textContent = ra.count;
  $('optimal-count').textContent = rb.count;
  $('recursive-detail').textContent = 'Max error ' + fmt(ra.maxError) + ' · length ' + fmt(ra.length);
  $('optimal-detail').textContent = 'Max error ' + fmt(rb.maxError) + ' · length ' + fmt(rb.length);
  $('comparison').textContent = ra.count === rb.count
    ? 'Both methods retain the same number of vertices.'
    : 'Exact method retains ' + (ra.count - rb.count) + ' fewer vertices.';
  $('analysis').textContent = current.length + ' retained of ' + points.length +
    ' · maximum assigned error ' + fmt(currentReceipt.maxError) + ' units.';
  $('undo').disabled = state.previous === null;
  $('reset').disabled = state.pins.length === 0;
  draw(points, current);
  drawAnchors(focusId);
  renderRows();
}

async function load() {
  $('loading').hidden = false;
  $('failure').hidden = true;
  try {
    const response = await fetch('./scenarios.json');
    if (!response.ok) throw Error('Missing catalogue');
    scenarios = await response.json();
    if (!Array.isArray(scenarios) || !scenarios.length ||
        new Set(scenarios.map(s => s.id)).size !== scenarios.length) {
      throw Error('Invalid scenarios');
    }
    scenarios.forEach(s => validate(s.points));
    $('scenario').replaceChildren(...scenarios.map(s => option(s.id, s.title)));
    choose(scenarios[0].id);
    $('loading').hidden = true;
    $('lab').hidden = false;
  } catch {
    $('loading').hidden = true;
    $('failure').hidden = false;
    $('lab').hidden = true;
  }
}

$('retry').addEventListener('click', load);
$('scenario').addEventListener('change', () => {
  choose($('scenario').value);
  announce('Stroke changed');
});
$('tolerance').addEventListener('input', () => render());
$('method').addEventListener('change', () => render());
$('original').addEventListener('change', () => draw(scenario.points, current));
$('filter').addEventListener('change', renderRows);
$('undo').addEventListener('click', () => {
  state = undo(state);
  render();
  $('scenario').focus();
  announce('Anchor change undone');
});
$('reset').addEventListener('click', () => {
  state = initial();
  render();
  $('scenario').focus();
  announce('All interior anchors cleared');
});
load();
