import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { grade, expectedCount } from './engine.js'
import bank from './vendor/dubias/bank.json' with { type: 'json' }
import assert from 'node:assert/strict'
const root = process.argv[2] || 'dist/dubias/holdout'
const source = JSON.parse(
  readFileSync(join(root, 'report/latest.json'), 'utf8'),
)
const data = readFileSync(join(root, 'samples.jsonl'), 'utf8')
  .trim()
  .split('\n')
  .map(JSON.parse)
const rows = new Map(data.map((x) => [x.sample_id + ':' + x.attempt, x]))
const family = new Map(bank.models.map((m) => [m.id, m.family]))
const counts = {},
  misses = [],
  diff = []
for (const g of source.groups) {
  if (!g.complete) continue
  const samples = g.samples.map((x) =>
    rows.get(x.id + ':' + x.selected_attempt),
  )
  for (const x of samples) {
    assert.equal(x.status, 'accepted')
    assert.equal(expectedCount(x.prompt), x.expected_count, x.prompt)
  }
  const r = grade(
    'finger',
    samples.map((x) => x.text),
    1,
    600,
    samples.map((x) => x.prompt),
  )
  const f = family.get(g.model)
  assert.ok(f, g.model)
  const c = (counts[f] ??= { groups: 0, top1: 0, family: 0 })
  c.groups++
  if (r.prediction === g.model) c.top1++
  else misses.push([g.model, r.prediction])
  if (family.get(r.prediction) === f) c.family++
  if (r.prediction !== g.result.prediction)
    diff.push([g.model, r.prediction, g.result.prediction])
}
console.table(counts)
console.log('misses', misses, 'different from upstream', diff)
console.log(
  Object.values(counts).reduce(
    (a, c) => a.map((x, i) => x + Object.values(c)[i]),
    [0, 0, 0],
  ),
)
assert.deepEqual(diff, [])
