import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import bundled from './vendor/dubias/bank.json' with { type: 'json' }
process.env.AI_TEST_TEMP = '1'
const { update, library, preference, scoring } = await import('./bank-store.js')
const original = globalThis.fetch
const bin = readFileSync('vendor/dubias/shared_detector.bin')
const header = JSON.parse(bin.subarray(4, 4 + bin.readUInt32LE()))
const src = structuredClone(bundled)
src.schema = 'robust-number-fingerprint-bank'
src.reference_sha256 = header.source_reference_sha256
src.models[0].display_name = 'test-only'
const sha = 'e'.repeat(40)
const blob = (bytes) =>
  createHash('sha1')
    .update('blob ' + bytes.length + '\0')
    .update(bytes)
    .digest('hex')
let calls = 0,
  broken = false
globalThis.fetch = async (url) => {
  calls++
  if (url.endsWith('commits/main')) return Response.json({ sha })
  const raw = Buffer.from(JSON.stringify(src))
  if (url.includes('/git/trees/'))
    return Response.json({
      tree: [
        ['unified_bank.json', raw],
        ['shared_detector.bin', bin],
      ].map(([name, b]) => ({
        type: 'blob',
        mode: '100644',
        path: 'data/' + name,
        sha: blob(b),
        size: b.length,
      })),
    })
  assert.ok(
    url.startsWith(
      'https://raw.githubusercontent.com/Ikaleio/dubias/' + sha + '/data/',
    ),
  )
  return new Response(
    url.endsWith('.bin') ? bin : broken ? Buffer.from('bad') : raw,
  )
}
try {
  const old = library()
  await update('auto')
  assert.equal(calls, 0)
  preference(true)
  const next = await update('auto')
  assert.equal(next.models[0], 'test-only')
  assert.equal(next.update.canRollback, true)
  assert.equal(calls, 4)
  await update('auto')
  assert.equal(calls, 4)
  assert.equal(
    (await import('./bank-store.js?reload')).library().models[0],
    'test-only',
  )
  assert.equal(scoring().version.sha, sha)
  assert.equal((await update()).models[0], 'test-only')
  assert.equal(calls, 6)
  src.models[0].display_name = 'test-2'
  broken = true
  await assert.rejects(update(), /不一致/)
  broken = false
  src.models[0].id = 'wrong'
  await assert.rejects(update(), /不匹配/)
  assert.equal(library().models[0], 'test-only')
  const previous = await update('rollback')
  assert.equal(previous.update.auto, false)
  assert.deepEqual(previous.models, old.models)
  console.log(
    'PASS: activation, restart, schedule, no change, corruption, incompatible labels, rollback',
  )
} finally {
  globalThis.fetch = original
}
