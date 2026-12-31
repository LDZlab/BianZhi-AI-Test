import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  renameSync,
  unlinkSync,
  statSync,
  existsSync,
} from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import bundled from './vendor/dubias/bank.json' with { type: 'json' }
import {
  analyzeSharedOutputs,
  decodeDetector,
  supportsSharedDetector,
} from './vendor/dubias/detector.js'

const repo = 'Ikaleio/dubias'
const api = 'https://api.github.com/repos/' + repo
const builtin = {
  sha: 'a83878c97a1f4a99168e02ad1b4f760ea99dde1e',
  catalog: '643ec421c9e0b7dbcb930807a120beea9bd02325',
  weights: '6389b2467132cb656f4416c44cd59ad4674ea356',
}
const folder = fileURLToPath(
  new URL(
    process.env.AI_TEST_TEMP === '1'
      ? './.test-reports/' + process.pid + '/banks/'
      : import.meta.url.includes('/Bianzhi.data/app-')
        ? '../fingerprints/'
        : './fingerprints/',
    import.meta.url,
  ),
)
const index = join(folder, 'state.json')
const valid = (x) => typeof x === 'string' && /^[a-f0-9]{40}$/.test(x)
const same = (a, b) => a.catalog === b.catalog && a.weights === b.weights
const bundledState = { bank: bundled, version: builtin }
let cached = bundledState,
  warning = '',
  failed = ''
function state() {
  if (!existsSync(index)) return {}
  try {
    const s = JSON.parse(readFileSync(index, 'utf8'))
    if (!s || typeof s !== 'object') throw Error()
    return s
  } catch {
    return { message: '本地更新记录不可读，使用内置库。' }
  }
}
function pathOf(id) {
  if (!valid(id)) throw Error('指纹文件标识无效')
  return join(folder, id + '.data')
}
function atomic(path, bytes) {
  const tmp = path + '.' + randomUUID() + '.tmp'
  try {
    writeFileSync(tmp, bytes, { flag: 'wx' })
    renameSync(tmp, path)
  } finally {
    try {
      unlinkSync(tmp)
    } catch {}
  }
}
function persist(s) {
  mkdirSync(folder, { recursive: true })
  atomic(index, JSON.stringify(s))
}
function verify(bytes, id) {
  const digest = createHash('sha1')
    .update('blob ' + bytes.length + '\0')
    .update(bytes)
    .digest('hex')
  if (digest !== id) throw Error('文件与 GitHub 清单不一致')
  return bytes
}
function decode(bank, bytes) {
  const len = bytes.readUInt32LE()
  if (len > 4000000 || len > bytes.length - 4) throw Error('检测参数头无效')
  const h = JSON.parse(bytes.subarray(4, 4 + len).toString('utf8'))
  if (
    h.schema !== 'shared-detector-v2' ||
    ![1, 2].includes(h.rerank_version) ||
    h.bank_built_at !== bank.built_at ||
    (bank.reference_sha256 &&
      bank.reference_sha256 !== h.source_reference_sha256)
  )
    throw Error('上游检测器格式有变化或与目录不匹配，需检查应用版本')
  const artifact = decodeDetector(bytes)
  if (!supportsSharedDetector(bank, artifact))
    throw Error('模型 ID 或参考回答数与参数不匹配')
  return artifact
}
function load(version, raw, bin) {
  if (!valid(version.sha)) throw Error('版本标识无效')
  const src = JSON.parse(verify(raw, version.catalog).toString('utf8'))
  if (
    src.schema !== 'robust-number-fingerprint-bank' ||
    !Array.isArray(src.models) ||
    !src.models.length ||
    src.models.length > 2000 ||
    !Number.isFinite(Date.parse(src.built_at))
  )
    throw Error('不兼容的指纹目录')
  const models = src.models.map(
    ({ id, display_name, family, family_name, response_count }) => {
      if (
        ![id, display_name, family, family_name].every(
          (x) => typeof x === 'string' && x.trim() && x.length <= 200,
        ) ||
        !Number.isSafeInteger(response_count) ||
        response_count <= 0
      )
        throw Error('无效的模型标签')
      return { id, display_name, family, family_name, response_count }
    },
  )
  if (new Set(models.map((m) => m.id)).size !== models.length)
    throw Error('模型编号重复')
  const bank = {
    models,
    built_at: src.built_at,
    reference_sha256: src.reference_sha256,
  }
  const detector = decode(bank, verify(bin, version.weights))
  // Exercise the ranking and reranking code before publishing the new snapshot.
  const probes = [1, 2, 3].map((n) => ({
    expected_count: 310,
    text: Array.from(
      { length: 310 },
      (_, i) => 1 + ((i * 137 + n * 19) % 355),
    ).join(','),
  }))
  const result = analyzeSharedOutputs(probes, bank, detector)
  if (
    result.results.length !== models.length ||
    result.results.some(
      (m) =>
        !Number.isFinite(m.score) ||
        (m.probability != null && !Number.isFinite(m.probability)),
    )
  )
    throw Error('新版库本地评分自检失败')
  return { bank, detector, version }
}
function open(v) {
  if (!v || same(v, builtin)) return bundledState
  return load(
    v,
    readFileSync(pathOf(v.catalog)),
    readFileSync(pathOf(v.weights)),
  )
}
export function active() {
  const s = state(),
    v = s.current || builtin
  if (failed === v.sha) return cached
  if (!same(cached.version, v) || failed) {
    failed = ''
    warning = ''
    try {
      cached = open(v)
    } catch {
      failed = v.sha
      warning = '本地指纹文件损坏，已临时回退。请点击一键更新修复。'
      try {
        cached = open(s.previous)
      } catch {
        cached = bundledState
      }
    }
  }
  return cached
}
export function scoring() {
  const a = active()
  a.detector ??= decode(
    a.bank,
    verify(
      readFileSync(
        new URL('./vendor/dubias/shared_detector.bin', import.meta.url),
      ),
      builtin.weights,
    ),
  )
  return a
}
export function library() {
  const { bank, version } = active(),
    s = state()
  const families = Object.entries(Object.groupBy(bank.models, (m) => m.family))
    .map(([id, entries]) => ({
      id,
      name: id === 'seed' ? '豆包 · Seed' : entries[0].family_name,
      labels: entries.map((m) => m.display_name).sort(),
      samples: entries.reduce((n, m) => n + m.response_count, 0),
    }))
    .sort((a, b) => b.labels.length - a.labels.length)
  return {
    families,
    models: bank.models.map((m) => m.display_name),
    library: 'Dubias ' + version.sha.slice(0, 7),
    update: {
      built: bank.built_at,
      auto: s.auto === true,
      checked: s.checked,
      message: warning || s.message,
      canRollback: !!s.previous && !same(s.previous, version),
      builtin: same(version, builtin),
    },
  }
}
async function download(url, max, signal) {
  const r = await fetch(url, {
    redirect: 'error',
    signal,
    headers: { 'User-Agent': 'Bianzhi-AI-Test' },
  })
  if (!r.ok)
    throw Error(
      'GitHub HTTP ' +
        r.status +
        ([403, 429].includes(r.status) ? '，访问受限，请稍后再试' : ''),
    )
  const parts = []
  let size = 0
  for await (const b of r.body) {
    size += b.length
    if (size > max) throw Error('更新文件超出大小限制')
    parts.push(b)
  }
  return Buffer.concat(parts)
}
async function latest(signal) {
  const json = async (path) =>
    JSON.parse((await download(api + path, 5000000, signal)).toString('utf8'))
  const { sha } = await json('/commits/main')
  if (!valid(sha)) throw Error('未取得有效提交号')
  const tree = await json('/git/trees/' + sha + '?recursive=1')
  function blob(path, max) {
    const f = tree.tree?.find((x) => x.path === 'data/' + path)
    if (
      !f ||
      !valid(f.sha) ||
      f.type !== 'blob' ||
      f.mode !== '100644' ||
      !(f.size > 0 && f.size <= max)
    )
      throw Error('上游文件布局已变更或文件过大')
    return f
  }
  const a = blob('unified_bank.json', 96000000),
    b = blob('shared_detector.bin', 54000000)
  const version = { sha, catalog: a.sha, weights: b.sha }
  const file = async (f) =>
    verify(
      await download(
        'https://raw.githubusercontent.com/' + repo + '/' + sha + '/' + f.path,
        f.size,
        signal,
      ),
      f.sha,
    )
  return { version, fetchFiles: () => Promise.all([file(a), file(b)]) }
}
export function preference(value) {
  if (typeof value !== 'boolean') throw Error('自动更新设置无效')
  persist({ ...state(), auto: value })
  return library()
}
function clean(old, s) {
  for (const id of [old?.catalog, old?.weights]) {
    if (
      !valid(id) ||
      [s.current, s.previous, builtin].some(
        (v) => v && (v.catalog === id || v.weights === id),
      )
    )
      continue
    try {
      unlinkSync(pathOf(id))
    } catch {}
  }
}
export async function update(action = 'update') {
  if (!['auto', 'update', 'rollback'].includes(action)) throw Error('无效操作')
  const s = state()
  if (
    action === 'auto' &&
    (!s.auto || Date.now() - (s.attempt || 0) < 86400000)
  )
    return library()
  mkdirSync(folder, { recursive: true })
  const lock = join(folder, 'updating.lock')
  if (existsSync(lock) && Date.now() - statSync(lock).mtimeMs > 300000)
    unlinkSync(lock)
  try {
    writeFileSync(lock, String(process.pid), { flag: 'wx' })
  } catch {
    throw Error('正在更新或目录不可写，请稍后重试')
  }
  const controller = new AbortController()
  try {
    const old = active()
    if (action === 'rollback') {
      if (!s.previous || same(s.previous, old.version))
        throw Error('没有可回退的版本')
      const previous = open(s.previous)
      persist({
        ...s,
        current: previous.version,
        previous: old.version,
        auto: false,
        message: '已切换到上一版，自动更新已关闭。',
      })
      cached = previous
      failed = ''
      warning = ''
    } else {
      const { version, fetchFiles } = await latest(
        AbortSignal.any([controller.signal, AbortSignal.timeout(120000)]),
      )
      if (same(version, old.version)) {
        persist({
          ...state(),
          current: old.version,
          attempt: Date.now(),
          checked: Date.now(),
          message: '当前已是 GitHub 最新指纹库。',
        })
        failed = ''
        warning = ''
      } else {
        const [raw, bin] = await fetchFiles()
        const next = load(version, raw, bin)
        if (Date.parse(next.bank.built_at) < Date.parse(old.bank.built_at))
          throw Error('上游数据早于本地库，已阻止降级')
        atomic(pathOf(version.catalog), raw)
        atomic(pathOf(version.weights), bin)
        const before = old.bank.models,
          after = next.bank.models
        const added = after.filter((m) => !before.some((x) => x.id === m.id))
        const record = {
          ...state(),
          current: version,
          previous: old.version,
          attempt: Date.now(),
          checked: Date.now(),
          message:
            '更新成功，' +
            before.length +
            ' → ' +
            after.length +
            ' 个标签。' +
            (added.length
              ? '新增 ' +
                added
                  .slice(0, 6)
                  .map((m) => m.display_name)
                  .join('、')
              : ''),
        }
        persist(record)
        cached = next
        failed = ''
        warning = ''
        clean(s.previous, record)
      }
    }
    return library()
  } catch (e) {
    const msg =
      e.name === 'TimeoutError'
        ? 'GitHub 连接超时'
        : e.message === 'fetch failed'
          ? '无法连接 GitHub，请检查网络'
          : e.message.slice(0, 140)
    const message = '操作失败，保留原库。' + msg
    persist({ ...state(), attempt: Date.now(), message })
    throw Error(message)
  } finally {
    controller.abort()
    try {
      unlinkSync(lock)
    } catch {}
  }
}
