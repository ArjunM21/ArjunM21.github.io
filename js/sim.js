/* Fleet dispatch: an illustrative two-level heuristic, not a trained agent. */
(() => {
'use strict';

// --- constants ---
const DAY = 96;                 // 15-minute steps per day
const META_EVERY = 4;           // upper level decides once an hour
const STEP_MS = 250;
const START_STEP = 40;          // 10:00 on day 1, after the warm start
const SEED = 7;
const TAU = 0.11;               // softmax temperature: lower moves load more sharply
const RAMP = 9;                 // about the most flexible load one site can gain or lose per step
const FLEX_MEAN = 80;
const CAPACITY = 100;
const BATT_ENERGY = 48;         // load-unit steps
const BATT_POWER = 4;
const BATT_EFF = 0.92;
const DEADBAND = 0.03;
const SPIKE_FACTOR = 2.5;
const SPIKE_STEPS = 12;
const PRICE_FLOOR = 0.24;       // keeps a x2.5 spike noticeable at a cheap site
// base + daily cosine peaking at hour `at` + optional Gaussian bump (negative = dip)
const SITES = [
  { name: 'A', pinned: 30, peak: 14, price: { base: .52, amp: .16, at: 19 }, carbon: { base: .53, amp: .11, at: 20, bump: -.55, mid: 13, wid: 3.2 } },
  { name: 'B', pinned: 32, peak: 11, price: { base: .48, amp: .20, at: 16 }, carbon: { base: .64, amp: .09, at: 3 } },
  { name: 'C', pinned: 27, peak: 17, price: { base: .68, amp: .20, at: 9 },  carbon: { base: .25, amp: .04, at: 18 } },
  { name: 'D', pinned: 31, peak: 20, price: { base: .35, amp: .20, at: 8 },  carbon: { base: .38, amp: .20, at: 14 } }
];

// --- model (pure functions) ---
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const sum = a => a.reduce((s, x) => s + x, 0);

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const daily = (hour, at) => Math.cos((hour - at) * Math.PI / 12);

function shape(k, hour) {
  let v = k.base + k.amp * daily(hour, k.at);
  if (k.bump) v += k.bump * Math.exp(-(((hour - k.mid) / k.wid) ** 2));
  return v;
}

const pinnedLoad = (site, hour) => site.pinned * (1 + .18 * daily(hour, site.peak));
const flexLoad = hour => FLEX_MEAN * (1 + .14 * daily(hour, 15));

// Softmax shares of F, with any overflow above a site's headroom redistributed.
function metaTargets(price, carbon, w, F, headroom) {
  const score = price.map((p, i) => (1 - w) * p + w * carbon[i]);
  const low = Math.min(...score);
  const weight = score.map(s => Math.exp((low - s) / TAU));
  const out = score.map(() => 0);
  let open = out.map((_, i) => i), left = F;
  while (open.length) {
    const total = sum(open.map(i => weight[i]));
    const full = open.filter(i => left * weight[i] / total > headroom[i]);
    if (!full.length) {
      open.forEach(i => { out[i] = left * weight[i] / total; });
      break;
    }
    full.forEach(i => { out[i] = headroom[i]; left -= headroom[i]; });
    open = open.filter(i => !full.includes(i));
  }
  return out;
}

// Move toward the target under the ramp limit while still serving exactly F.
function rampStep(load, target, F) {
  const scale = F / sum(load);
  const now = load.map(x => x * scale);
  const gap = Math.max(...target.map((t, i) => Math.abs(t - now[i])));
  const k = gap > RAMP ? RAMP / gap : 1;
  return now.map((x, i) => x + k * (target[i] - x));
}

// Returns the new state of charge and the battery's effect on grid draw.
function batteryStep(soc, score, mean) {
  if (score < mean - DEADBAND) {
    const draw = Math.min(BATT_POWER, (1 - soc) * BATT_ENERGY / BATT_EFF);
    return { soc: soc + draw * BATT_EFF / BATT_ENERGY, draw };
  }
  if (score > mean + DEADBAND) {
    const out = Math.min(BATT_POWER, soc * BATT_ENERGY);
    return { soc: soc - out / BATT_ENERGY, draw: -out };
  }
  return { soc, draw: 0 };
}

function createModel() {
  const rand = mulberry32(SEED);
  const flat = () => SITES.map(() => 0);
  const m = {
    t: START_STEP - DAY, w: .5,
    load: SITES.map(() => FLEX_MEAN / 4), target: SITES.map(() => FLEX_MEAN / 4),
    soc: SITES.map(() => .5), spike: flat(), price: flat(), carbon: flat(),
    pinned: flat(), noiseP: flat(), noiseC: flat(),
    history: []
  };

  m.step = () => {
    const hour = (((m.t % DAY) + DAY) % DAY) / 4;
    const walk = x => .97 * x + .03 * (rand() - .5);
    m.noiseP = m.noiseP.map(walk);
    m.noiseC = m.noiseC.map(walk);
    const spiked = m.spike.map(n => n > 0);
    m.price = SITES.map((s, i) => clamp(shape(s.price, hour) + m.noiseP[i], PRICE_FLOOR, 1) * (spiked[i] ? SPIKE_FACTOR : 1));
    m.carbon = SITES.map((s, i) => clamp(shape(s.carbon, hour) + m.noiseC[i], .05, 1));
    m.pinned = SITES.map(s => pinnedLoad(s, hour));
    const F = flexLoad(hour);
    const headroom = m.pinned.map(p => CAPACITY - p - BATT_POWER);
    if (((m.t % META_EVERY) + META_EVERY) % META_EVERY === 0) {
      m.target = metaTargets(m.price, m.carbon, m.w, F, headroom);
    }
    const scale = F / sum(m.target);
    m.load = rampStep(m.load, m.target.map(x => x * scale), F);

    const rec = { price: m.price, carbon: m.carbon };
    const past = m.history.length ? m.history : [rec];
    const draw = SITES.map((_, i) => {
      const mean = sum(past.map(r => (1 - m.w) * r.price[i] + m.w * r.carbon[i])) / past.length;
      const b = batteryStep(m.soc[i], (1 - m.w) * m.price[i] + m.w * m.carbon[i], mean);
      m.soc[i] = b.soc;
      return m.pinned[i] + m.load[i] + b.draw;
    });
    const base = m.pinned.map(p => p + F / SITES.length);
    const dot = (d, sig) => sum(d.map((x, i) => x * sig[i]));
    Object.assign(rec, {
      cost: dot(draw, m.price), co2: dot(draw, m.carbon), energy: sum(draw),
      baseCost: dot(base, m.price), baseCo2: dot(base, m.carbon), baseEnergy: sum(base)
    });
    m.history.push(rec);
    if (m.history.length > DAY) m.history.shift();
    m.spike = m.spike.map(n => Math.max(0, n - 1));
    m.t++;
  };

  for (let i = 0; i < DAY; i++) m.step();
  return m;
}

// Percentage change against the even split; negative is a saving.
function metrics(history) {
  const total = k => sum(history.map(r => r[k]));
  return {
    cost: 100 * (total('cost') / total('baseCost') - 1),
    co2: 100 * (total('co2') / total('baseCo2') - 1)
  };
}

// --- view ---
const root = typeof document !== 'undefined' && document.getElementById('sim');
if (!root) return;

const SVG = 'http://www.w3.org/2000/svg';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const cache = new WeakMap();

// Skip DOM writes whose value has not changed.
function put(node, key, value, write) {
  let seen = cache.get(node);
  if (!seen) cache.set(node, seen = {});
  if (seen[key] === value) return;
  seen[key] = value;
  write(value);
}
const text = (n, v) => put(n, 'text', v, x => { n.textContent = x; });
const attr = (n, k, v) => put(n, k, v, x => n.setAttribute(k, x));
const style = (n, k, v) => put(n, 's:' + k, v, x => n.style.setProperty(k, x));

function el(tag, cls, parent, content) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content) node.textContent = content;
  if (parent) parent.appendChild(node);
  return node;
}

function meter(parent, label, cls) {
  const row = el('span', 'sim-meter ' + cls, parent);
  el('span', 'sim-meter-label', row, label);
  const track = el('span', 'sim-track', row);
  return el('span', 'sim-fill', track);
}

const model = createModel();
const panel = el('div', 'sim-panel' + (reduced.matches ? ' sim-still' : ''));

const head = el('div', 'sim-head', panel);
const title = el('div', 'sim-title', head);
el('span', 'sim-label', title, 'Fleet dispatch · interactive toy model');
const clock = el('span', 'sim-clock', title);
const play = el('button', 'sim-play', head);
play.type = 'button';

const tree = el('div', 'sim-tree', panel);
const links = document.createElementNS(SVG, 'svg');
links.setAttribute('class', 'sim-links');
links.setAttribute('aria-hidden', 'true');
tree.appendChild(links);
const meta = el('div', 'sim-meta', tree);
el('span', 'sim-label', meta, 'Meta-controller');
el('span', 'sim-sub', meta, 're-splits movable load hourly');
const grid = el('div', 'sim-sites', tree);

const nodes = SITES.map((s, i) => {
  const path = links.appendChild(document.createElementNS(SVG, 'path'));
  const button = el('button', 'sim-site', grid);
  button.type = 'button';
  const top = el('span', 'sim-row', button);
  el('span', 'sim-name', top, 'Site ' + s.name);
  const share = el('span', 'sim-share', top);
  const bar = el('span', 'sim-load', button);
  const fixed = el('span', 'sim-fixed', bar);
  const flex = el('span', 'sim-flex', bar);
  const tick = el('span', 'sim-tick', bar);
  const battery = meter(button, 'Batt', 'sim-batt');
  const price = meter(button, 'Price', 'sim-price');
  const carbon = meter(button, 'CO₂', 'sim-carbon');
  const state = el('span', 'sim-state', button);
  button.addEventListener('click', () => {
    if (model.spike[i] > 0) return;
    model.spike[i] = SPIKE_STEPS;
    renderSites();
    renderStatus();
  });
  return { path, button, share, fixed, flex, tick, battery, price, carbon, state };
});

el('p', 'sim-key', panel, 'Bars: grey fixed load, blue movable load, mark = target. Tap a site to spike its price.');

const pref = el('div', 'sim-pref', panel);
const prefHead = el('div', 'sim-pref-head', pref);
const label = el('label', 'sim-label', prefHead, 'Preference');
label.htmlFor = 'sim-w';
const prefValue = el('span', 'sim-pref-value', prefHead);
prefValue.setAttribute('aria-hidden', 'true');
const sliderRow = el('div', 'sim-slider-row', pref);
el('span', 'sim-end sim-end-cost', sliderRow, 'Cheapest');
const slider = el('input', '', sliderRow);
Object.assign(slider, { type: 'range', id: 'sim-w', min: '0', max: '1', step: '0.05' });
slider.value = String(model.w);
el('span', 'sim-end sim-end-co2', sliderRow, 'Cleanest');

const readouts = el('div', 'sim-readouts', panel);
readouts.setAttribute('aria-live', 'off');
const costOut = el('span', 'sim-readout sim-cost', readouts);
const co2Out = el('span', 'sim-readout sim-co2', readouts);
el('span', 'sim-sub', readouts, 'vs. even split without batteries, last 24 h');
const status = el('p', 'sim-status', panel);
status.setAttribute('role', 'status');

const chart = el('div', 'sim-chart', panel);
const canvas = el('canvas', '', chart);
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Last 24 hours: average price paid and carbon intensity, controller (solid lines) against an even split (dashed lines). Each chart is scaled to its own range.');
const legend = el('div', 'sim-legend', panel);
[['sim-key-price', 'Price paid'], ['sim-key-co2', 'Carbon intensity'], ['sim-key-base', 'Even split · each scaled to its own range']]
  .forEach(([cls, name]) => el('span', cls, legend, name));
el('p', 'sim-caption', panel, 'Illustrative toy model: a hand-written two-level heuristic, not a trained agent or results from a paper.');

root.replaceChildren(panel);

function renderSites() {
  const total = sum(model.load);
  nodes.forEach((n, i) => {
    const share = model.load[i] / total;
    const spiked = model.spike[i] > 0;
    const pct = Math.round(share * 100);
    text(n.share, pct + '%');
    style(n.fixed, 'width', (model.pinned[i] / CAPACITY * 100).toFixed(1) + '%');
    style(n.flex, 'width', (model.load[i] / CAPACITY * 100).toFixed(1) + '%');
    style(n.tick, 'left', Math.min(99, (model.pinned[i] + model.target[i]) / CAPACITY * 100).toFixed(1) + '%');
    style(n.battery, 'transform', `scaleX(${model.soc[i].toFixed(2)})`);
    // Pinned full during a spike, so it shows at once even before the next step.
    style(n.price, 'transform', `scaleX(${spiked ? 1 : model.price[i].toFixed(2)})`);
    style(n.carbon, 'transform', `scaleX(${model.carbon[i].toFixed(2)})`);
    put(n.button, 'spike', spiked, v => {
      n.button.classList.toggle('is-spiked', v);
      n.path.classList.toggle('is-spiked', v);
      n.button.setAttribute('aria-disabled', String(v));
      n.button.setAttribute('aria-label', v
        ? `Site ${SITES[i].name}: price spike active`
        : `Trigger a price spike at Site ${SITES[i].name}`);
    });
    text(n.state, spiked ? `Spike ${Math.floor(model.spike[i] / 4)}:${String(model.spike[i] % 4 * 15).padStart(2, '0')} left` : '+ Price spike');
    style(n.path, '--share', share.toFixed(3)); // sim.css turns this into the line width
    style(n.path, 'opacity', clamp(.25 + share * 1.8, .65, 1).toFixed(2));
  });
}

function renderStatus() {
  const hit = SITES.filter((_, i) => model.spike[i] > 0).map(s => s.name);
  let msg = 'Signals drift through the day; the split follows.';
  if (hit.length) {
    const where = `Price spike at Site${hit.length > 1 ? 's' : ''} ${hit.join(', ')}`;
    msg = model.w > .84 ? where + '. Near “Cleanest”, price barely counts.'
      : !playing ? where + '. Press Play to see the response.'
      : where + ': the next hourly decision will weigh it.';
  }
  text(status, msg);
}

function renderClock() {
  const day = Math.floor(model.t / DAY) + 1;
  const mins = (model.t % DAY) * 15;
  const two = x => String(x).padStart(2, '0');
  text(clock, `Day ${day} · ${two(Math.floor(mins / 60))}:${two(mins % 60)}`);
}

function renderReadouts() {
  const m = metrics(model.history);
  const fmt = x => {
    const r = Math.round(x * 10) / 10;
    return (r < 0 ? '−' : r > 0 ? '+' : '') + Math.abs(r).toFixed(1) + '%';
  };
  text(costOut, 'Cost ' + fmt(m.cost));
  text(co2Out, 'CO₂ ' + fmt(m.co2));
}

function renderPref() {
  const pct = Math.round(model.w * 100);
  text(prefValue, pct + '% cleanest');
  attr(slider, 'aria-valuetext', `${pct}% cleanest`);
}

// --- chart ---
const ctx = canvas.getContext('2d');
let colours = {}, width = 0, height = 0;

function readColours() {
  const css = getComputedStyle(root);
  const get = name => css.getPropertyValue(name).trim();
  colours = { price: get('--accent-2'), co2: get('--accent'), line: get('--line'), muted: get('--muted'), mono: get('--font-mono') };
}

function sizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  width = chart.clientWidth;
  height = chart.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// One lane per signal, each scaled to its own range so the gap to the baseline is legible.
function lane(top, h, key, baseKey, colour, name) {
  const value = (r, k, e) => r[k] / r[e];
  const series = [[baseKey, 'baseEnergy', [4, 3], 1], [key, 'energy', [], 1.8]];
  const all = model.history.flatMap(r => series.map(([k, e]) => value(r, k, e)));
  const lo = Math.min(...all), span = Math.max(.08, Math.max(...all) - lo);
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = colours.line;
  ctx.beginPath();
  ctx.moveTo(0, top + h - .5);
  ctx.lineTo(width, top + h - .5);
  ctx.stroke();
  ctx.fillStyle = colours.muted;
  ctx.font = `10px ${colours.mono}`;
  ctx.fillText(name, 0, top + 10);
  const plot = h - 18;
  series.forEach(([k, e, dash, lineWidth]) => {
    ctx.setLineDash(dash);
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = dash.length ? colours.muted : colour;
    ctx.beginPath();
    model.history.forEach((r, i) => {
      const x = i / (DAY - 1) * width;
      const y = top + 14 + plot * (1 - (value(r, k, e) - lo) / span);
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
    ctx.stroke();
  });
}

function draw() {
  if (canvas.width !== Math.round(chart.clientWidth * (window.devicePixelRatio || 1))) sizeCanvas();
  if (!width || !height) return;
  ctx.clearRect(0, 0, width, height);
  lane(0, height / 2, 'cost', 'baseCost', colours.price, 'PRICE');
  lane(height / 2, height / 2, 'co2', 'baseCo2', colours.co2, 'CO₂');
}

// --- connectors ---
function layoutLinks() {
  const box = tree.getBoundingClientRect();
  if (!box.width) return;
  const rects = nodes.map(n => n.button.getBoundingClientRect());
  const m = meta.getBoundingClientRect();
  const cx = m.left - box.left + m.width / 2, from = m.bottom - box.top;
  const stacked = rects[2].top > rects[0].top + 5;
  attr(links, 'viewBox', `0 0 ${box.width} ${box.height}`);
  nodes.forEach((n, i) => {
    const r = rects[i];
    let d;
    if (stacked) {
      // 2x2: run down the centre gutter and enter each node from its inner side.
      const left = i % 2 === 0;
      const x = cx + (left ? -1 : 1) * (i < 2 ? 9 : 3);
      const end = (left ? r.right : r.left) - box.left;
      d = `M${x} ${from}V${r.top - box.top + r.height / 2}H${end}`;
    } else {
      const x0 = cx + (i - 1.5) * 16;
      const x1 = r.left - box.left + r.width / 2, to = r.top - box.top;
      const mid = (from + to) / 2;
      d = `M${x0} ${from}C${x0} ${mid} ${x1} ${mid} ${x1} ${to}`;
    }
    attr(n.path, 'd', d);
  });
}

// --- loop and events ---
let playing = !reduced.matches, onScreen = true, running = false, timer = 0;

function render(decided) {
  renderClock();
  renderSites();
  renderStatus();
  if (decided) renderReadouts();
  draw();
}

function tick() {
  model.step();
  // t has advanced, so t % META_EVERY === 1 means this step took an hourly decision.
  render(model.t % META_EVERY === 1);
}

function sync() {
  const should = playing && onScreen && !document.hidden;
  if (should !== running) {
    running = should;
    if (running) timer = setInterval(tick, STEP_MS);
    else clearInterval(timer);
  }
  text(play, playing ? 'Pause' : 'Play');
  attr(play, 'aria-label', playing ? 'Pause the simulation' : 'Play the simulation');
  renderStatus();
}

play.addEventListener('click', () => { playing = !playing; sync(); });
slider.addEventListener('input', () => {
  model.w = Number(slider.value);
  renderPref();
  renderStatus();
});

function retheme() {
  readColours();
  draw();
}
// Wait a frame so a theme handler elsewhere has finished changing the tokens.
const themeLater = () => requestAnimationFrame(retheme);
document.addEventListener('themechange', themeLater);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeLater);
reduced.addEventListener('change', () => {
  panel.classList.toggle('sim-still', reduced.matches);
  if (reduced.matches) playing = false;
  sync();
});
document.addEventListener('visibilitychange', sync);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    onScreen = entries[entries.length - 1].isIntersecting;
    sync();
  }).observe(root);
}

function resize() {
  sizeCanvas();
  layoutLinks();
  draw();
}
readColours();
renderPref();
render(true);
resize();
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(panel);
else window.addEventListener('resize', resize);
sync();
})();
