// Takes a few real links out of Equilibrium's own snapshot and gives each entry a place in space for the letter O.
// Usage: node scripts/build-atlas.mjs <equilibrium>/data/snapshot/atlas-snapshot.json
import { readFileSync, writeFileSync } from 'node:fs';

const atlas = JSON.parse(readFileSync(process.argv[2], 'utf8'));
// The first four follow the route on the case study page. All of them are curated or observed, none is inferred by a model.
const WANTED = [
  ['Gaucher disease type II', 'caused_by', 'GBA1'],
  ['GBA1', 'risk_factor_for', 'late-onset Parkinson disease'],
  ['Ambroxol to Slow Progression in Parkinson Disease', 'studies_condition', 'late-onset Parkinson disease'],
  ["Cure Parkinson's", 'funds', 'Ambroxol to Slow Progression in Parkinson Disease'],
  ['International Gaucher Alliance', 'represents', 'Gaucher disease type II'],
  ['GBA1', 'participates_in', 'autophagy'],
  ['SCARB2', 'participates_in', 'autophagy'],
  ['SCARB2', 'risk_factor_for', 'Gaucher disease type I'],
  ['Gaucher disease type I', 'caused_by', 'GBA1'],
  ['Gaucher disease type III', 'caused_by', 'GBA1'],
  ['International Gaucher Alliance', 'represents', 'Gaucher disease type III'],
  ['GBA1', 'participates_in', 'lysosome organization'],
  ['LRRK2', 'participates_in', 'lysosome organization'],
  ['LRRK2', 'risk_factor_for', 'late-onset Parkinson disease'],
  ['SNCA', 'risk_factor_for', 'late-onset Parkinson disease'],
  ['GBA1', 'risk_factor_for', 'Lewy body dementia'],
  ['Lewy body dementia', 'caused_by', 'SNCA'],
  ["Parkinson's UK", 'represents', 'late-onset Parkinson disease'],
];
const SOURCES = { monarch: 'Monarch Initiative', go: 'Gene Ontology', clinicaltrials: 'ClinicalTrials.gov' };
const byId = Object.fromEntries(atlas.nodes.map((n) => [n.id, n]));
const nodes = [];
const at = (label) => {
  const i = nodes.findIndex((n) => n.label === label);
  if (i >= 0) return i;
  return nodes.push({ label, type: atlas.nodes.find((n) => n.label === label).type }) - 1;
};
const links = WANTED.map(([from, relation, to]) => {
  const edge = atlas.edges.find((e) => e.relation === relation && byId[e.source_id].label === from && byId[e.target_id].label === to);
  if (!edge || !['curated', 'observed'].includes(edge.evidence_type)) throw new Error(`Not in the snapshot: ${from} ${relation} ${to}`);
  const { source, url } = edge.provenance;
  // Entries the team added by hand name the page they came from.
  return { from: at(from), to: at(to), relation, source: SOURCES[source] ?? new URL(url).hostname.replace('www.', ''), url };
});

// Linked entries pull together and all of them push apart, until the map is still. No randomness, so it always looks the same.
const p = nodes.map((_, i) => {
  const y = 1 - (2 * (i + 0.5)) / nodes.length, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [r * Math.cos(a), y, r * Math.sin(a)];
});
for (let step = 0; step < 600; step++) {
  const move = p.map((v) => v.map((x) => -x * 0.04));
  const pull = (i, j, f) => {
    const d = p[j].map((x, k) => x - p[i][k]), l = Math.hypot(...d) + 1e-6;
    d.forEach((x, k) => { move[i][k] += (x / l) * f(l); move[j][k] -= (x / l) * f(l); });
  };
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) pull(i, j, (l) => -0.09 / (l * l));
  for (const { from, to } of links) pull(from, to, (l) => (l - 0.55) * 0.12);
  p.forEach((v, i) => v.forEach((x, k) => (v[k] = x + move[i][k] * 0.5)));
}
const size = Math.max(...p.map((v) => Math.hypot(...v)));
nodes.forEach((n, i) => (n.at = p[i].map((x) => Math.round((x / size) * 1000) / 1000)));
writeFileSync(new URL('../content/atlas.json', import.meta.url), `${JSON.stringify({ nodes, links }, null, 1)}\n`);
console.log(`${nodes.length} entries, ${links.length} links`);
