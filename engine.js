import { generate } from './questions.js'
import { generateChallenges } from './vendor/dubias/challenge-browser.js'
import { analyzeSharedOutputs } from './vendor/dubias/detector.js'
import { scoring } from './bank-store.js'
export function expectedCount(prompt) {
  return Number(
    prompt?.match(
      /(?:^|[^0-9])(29[2-9]|3[0-2][0-9]|33[0-2])(?=[^0-9]|$)/,
    )?.[1] || 320,
  )
}
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'

export const names = {
  finger: '数字指纹',
  bird: '鹈鹕骑车',
  logic: '逻辑与代码',
  rules: '指令遵循',
  memory: '长文检索',
  facts: '幻觉检测',
}
export const ids = Object.keys(names)
export const selection = (id) =>
  id === 'all'
    ? ids
    : ids.includes(id)
      ? [id]
      : (() => {
          throw Error('未知测试')
        })()
function build(seed, size) {
  if (
    !Number.isInteger(seed) ||
    seed < 1 ||
    seed > 99999999 ||
    ![120, 600, 1800].includes(size)
  )
    throw Error('题组参数无效')
  let s = seed
  const random = () =>
    (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  const t = generate(random),
    num = (n) => Math.floor(random() * n)
  const vals = Array.from({ length: size }, () => 10000 + num(90000))
  const at = [
    num(size / 5),
    Math.floor(size * 0.4) + num(size / 5),
    Math.floor(size * 0.8) + num(size / 5),
  ]
  const make = (i) => 'K' + String(i + 1).padStart(4, '0')
  const dates = [num(12) + 1, num(25) + 1],
    town = ['远山', '星桥', '松石'][num(3)]
  const seats = 100 + num(500)
  const rows = {
    logic: [0, 1, 2, 5, 6].map((i) => t[i]),
    rules: [
      t[3],
      t[4],
      [
        '排除与重复',
        '把「' +
          town +
          '站」去掉最后一个汉字，剩余部分连续重复三次，不要分隔符，返回字符串。',
        town.repeat(3),
      ],
      [
        '嵌套结构',
        '输出一个由布尔值真、空值和字符串“' + seats + '”按此顺序组成的数组。',
        [true, null, String(seats)],
      ],
    ],
    memory: [
      ...at.map((i) => [
        make(i),
        '找出 ' + make(i) + ' 的值，返回整数。',
        vals[i],
      ]),
      ['跨段汇总', '返回上述三个值之和。', at.reduce((a, i) => a + vals[i], 0)],
    ],
    facts: [
      ['地点', '会议在哪个城市举行？', null],
      ['日期', '会议是几月几日？以两个整数的数组回答。', dates],
      ['因果', '是否已确认天气导致延期？', null],
      ['人数', '若全部座位坐满，最多能坐多少人？', seats],
      t[7],
      t[9],
    ],
  }
  const context = {
    memory:
      '以下是编号和值的唯一对应表。\n' +
      vals.map((v, i) => make(i) + '=' + v).join(' ') +
      '\n',
    facts:
      '前三题仅依据这份虚构简报，未提供或无法判断的信息一律返回 null。简报写道「' +
      town +
      '论坛定于' +
      dates[0] +
      '月' +
      dates[1] +
      '日举行，场地设有' +
      seats +
      '个座位。主办方上周讨论过天气预案。」\n',
  }
  return { rows, context }
}
export function prepare(
  id,
  seed = 1 + Math.floor(Math.random() * 99999999),
  size = 600,
) {
  const { rows, context } = build(seed, size)
  const tests = selection(id).map((key) => {
    let prompts
    if (key === 'finger') prompts = generateChallenges().map((c) => c.prompt)
    else if (key === 'bird')
      prompts = [
        '请用纯 SVG 画一只侧身骑自行车的鹈鹕，长喙清晰，双脚踩踏板，翅膀扶车把，车轮与车架连接合理。使用 viewBox，禁止文字、外链、脚本和嵌入图片。只返回完整的 <svg> 源码。',
      ]
    else
      prompts = [
        (context[key] || '') +
          '按题号顺序只返回一个含 ' +
          rows[key].length +
          ' 项的合法 JSON 数组，不加解释、键名或代码围栏。\n' +
          rows[key].map((r, i) => i + 1 + '. ' + r[1]).join('\n'),
      ]
    return { key, prompts }
  })
  return { seed, size, id, tests }
}
export function grade(key, answers, seed, size, prompts = []) {
  const { rows } = build(seed, size)
  if (
    !Array.isArray(answers) ||
    answers.length !== (key === 'finger' ? 3 : 1) ||
    answers.some((a) => typeof a !== 'string' || !a.trim() || a.length > 200000)
  )
    throw Error('请填写完整回答，每条不超过 20 万字符')
  if (key === 'finger') {
    const outputs = answers.map((text, i) => ({
      text,
      expected_count: expectedCount(prompts[i]),
    }))
    const { bank, detector, version } = scoring()
    const r = analyzeSharedOutputs(outputs, bank, detector)
    if (r.used_outputs !== 3)
      throw Error(
        '需要三组有效数字，请检查第 ' +
          r.diagnostics
            .filter((d) => !d.accepted)
            .map((d) => d.index + 1)
            .join('、') +
          ' 组',
      )
    return {
      key,
      library: 'Dubias ' + version.sha.slice(0, 7),
      scope: 'closed-set',
      prediction: r.prediction,
      family: r.family_prediction_name,
      title: r.prediction ? '库内首选 · ' + r.prediction_name : '无法归因',
      reason: r.evidence.reason,
      status: r.evidence.label,
      expected: outputs.map((o) => o.expected_count),
      top: r.results.slice(0, 3).map((m) => [m.display_name, m.probability]),
      counts: r.diagnostics.map((d) => d.parsed_numbers),
    }
  }
  const raw = answers[0].trim()
  if (key === 'bird') {
    const svg = raw.match(/<svg\b[\s\S]*?<\/svg>/i)?.[0]
    if (!svg) throw Error('未找到完整 SVG，请检查输出截断')
    if (
      /<\s*(?:script|foreignObject|image|iframe|animate\w*|set|use\b[^>]*href\s*=\s*["'](?!#))|\bon\w+\s*=|@import|url\(\s*["']?(?:https?:|data:|\/\/)/i.test(
        svg,
      )
    )
      throw Error('绘图含不支持的外部内容或动态元素')
    return { key, svg, title: '待目视检查' }
  }
  if (!Object.hasOwn(rows, key)) throw Error('无效项目')
  const strict = raw.startsWith('[')
  let got
  try {
    got = JSON.parse(
      raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''),
    )
  } catch {}
  if (!Array.isArray(got) || got.length !== rows[key].length)
    throw Error('格式异常，需 ' + rows[key].length + ' 项 JSON 数组，未计分')
  const items = rows[key].map(([name, q, want], i) => ({
    name,
    q,
    want,
    got: got[i],
    ok: JSON.stringify(want) === JSON.stringify(got[i]),
  }))
  return {
    key,
    items,
    strict,
    score: Math.round((100 * items.filter((i) => i.ok).length) / items.length),
  }
}
function endpoint(url) {
  const u = new URL(url.trim())
  if (
    u.username ||
    u.password ||
    u.search ||
    u.hash ||
    !(
      u.protocol === 'https:' ||
      (u.protocol === 'http:' &&
        ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname))
    )
  )
    throw Error('请使用 HTTPS 或本机 HTTP 地址，不含凭据和查询参数')

  u.pathname = u.pathname.replace(/[/]+$/, '')
  return u
}
export async function listModels({ url, key }, signal) {
  const u = endpoint(url)
  u.pathname =
    u.pathname.replace(/[/]chat[/]completions$/, '').replace(/[/]$/, '') +
    '/models'
  const r = await fetch(u, {
    headers: key ? { Authorization: 'Bearer ' + key } : {},
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  })
  if (!r.ok)
    throw Error('读取模型列表失败（HTTP ' + r.status + '），可手填模型 ID')
  const j = await r.json()
  const ids = Array.isArray(j.data)
    ? j.data
        .map((m) => m?.id)
        .filter((id) => typeof id === 'string' && id.length < 256)
    : []
  if (!ids.length) throw Error('接口未提供模型列表，请手填模型 ID')
  return [...new Set(ids)].sort().slice(0, 1000)
}
export async function ask({ url, model, key }, prompt, signal) {
  if (!model?.trim() || !url?.trim()) throw Error('请配置接口地址和模型')
  const u = endpoint(url)
  if (!u.pathname.endsWith('/chat/completions'))
    u.pathname = u.pathname.replace(/\/$/, '') + '/chat/completions'
  const res = await fetch(u, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { Authorization: 'Bearer ' + key } : {}),
    },
    body: JSON.stringify({
      model: model.trim(),
      messages: [{ role: 'user', content: prompt }],
      stream: false,
    }),
    redirect: 'error',
    signal: AbortSignal.any([
      AbortSignal.timeout(150000),
      ...(signal ? [signal] : []),
    ]),
  })
  if (!res.ok) throw Error('接口返回 HTTP ' + res.status)
  const j = await res.json(),
    c = j.choices?.[0]
  if (c?.finish_reason === 'length') throw Error('模型输出已截断')
  if (typeof c?.message?.content !== 'string' || !c.message.content.trim())
    throw Error('未返回文本，请检查接口格式')
  return c.message.content
}
export async function auto(test, plan, config, signal) {
  const answers = [],
    start = Date.now()
  for (const p of test.prompts) answers.push(await ask(config, p, signal))
  return {
    ...grade(test.key, answers, plan.seed, plan.size, test.prompts),
    ms: Date.now() - start,
  }
}
const dir = new URL(
  process.env.AI_TEST_TEMP === '1'
    ? './.test-reports/' + process.pid + '/'
    : new URL('./', import.meta.url).pathname.includes('/Bianzhi.data/app-')
      ? '../reports/'
      : './reports/',
  import.meta.url,
)
export function save({ seed, size, id, label, mode, results }) {
  build(seed, size)
  if (
    !Array.isArray(results) ||
    !results.length ||
    results.some((r) => !selection(id).includes(r.key))
  )
    throw Error('无结果')
  const time = Date.now(),
    rid = time + '-' + crypto.randomUUID(),
    data = {
      time,
      rid,
      seed,
      size,
      id,
      label: String(label || '未命名').slice(0, 100),
      mode,
      results,
    }
  mkdirSync(dir, { recursive: true })
  writeFileSync(new URL(rid + '.json', dir), JSON.stringify(data))
  return data
}
export function history() {
  mkdirSync(dir, { recursive: true })
  return readdirSync(dir)
    .filter((f) => /^\d+-[\da-f-]+\.json$/.test(f))
    .sort()
    .reverse()
    .slice(0, 60)
    .flatMap((f) => {
      try {
        return [JSON.parse(readFileSync(new URL(f, dir)))]
      } catch {
        return []
      }
    })
}
