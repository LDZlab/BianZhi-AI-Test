import { library, update, preference } from './bank-store.js'
import { providers } from './catalog.js'
import http from 'node:http'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  prepare,
  grade,
  auto,
  listModels,
  save,
  history,
  names,
} from './engine.js'
import pkg from './package.json' with { type: 'json' }
const prefRoot = new URL(
  process.env.AI_TEST_TEMP === '1'
    ? './.test-reports/' + process.pid + '/'
    : import.meta.url.includes('/Bianzhi.data/app-')
      ? '../'
      : './',
  import.meta.url,
)
const prefsFile = new URL('settings.local.json', prefRoot)
function preferences() {
  try {
    const p = JSON.parse(readFileSync(prefsFile, 'utf8'))
    return { notify: p.notify === true, english: p.english === true }
  } catch {
    return { notify: false, english: false }
  }
}
const files = {
  '/language.js': ['web/language.js', 'text/javascript'],
  '/share.js': ['web/share.js', 'text/javascript'],
  '/': ['web/index.html', 'text/html'],
  '/app.js': ['web/app.js', 'text/javascript'],
  '/style.css': ['web/style.css', 'text/css'],
  '/icons.js': [
    'node_modules/lucide/dist/umd/lucide.min.js',
    'text/javascript',
  ],
}
export function start(port = 4386) {
  const server = http.createServer(async (req, res) => {
    const host = '127.0.0.1:' + server.address().port
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    )
    if (
      req.headers.host !== host ||
      (req.headers.origin && req.headers.origin !== 'http://' + host)
    ) {
      res.writeHead(403).end()
      return
    }
    if (req.method === 'GET' && Object.hasOwn(files, req.url)) {
      const [file, type] = files[req.url]
      res
        .writeHead(200, { 'Content-Type': type + ';charset=utf-8' })
        .end(readFileSync(new URL(file, import.meta.url)))
      return
    }
    if (
      req.method !== 'POST' ||
      req.headers['content-type'] !== 'application/json' ||
      req.headers['x-local'] !== '1'
    ) {
      res.writeHead(404).end()
      return
    }
    const controller = new AbortController()
    res.on('close', () => controller.abort())
    res.setHeader('Content-Type', 'application/json')
    try {
      let raw = ''
      req.setEncoding('utf8')
      for await (const c of req) {
        raw += c
        if (raw.length > 1500000) throw Error('请求过大')
      }
      const b = JSON.parse(raw)
      let data
      switch (req.url) {
        case '/prefs': {
          data = preferences()
          for (const k of ['notify', 'english'])
            if (typeof b[k] === 'boolean') data[k] = b[k]
          mkdirSync(prefRoot, { recursive: true })
          writeFileSync(prefsFile, JSON.stringify(data))
          break
        }
        case '/version': {
          const r = await fetch(
            'https://api.github.com/repos/aumbachandersjesus-prog/BianZhi-AI-Test/releases/latest',
            { redirect: 'error', signal: AbortSignal.timeout(12000) },
          )
          if (!r.ok) throw Error('GitHub HTTP ' + r.status)
          const latest = (await r.json()).tag_name
          if (!/^v[0-9]+[.][0-9]+[.][0-9]+$/.test(latest))
            throw Error('Unexpected release format')
          data = { latest, current: pkg.version }
          break
        }
        case '/info':
          data = {
            version: pkg.version,
            prefs: preferences(),
            providers,
            ...library(),
            names,
            reports: history(),
            mcpPath: new URL('./mcp.js', import.meta.url).href,
            command: process.execPath,
            script: fileURLToPath(new URL('./mcp.js', import.meta.url)),
          }
          break
        case '/bank/update':
          data = await update(b.action)
          break
        case '/bank/preference':
          data = preference(b.auto)
          break
        case '/models':
          data = await listModels(b, controller.signal)
          break
        case '/plan':
          data = prepare(b.id, b.seed, b.size)
          break
        case '/grade':
          data = grade(b.key, b.answers, b.seed, b.size, b.prompts)
          break
        case '/run': {
          const t = prepare(b.key, b.seed, b.size).tests[0]
          data = await auto(t, b, b.config, controller.signal)
          break
        }
        case '/save':
          data = save(b)
          break
        default:
          throw Error('未知操作')
      }
      res.end(JSON.stringify(data))
    } catch (e) {
      res.writeHead(400).end(
        JSON.stringify({
          error:
            e.name === 'TimeoutError'
              ? '请求超时'
              : e.message === 'fetch failed'
                ? '连接失败，请检查地址与网络'
                : e.message.slice(0, 180),
        }),
      )
    }
  })
  return new Promise((resolve, reject) =>
    server
      .once('error', reject)
      .listen(port, '127.0.0.1', () => resolve(server)),
  )
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  start()
    .then(() => console.log('AI TEST  http://127.0.0.1:4386'))
    .catch((e) => {
      console.error(
        e.code === 'EADDRINUSE'
          ? '端口已占用，请检查 http://127.0.0.1:4386'
          : e.message,
      )
      process.exitCode = 1
    })
