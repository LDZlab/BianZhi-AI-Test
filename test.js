import assert from 'node:assert/strict'
import { chromium } from 'playwright'
process.env.AI_TEST_TEMP = '1'
const { start } = await import('./server.js')
const { grade } = await import('./engine.js')
import http from 'node:http'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
const client = new Client({ name: 'test', version: '1' })
await client.connect(
  new StdioClientTransport({ command: process.execPath, args: ['mcp.js'] }),
)
assert.equal((await client.listTools()).tools.length, 6)
const catalog = JSON.parse(
  (await client.callTool({ name: 'model_coverage', arguments: {} })).content[0]
    .text,
)
assert.equal(catalog.providers.length, 14)
assert.equal(catalog.models.length, 90)
assert.ok(
  (
    await client.callTool({ name: 'get_prompts', arguments: { id: 'logic' } })
  ).content[0].text.includes('prompts'),
)
await client.close()
const mock = http.createServer(async (req, res) => {
  if (req.url === '/v1/models' && req.method === 'GET') {
    assert.equal(req.headers.authorization, 'Bearer mock-secret')
    res.end(JSON.stringify({ data: [{ id: 'mock' }, { id: 'mock2' }] }))
    return
  }
  let s = ''
  for await (const b of req) s += b
  const p = JSON.parse(s).messages[0].content
  const n = p.match(/含 (\d+) 项/)?.[1]
  const content = n
    ? JSON.stringify(Array(+n).fill(0))
    : p.includes('SVG')
      ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12"><circle r="5"/></svg>'
      : Array.from(
          { length: 320 },
          () => Math.floor(Math.random() * 355) + 1,
        ).join(',')
  res.end(JSON.stringify({ choices: [{ message: { content } }] }))
})
await new Promise((r) => mock.listen(0, '127.0.0.1', r))
const server = await start(0),
  browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'msedge' : undefined,
  })
try {
  const page = await browser.newPage({ viewport: { width: 1250, height: 940 } })
  page.setDefaultTimeout(4500)
  page.on('pageerror', console.error)
  page.on('console', (m) => console.log(m.text()))
  await page.goto('http://127.0.0.1:' + server.address().port)
  await page.waitForSelector('.card')
  if (process.env.UPDATE_PREVIEW)
    await page.screenshot({ path: 'docs/screenshots/dashboard.png' })
  await page.setViewportSize({ width: 385, height: 820 })
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
  await page.click('#logicCard')
  await page.fill('#a0', '[0,0,0,0,0]')
  await page.click('#next')
  await page.click('#poster')
  assert.equal(await page.isChecked('#reveal'), false)
  const image = await page
    .locator('#posterCanvas')
    .evaluate((c) => c.toDataURL())
  await page.check('#reveal')
  assert.notEqual(
    await page.locator('#posterCanvas').evaluate((c) => c.toDataURL()),
    image,
  )
  await page.uncheck('#reveal')
  const save = page.waitForEvent('download')
  await page.click('#savePNG')
  assert.ok((await save).suggestedFilename().endsWith('.png'))
  await page.click('#repeat')
  await page.waitForSelector('#a0')
  await page.fill('#tag', 'Retest')
  await page.fill('#a0', '[1,2,3,4,5]')
  await page.click('#next')
  await page.waitForSelector('#export')
  await page.click('#close')
  await page.click('#api')
  await page.fill('#url', 'http://127.0.0.1:' + mock.address().port + '/v1')
  await page.fill('#key', 'mock-secret')
  await page.click('#getModels')
  await page.selectOption('#modelChoices', 'mock')
  assert.equal(await page.inputValue('#model'), 'mock')
  await page.click('#use')
  await page.click('#go')
  await page.waitForSelector('#export')
  assert.equal(await page.locator('.ring').innerText(), '0%')
  assert.equal(await page.locator('dialog .bad').count(), 19)
  assert(await page.locator('#bird').evaluate((i) => i.naturalWidth > 0))
  await page.click('#close')
  await page.click('nav [data-nav=logs]')
  await page.waitForSelector('#bars')
  await page.fill('#search', 'mock')
  assert.equal(await page.locator('#records .entry:visible').count(), 1)
  await page.fill('#search', 'Retest')
  await page.fill('#search', '')
  await page.selectOption('#groups', {
    index: (await page.locator('#groups option').count()) - 1,
  })
  const choices = await page.locator('#groups option').count()
  for (let i = 0; i < choices && !(await page.isVisible('#compare')); i++)
    await page.selectOption('#groups', { index: i })
  await page.click('#compare')
  await page.waitForSelector('#posterCanvas')
  await page.click('#close')
  await page.click('nav [data-nav=mcp]')
  assert.ok((await page.locator('#configText').innerText()).includes('mcp.js'))
  assert.equal(await page.locator('#clients button').count(), 14)
  for (const btn of (await page.locator('#clients button').all()).slice(1)) {
    await btn.click()
    const obj = JSON.parse(await page.innerText('#configText'))
    assert.ok(
      (obj.mcpServers || obj.servers).ai_test.args[0].endsWith('mcp.js'),
    )
  }
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
  await page.click('nav [data-nav=coverage]')
  assert.equal(await page.locator('#families article').count(), 14)
  assert.equal(await page.locator('#bankList code').count(), 90)
  await page.check('#autoBank')
  await page.waitForFunction(
    () => !document.getElementById('autoBank').disabled,
  )
  await page.uncheck('#autoBank')
  await page.waitForFunction(
    () => !document.getElementById('autoBank').disabled,
  )
  assert.equal(await page.isVisible('#rollback'), false)
  await page.click('#bankTitle')
  for (const [q, n] of Object.entries({
    Gemini: 12,
    Grok: 3,
    DeepSeek: 8,
    千问: 6,
    Kimi: 4,
    GLM: 5,
    豆包: 3,
  })) {
    await page.fill('#bankSearch', q)
    assert.equal(await page.locator('#bankList code').count(), n, q)
  }
  await page.fill('#bankSearch', '')
  await page.click('#bankTitle')
  await page.fill('#familySearch', 'DeepSeek')
  await page.click('#families button')
  assert.equal(await page.inputValue('#url'), 'https://api.deepseek.com')
  assert.equal(await page.inputValue('#key'), '')
  await page.fill('#key', 'another-key')
  await page.selectOption('#provider', 'https://api.anthropic.com/v1')
  assert.equal(await page.inputValue('#key'), '')
  await page.click('#close')
  await page.fill('#familySearch', '')
  await page.setViewportSize({ width: 1220, height: 850 })
  if (process.env.UPDATE_PREVIEW) {
    await page.screenshot({ path: 'dist/models.png' })
    await page.click('nav [data-nav=mcp]')
    await page.screenshot({ path: 'dist/mcp-preview.png' })
  }
  assert.throws(() => grade('bird', ['<svg><script></script></svg>'], 1, 600))
  await page.click('nav [data-nav=home]')
  page.once('dialog', (d) => d.accept())
  await page.click('#language')
  await page.waitForSelector('html[lang=en] .card')
  assert.equal(await page.locator('#logicCard h3').innerText(), 'Logic & code')
  await page.click('#logicCard')
  await page.waitForSelector('#a0')
  assert.ok((await page.inputValue('#p0')).includes('JSON'))
  await page.click('#close')
  await page.click('#language')
  await page.waitForSelector('html[lang=zh-CN] .card')
  console.log('OK')
} finally {
  await browser.close()
  server.close()
  mock.close()
}
