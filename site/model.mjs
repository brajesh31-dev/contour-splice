const EPSILON = 1e-9;

export function validate(points) {
  if (!Array.isArray(points) || points.length < 2 || points.length > 40) {
    throw Error('A stroke requires 2–40 points');
  }
  for (const point of points) {
    if (!Array.isArray(point) || point.length !== 2 ||
        !point.every(v => Number.isInteger(v) && v >= 0 && v <= 100)) {
      throw Error('Coordinates must be integer units from 0 to 100');
    }
  }
  return points;
}

function settings(points, tolerance, pins) {
  validate(points);
  if (!Number.isFinite(tolerance) || tolerance < 0 || tolerance > 20) {
    throw Error('Tolerance must be 0–20 drawing units');
  }
  if (!Array.isArray(pins) || new Set(pins).size !== pins.length ||
      !pins.every(i => Number.isInteger(i) && i > 0 && i < points.length - 1)) {
    throw Error('Invalid interior anchor');
  }
  return [0, ...pins].concat(points.length - 1).sort((a, b) => a - b);
}

export function squaredDistance(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length2 = dx * dx + dy * dy;
  const t = length2 ? Math.max(0, Math.min(1,
    ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length2)) : 0;
  return (p[0] - (a[0] + t * dx)) ** 2 + (p[1] - (a[1] + t * dy)) ** 2;
}

function farthest(points, start, end) {
  let error2 = 0;
  let index = -1;
  for (let i = start + 1; i < end; i++) {
    const d = squaredDistance(points[i], points[start], points[end]);
    if (d > error2) {
      error2 = d;
      index = i;
    }
  }
  return {index, error2};
}

export function recursive(points, tolerance, pins = []) {
  const anchors = settings(points, tolerance, pins);
  const keep = new Set(anchors);
  function split(start, end) {
    const {index, error2} = farthest(points, start, end);
    if (index !== -1 && error2 > tolerance * tolerance + EPSILON) {
      keep.add(index);
      split(start, index);
      split(index, end);
    }
  }
  for (let i = 1; i < anchors.length; i++) {
    split(anchors[i - 1], anchors[i]);
  }
  return [...keep].sort((a, b) => a - b);
}

export function optimal(points, tolerance, pins = []) {
  const anchors = settings(points, tolerance, pins);
  const n = points.length;
  const cost = Array(n).fill(Infinity);
  const next = Array(n).fill(-1);
  cost[n - 1] = 0;
  for (let i = n - 2; i >= 0; i--) {
    const bound = anchors.find(anchor => anchor > i);
    for (let j = i + 1; j <= bound; j++) {
      const {error2} = farthest(points, i, j);
      if (error2 <= tolerance * tolerance + EPSILON && 1 + cost[j] < cost[i]) {
        cost[i] = 1 + cost[j];
        next[i] = j;
      }
    }
  }
  const result = [0];
  while (result.at(-1) !== n - 1) {
    result.push(next[result.at(-1)]);
  }
  return result;
}

export function receipt(points, indices) {
  validate(points);
  if (!Array.isArray(indices) || indices.length < 2 ||
      indices[0] !== 0 || indices.at(-1) !== points.length - 1 ||
      !indices.every((i, j) => Number.isInteger(i) && i >= 0 &&
        i < points.length && (j === 0 || i > indices[j - 1]))) {
    throw Error('Invalid retained subsequence');
  }
  const errors = Array(points.length).fill(0);
  let length = 0;
  for (let j = 1; j < indices.length; j++) {
    const a = indices[j - 1];
    const b = indices[j];
    length += Math.hypot(points[b][0] - points[a][0], points[b][1] - points[a][1]);
    for (let i = a + 1; i < b; i++) {
      errors[i] = Math.sqrt(squaredDistance(points[i], points[a], points[b]));
    }
  }
  return {count: indices.length, length, maxError: Math.max(...errors), errors};
}

export function initial() {
  return {pins: [], previous: null};
}

export function toggle(state, index, points) {
  settings(points, 0, [index]);
  const pins = state.pins.includes(index)
    ? state.pins.filter(i => i !== index)
    : [...state.pins, index].sort((a, b) => a - b);
  return {pins, previous: state.pins};
}

export function undo(state) {
  return state.previous === null ? state : {pins: state.previous, previous: null};
}
