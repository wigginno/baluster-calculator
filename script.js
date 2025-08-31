function toNumber(el) {
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : NaN;
}

function fmtInches(x) {
  if (!Number.isFinite(x)) return "—";
  // Round to 1/100 inch for display
  const v = Math.round(x * 100) / 100;
  return `${v.toFixed(2)} in`;
}

function computeOptions(L, w, gmin, gmax) {
  if ([L, w, gmin, gmax].some((v) => !Number.isFinite(v) || v < 0)) return [];
  if (w <= 0 || L <= 0) return [];
  if (gmax < gmin) return [];

  // Derived bounds so we only search a plausible range
  const nLowerRaw = (L - gmax) / (w + gmax);
  const nUpperRaw = (L - gmin) / (w + gmin);
  let nMin = Math.max(1, Math.ceil(nLowerRaw));
  let nMax = Math.max(1, Math.floor(nUpperRaw));

  // Safety: cap by physical maximum — cannot exceed L / w
  nMax = Math.min(nMax, Math.floor(L / w));

  if (nMin > nMax) return [];

  const options = [];
  for (let n = nMin; n <= nMax; n++) {
    const gap = (L - n * w) / (n + 1);
    if (gap >= gmin - 1e-9 && gap <= gmax + 1e-9 && gap >= 0) {
      options.push({
        n,
        gap,
        ctc: gap + w, // center-to-center spacing
        startOffset: gap + w / 2, // first center from left post
      });
    }
  }
  return options;
}

function chooseRecommendation(options, gmin, gmax) {
  if (!options.length) return null;
  const target = (gmin + gmax) / 2;
  let best = options[0];
  let bestScore = Math.abs(options[0].gap - target);
  for (const opt of options) {
    const score = Math.abs(opt.gap - target);
    if (score < bestScore || (score === bestScore && opt.n > best.n)) {
      best = opt;
      bestScore = score;
    }
  }
  return best;
}

function render() {
  const L = toNumber(document.getElementById('sectionLength'));
  const w = toNumber(document.getElementById('balusterWidth'));
  const gmin = toNumber(document.getElementById('minGap'));
  const gmax = toNumber(document.getElementById('maxGap'));

  const recEl = document.getElementById('recommendation');
  const notesEl = document.getElementById('layoutNotes');
  const tbody = document.getElementById('optionsBody');
  const noOptions = document.getElementById('noOptions');

  tbody.innerHTML = '';
  notesEl.innerHTML = '';
  recEl.textContent = '';

  // Basic validation
  if ([L, w, gmin, gmax].some((v) => !Number.isFinite(v))) {
    recEl.innerHTML = '<span class="muted">Enter all inputs to see results.</span>';
    noOptions.hidden = false;
    return;
  }
  if (L <= 0 || w <= 0) {
    recEl.innerHTML = '<span class="muted">Section length and baluster width must be greater than zero.</span>';
    noOptions.hidden = false;
    return;
  }
  if (gmax < gmin) {
    recEl.innerHTML = '<span class="muted">Max gap must be greater than or equal to min gap.</span>';
    noOptions.hidden = false;
    return;
  }

  const options = computeOptions(L, w, gmin, gmax);
  if (!options.length) {
    recEl.innerHTML = '<span class="muted">No solutions in this gap range.</span>';
    noOptions.hidden = false;
    return;
  }
  noOptions.hidden = true;

  const rec = chooseRecommendation(options, gmin, gmax);
  if (rec) {
    recEl.innerHTML = `
      Use <strong>${rec.n}</strong> balusters with a consistent gap of
      <strong>${fmtInches(rec.gap)}</strong> and center-to-center spacing of
      <strong>${fmtInches(rec.ctc)}</strong>. End gaps at the posts will also be
      <strong>${fmtInches(rec.gap)}</strong>.
    `;

    const steps = [
      `Mark first center at ${fmtInches(rec.startOffset)} from the left post (gap + half baluster width).`,
      `Mark remaining centers every ${fmtInches(rec.ctc)} thereafter.`,
      `You will have ${rec.n + 1} equal gaps of ${fmtInches(rec.gap)} including both ends.`,
    ];
    for (const s of steps) {
      const li = document.createElement('li');
      li.textContent = s;
      notesEl.appendChild(li);
    }
  }

  const frag = document.createDocumentFragment();
  for (const opt of options) {
    const tr = document.createElement('tr');
    const tdN = document.createElement('td');
    const tdGap = document.createElement('td');
    const tdCtc = document.createElement('td');
    const tdEnd = document.createElement('td');
    tdN.textContent = String(opt.n);
    tdGap.textContent = fmtInches(opt.gap);
    tdCtc.textContent = fmtInches(opt.ctc);
    tdEnd.textContent = fmtInches(opt.gap);
    tr.appendChild(tdN);
    tr.appendChild(tdGap);
    tr.appendChild(tdCtc);
    tr.appendChild(tdEnd);
    frag.appendChild(tr);
  }
  tbody.appendChild(frag);
}

function hookInputs() {
  const ids = ['sectionLength', 'balusterWidth', 'minGap', 'maxGap'];
  for (const id of ids) {
    const el = document.getElementById(id);
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  hookInputs();
  render();
});
