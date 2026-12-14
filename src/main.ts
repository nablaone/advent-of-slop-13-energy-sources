import './style.css';
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { Feature, FeatureCollection, MultiLineString } from 'geojson';
import world from 'world-atlas/countries-110m.json';
import { ANCHORS, flatSvg } from './flat';
import { ITEMS, PLACES, SOURCES, bySource, merge, total, type Flow, type Item, type Source } from './data';

const NS = 'http://www.w3.org/2000/svg';
const GLOBE = { x: 600, y: 300, r: 250 };

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

app.innerHTML = `
<div class="stage">
  <svg id="scene" viewBox="0 0 1200 1400" role="img" aria-label="A globe above a Polish flat. Click things in the flat.">
    <g id="stars"></g>
    <g id="globe">
      <circle class="atmo" cx="${GLOBE.x}" cy="${GLOBE.y}" r="${GLOBE.r + 14}"/>
      <path id="sphere" class="sphere"/>
      <path id="graticule" class="graticule"/>
      <path id="land" class="land"/>
      <path id="borders" class="borders"/>
      <path id="poland" class="poland"/>
    </g>
    <g id="flat">${flatSvg()}</g>
    <g id="links"></g>
    <g id="markers"></g>
  </svg>
</div>
<aside class="panel" id="panel" aria-live="polite"></aside>`;

const svg = document.querySelector<SVGSVGElement>('#scene')!;
const $ = <T extends Element>(sel: string) => svg.querySelector<T>(sel)!;

// Stars behind the globe.
{
  let s = '';
  for (let i = 0; i < 140; i++) {
    const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 1200;
    const y = (Math.sin(i * 37.3 + 1) * 0.5 + 0.5) * 580;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.5 + (i % 4) * 0.4).toFixed(1)}" class="star" style="animation-delay:${(i % 7) * 0.6}s"/>`;
  }
  $('#stars').innerHTML = s;
}

// Globe.
const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
const land = feature(topo, topo.objects.countries) as FeatureCollection;
const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b) as MultiLineString;
const poland = land.features.find((f: Feature) => f.properties?.name === 'Poland');
const projection = geoOrthographic().scale(GLOBE.r).translate([GLOBE.x, GLOBE.y]).clipAngle(90).precision(0.5);
const path = geoPath(projection);
const graticule = geoGraticule10();

let rot: [number, number] = [-19, -38];
let target: [number, number] | null = [-19, -38];

function drawGlobe(): void {
  projection.rotate(rot);
  $('#sphere').setAttribute('d', path({ type: 'Sphere' }) ?? '');
  $('#graticule').setAttribute('d', path(graticule) ?? '');
  $('#land').setAttribute('d', path(land) ?? '');
  $('#borders').setAttribute('d', path(borders) ?? '');
  $('#poland').setAttribute('d', poland ? (path(poland) ?? '') : '');
}

// Rotate so that a set of places faces the viewer, weighted by energy.
function focus(flows: Flow[]): [number, number] {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const f of flows) {
    const p = PLACES[f.place];
    const la = (p.lat * Math.PI) / 180;
    const lo = (p.lon * Math.PI) / 180;
    const w = Math.sqrt(f.kwh);
    x += w * Math.cos(la) * Math.cos(lo);
    y += w * Math.cos(la) * Math.sin(lo);
    z += w * Math.sin(la);
  }
  const lon = (Math.atan2(y, x) * 180) / Math.PI;
  const lat = (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI;
  // Tilt a little so the northern places sit higher and the lines come down to the flat.
  return [-lon, -Math.max(-10, Math.min(55, lat - 12))];
}

// State.
type Selection = Item | 'all' | null;
let selected: Selection = null;
let showProduction = true;
let showUsage = true;

const ALL: Item = {
  id: 'all',
  name: 'The whole flat',
  polish: 'Całe mieszkanie',
  made: 'everywhere',
  productionNote: 'Everything in the flat, made once (food and clothes: one year)',
  usageNote: 'Everything in the flat, per year, car included',
  fact: 'The car, the food and the heating are most of it. The gadgets are small.',
  production: merge(ITEMS.flatMap((i) => i.production)),
  usage: merge(ITEMS.flatMap((i) => i.usage)),
};

function current(): Item | null {
  return selected === 'all' ? ALL : selected;
}

interface Link {
  phase: 'production' | 'usage';
  flow: Flow;
  from: { x: number; y: number };
}

function activeLinks(): Link[] {
  const it = current();
  if (!it) return [];
  const out: Link[] = [];
  const add = (phase: Link['phase'], fs: Flow[], from: (f: Flow) => { x: number; y: number }) => {
    for (const flow of fs) if (flow.kwh > 0) out.push({ phase, flow, from: from(flow) });
  };
  if (it.id === 'all') {
    // For the whole flat, every item sends its own lines.
    for (const i of ITEMS) {
      const a = ANCHORS[i.id]!;
      if (showProduction) add('production', i.production, () => a);
      if (showUsage) add('usage', i.usage, () => a);
    }
  } else {
    const a = ANCHORS[it.id]!;
    if (showProduction) add('production', it.production, () => a);
    if (showUsage) add('usage', it.usage, () => a);
  }
  return out;
}

let links: Link[] = [];
let maxKwh = 1;

function buildLinks(): void {
  links = activeLinks();
  maxKwh = Math.max(1, ...links.map((l) => l.flow.kwh));
  const g = $('#links');
  g.innerHTML = '';
  links.forEach((l) => {
    const p = document.createElementNS(NS, 'path');
    const src = PLACES[l.flow.place].source as Source;
    p.setAttribute('class', `link ${l.phase}`);
    p.setAttribute('stroke', SOURCES[src].color);
    p.setAttribute('stroke-width', (1.2 + 9 * Math.sqrt(l.flow.kwh / maxKwh)).toFixed(1));
    g.appendChild(p);
  });
  // One marker per place.
  const m = $('#markers');
  m.innerHTML = '';
  const places = [...new Set(links.map((l) => l.flow.place))];
  for (const id of places) {
    const p = PLACES[id];
    const s = SOURCES[p.source as Source];
    const el = document.createElementNS(NS, 'g');
    el.setAttribute('class', 'marker');
    el.dataset.place = id;
    el.innerHTML = `<title>${p.name}</title><circle r="13" fill="${s.color}"/><text y="5" text-anchor="middle">${s.icon}</text>`;
    m.appendChild(el);
  }
}

function placeXY(id: keyof typeof PLACES): { x: number; y: number; visible: boolean } {
  const p = PLACES[id];
  const xy = projection([p.lon, p.lat]) ?? [GLOBE.x, GLOBE.y];
  const visible = geoDistance([p.lon, p.lat], [-rot[0], -rot[1]]) < Math.PI / 2;
  return { x: xy[0], y: xy[1], visible };
}

function drawLinks(): void {
  const paths = $('#links').children;
  links.forEach((l, i) => {
    const el = paths[i] as SVGPathElement | undefined;
    if (!el) return;
    const s = placeXY(l.flow.place);
    const e = l.from;
    // Curve outward from the globe, then down into the flat.
    const dx = s.x - GLOBE.x;
    const dy = s.y - GLOBE.y;
    const len = Math.hypot(dx, dy) || 1;
    const c1x = s.x + (dx / len) * 160;
    const c1y = s.y + (dy / len) * 160 + 60;
    const c2x = e.x;
    const c2y = e.y - 180;
    el.setAttribute('d', `M${s.x.toFixed(1)},${s.y.toFixed(1)} C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x},${c2y} ${e.x},${e.y}`);
    el.classList.toggle('hidden', !s.visible);
  });
  for (const el of Array.from($('#markers').children) as SVGGElement[]) {
    const s = placeXY(el.dataset.place as keyof typeof PLACES);
    el.setAttribute('transform', `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`);
    el.classList.toggle('hidden', !s.visible);
  }
}

// Panel.
const panel = document.querySelector<HTMLElement>('#panel')!;
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');

function bar(fs: Flow[]): string {
  const t = total(fs);
  if (t === 0) return '';
  const parts = [...bySource(fs)].sort((a, b) => b[1] - a[1]);
  return `<div class="bar">${parts
    .map(([s, v]) => `<span style="flex:${v};background:${SOURCES[s].color}" title="${SOURCES[s].label}: ${fmt(v)} kWh"></span>`)
    .join('')}</div>
  <ul class="sources">${parts
    .map(([s, v]) => `<li><b style="background:${SOURCES[s].color}"></b>${SOURCES[s].icon} ${SOURCES[s].label} <em>${Math.round((100 * v) / t)}%</em></li>`)
    .join('')}</ul>`;
}

function places(fs: Flow[]): string {
  const top = [...merge(fs)].sort((a, b) => b.kwh - a.kwh).slice(0, 5);
  return `<ol class="places">${top
    .map((f) => `<li>${SOURCES[PLACES[f.place].source as Source].icon} ${PLACES[f.place].name} <em>${fmt(f.kwh)} kWh</em></li>`)
    .join('')}</ol>`;
}

function section(kind: 'production' | 'usage', title: string, note: string, fs: Flow[], on: boolean): string {
  const t = total(fs);
  return `<section class="phase ${kind} ${on ? '' : 'off'}">
    <label class="toggle"><input type="checkbox" data-phase="${kind}" ${on ? 'checked' : ''}/>
      <span class="swatch ${kind}"></span><h3>${title}</h3></label>
    <p class="note">${note}</p>
    ${
      t === 0
        ? '<p class="big">0 kWh</p>'
        : `<p class="big">${fmt(t)} kWh <small>≈ ${fmt(t / 9.1)} litres of petrol</small></p>${bar(fs)}${places(fs)}`
    }
  </section>`;
}

function renderPanel(): void {
  const it = current();
  if (!it) {
    panel.innerHTML = `
      <h1>Where does the energy come from?</h1>
      <p>A kitchen with a dining room in a Polish block of flats, a family of four, December.</p>
      <p><strong>Click anything in the flat</strong>: the fridge, the food, the toys, the car keys on the hook.
      Lines go to the places on Earth where its energy comes from.</p>
      <ul class="legend">
        <li><span class="swatch production"></span> Production: energy to make it</li>
        <li><span class="swatch usage"></span> Usage: energy it uses in a year</li>
      </ul>
      <ul class="sources">${(Object.keys(SOURCES) as Source[])
        .map((s) => `<li><b style="background:${SOURCES[s].color}"></b>${SOURCES[s].icon} ${SOURCES[s].label}</li>`)
        .join('')}</ul>
      <button class="all" type="button">Show the whole flat</button>
      <p class="fine">Numbers are rough estimates, rounded on purpose. Sources in the README.</p>`;
    return;
  }
  panel.innerHTML = `
    <button class="close" type="button" aria-label="Close">×</button>
    <h1>${it.name}</h1>
    <p class="pl">${it.polish}${it.id === 'all' ? '' : ` · made in ${it.made}`}</p>
    ${section('production', 'Production', it.productionNote, it.production, showProduction)}
    ${section('usage', 'Usage', it.usageNote, it.usage, showUsage)}
    <p class="fact">${it.fact}</p>
    ${it.id === 'all' ? '' : '<button class="all" type="button">Show the whole flat</button>'}
    <p class="fine">Rough estimates, rounded on purpose. Sources in the README.</p>`;
}

panel.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (t.closest('.close')) select(null);
  else if (t.closest('.all')) select('all');
});
panel.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.dataset.phase === 'production') showProduction = t.checked;
  if (t.dataset.phase === 'usage') showUsage = t.checked;
  buildLinks();
  drawLinks();
  renderPanel();
});

function select(sel: Selection): void {
  selected = sel;
  svg.classList.toggle('has-selection', sel !== null);
  svg.classList.add('touched');
  for (const el of svg.querySelectorAll<SVGGElement>('.item')) {
    el.classList.toggle('active', sel === 'all' || (sel !== null && el.dataset.id === sel.id));
  }
  const it = current();
  target = it ? focus([...it.production, ...it.usage]) : null;
  buildLinks();
  drawLinks();
  renderPanel();
}

for (const el of svg.querySelectorAll<SVGGElement>('.item')) {
  // A transparent box under each item, so small things like keys are easy to hit.
  const bb = el.getBBox();
  const hit = document.createElementNS(NS, 'rect');
  hit.setAttribute('x', String(bb.x - 4));
  hit.setAttribute('y', String(bb.y - 4));
  hit.setAttribute('width', String(bb.width + 8));
  hit.setAttribute('height', String(bb.height + 8));
  hit.setAttribute('fill', 'transparent');
  el.insertBefore(hit, el.firstChild);
  const it = ITEMS.find((i) => i.id === el.dataset.id);
  if (!it) continue;
  const go = () => select(selected === it ? null : it);
  el.addEventListener('click', go);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      go();
    }
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') select(null);
});

// Animation: ease towards the target, or spin slowly when nothing is selected.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (target) {
    let d0 = target[0] - rot[0];
    d0 = ((((d0 + 180) % 360) + 360) % 360) - 180;
    const d1 = target[1] - rot[1];
    const k = reduced ? 1 : 1 - Math.exp(-dt * 4);
    rot = [rot[0] + d0 * k, rot[1] + d1 * k];
    if (Math.abs(d0) < 0.05 && Math.abs(d1) < 0.05 && selected === null) target = null;
  } else if (!reduced) {
    rot = [rot[0] + dt * 6, rot[1] + (-30 - rot[1]) * dt];
  }
  drawGlobe();
  drawLinks();
  requestAnimationFrame(frame);
}

renderPanel();
drawGlobe();
requestAnimationFrame(frame);
