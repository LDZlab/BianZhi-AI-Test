import { start } from './server.js'
import { execFile } from 'node:child_process'
let port = 4386
for (;;) {
  const url = 'http://127.0.0.1:' + port
  try {
    await start(port)
    console.log('Bianzhi AI Test   ' + url + '   Ctrl+C to stop')
  } catch (e) {
    if (e.code !== 'EADDRINUSE' || port >= 4395) throw e
    const running = await fetch(url + '/info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Local': '1' },
      body: '{}',
      signal: AbortSignal.timeout(1400),
      redirect: 'error',
    })
      .then((r) => r.json())
      .catch(() => null)
    if (running?.mcpPath !== new URL('./mcp.js', import.meta.url).href) {
      port++
      continue
    }
    console.log('Already running at ' + url)
  }
  if (!process.env.AI_TEST_NO_BROWSER) {
    const opener =
      { win32: 'explorer.exe', darwin: 'open' }[process.platform] || 'xdg-open'
    execFile(opener, [url], () => {})
  }
  break
}
