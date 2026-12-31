const $ = (id) => document.getElementById(id),
  esc = (x) =>
    String(x).replace(/[<>&"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
  draw = () => lucide.createIcons()
let info,
  mode = '手动',
  config = { url: 'https://api.openai.com/v1', model: '', key: '' },
  size = 600,
  label = '',
  ctrl
const title = (k) => translated(info.names[k] || '全套检测')
const bar = (n) =>
  '<div class="barline"><div style="width:' + Number(n) + '%"></div></div>'
async function post(path, data = {}, signal) {
  const r = await fetch('/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Local': '1' },
    body: JSON.stringify(data),
    signal,
  })
  const j = await r.json()
  if (!r.ok) throw Error(j.error)
  return j
}
function show(t, h) {
  $('title').textContent = t
  $('body').innerHTML = h + '<p id="warning"></p>'
  if (!$('modal').open) $('modal').showModal()
  $('modal').scrollTop = 0
  draw()
}
window.onunhandledrejection = (e) => {
  if (e.reason.name !== 'AbortError') {
    if ($('modal').open) $('warning').textContent = e.reason.message
    else alert(e.reason.message)
  }
}
function closeBox() {
  ctrl?.abort()
  $('modal').close()
}
$('close').onclick = closeBox
$('modal').oncancel = closeBox
function change(m) {
  mode = m
  $('manual').classList.toggle('active', m === '手动')
  $('api').classList.toggle('active', m === 'API')
  $('hint').textContent =
    m === '手动'
      ? '复制提示词，在新对话中测试并粘贴回答。'
      : '模型 ' + config.model + ' · 指纹 3 次请求，其余每项 1 次，可能计费。'
  $('go').lastChild.textContent = m === '手动' ? '一键检测' : '一键检测 · 8 次'
}
$('manual').onclick = () => change('手动')
$('api').onclick = () => (config.model ? change('API') : settings())
function settings(initial = config.url) {
  show(
    'API 与检测设置',
    '<p>支持 OpenAI 兼容 Chat Completions。请使用可信接口，密钥仅在当前页面内存中使用，刷新后清空。</p><label>服务商预设</label><select id="provider"></select><label>接口地址 · Base URL</label><input id="url"><label>API Key · 本机可留空</label><input type="password" id="key" autocomplete="off"><div class="row"><label>模型 ID</label><button id="getModels">读取模型列表</button></div><small id="listStatus">可手动输入。读取时会向上方地址发送密钥。</small><select id="modelChoices" hidden></select><input id="model" placeholder="输入模型 ID 或接入点 ID"><label>长文检索长度</label><select id="size">' +
      [120, 600, 1800]
        .map((n) => '<option value="' + n + '">' + n + ' 条记录</option>')
        .join('') +
      '</select><div class="row"><button id="only">仅应用长度</button><button id="use" class="primary">使用 API 自动测试</button></div>',
  )
  for (const k in config) $(k).value = config[k]
  providerSettings(initial)
  $('size').value = size
  $('only').onclick = () => {
    size = +$('size').value
    closeBox()
  }
  $('use').onclick = () => {
    if (!$('model').value.trim() || !$('url').value.trim())
      return ($('warning').textContent = '请填写地址和模型')
    for (const k in config) config[k] = $(k).value.trim()
    size = +$('size').value
    change('API')
    closeBox()
  }
}
$('setup').onclick = () => settings()
$('method').onclick = () =>
  show(
    '检测说明',
    '<p>全套含 3 组指纹挑战、1 次 SVG 绘图和 19 道客观题。手动逐项提交，API 自动串行发送。指纹和绘图单独展示，错误不计分。</p><p>在历史对比里打开基线，选择同题复测。保持系统提示、工具和推理档位一致，重复多轮。指纹每次重新采样。分差不能证明换模。</p><p>报告含作答内容，保存在本机 reports 目录。</p><details><summary>Dubias 本地候选库</summary>' +
      esc(info.models.join(' · ')) +
      '</details>',
  )
function manual(t, p, step, signal) {
  return new Promise((resolve) => {
    const { key, prompts } = t
    show(
      title(key) + '　' + step,
      bar((100 * (p.tests.indexOf(t) + 1)) / p.tests.length) +
        (key === 'finger'
          ? '<p>Dubias 使用三道随机语言的数字题，请勿翻译或改写。每题单独新建对话，禁用工具。</p>'
          : '') +
        '<p>题组 #' +
        p.seed +
        ' · 每段提示词请发送到独立的新对话。</p><input id="tag" placeholder="模型或渠道名称（可选）" maxlength="80">' +
        prompts
          .map(
            (s, i) =>
              '<div class="row"><b>提示词 ' +
              (i + 1) +
              '</b><button id="c' +
              i +
              '">复制提示词</button></div><textarea aria-label="提示词" readonly id="p' +
              i +
              '">' +
              esc(s) +
              '</textarea><textarea aria-label="模型回答" id="a' +
              i +
              '" placeholder="粘贴完整回答"></textarea>',
          )
          .join('') +
        '<div class="row">' +
        (p.id === 'all'
          ? '<button id="skip">跳过此项</button>'
          : '<small>本机评分</small>') +
        '<button class="primary" id="next">提交评分</button></div>',
    )
    $('tag').value = label
    prompts.forEach(
      (s, i) =>
        ($('c' + i).onclick = async () => {
          try {
            await navigator.clipboard.writeText(s)
            $('c' + i).textContent = '已复制'
          } catch {
            $('p' + i).select()
            $('warning').textContent = '请按 Ctrl+C'
          }
        }),
    )
    if ($('skip')) $('skip').onclick = () => resolve({ key, error: '已跳过' })
    $('next').onclick = async () => {
      label = $('tag').value.trim()
      $('next').disabled = true
      try {
        resolve(
          await post(
            'grade',
            {
              key,
              answers: prompts.map((_, i) => $('a' + i).value),
              prompts,
              seed: p.seed,
              size: p.size,
            },
            signal,
          ),
        )
      } finally {
        if (!signal.aborted && $('next')) $('next').disabled = false
      }
    }
  })
}
const summary = (t) => t.error || t.title || t.score + ' 分'
async function begin(id, seed, length = size) {
  ctrl?.abort()
  ctrl = new AbortController()
  const signal = ctrl.signal,
    p = await post('plan', { id, seed, size: length }, signal),
    results = []
  for (const t of p.tests) {
    const step = results.length + 1 + ' / ' + p.tests.length
    if (mode === '手动') results.push(await manual(t, p, step, signal))
    else {
      show(
        '正在检测 · ' + config.model,
        '<p>' +
          title(t.key) +
          '　' +
          step +
          '</p>' +
          bar((results.length * 100) / p.tests.length) +
          '<p>单次请求最长等待 150 秒，关闭窗口可停止后续请求。</p>' +
          results
            .map(
              (r) => '<div>' + title(r.key) + '　' + esc(summary(r)) + '</div>',
            )
            .join(''),
      )
      try {
        results.push(
          await post(
            'run',
            { key: t.key, seed: p.seed, size: p.size, config },
            signal,
          ),
        )
      } catch (e) {
        if (signal.aborted) return
        results.push({ key: t.key, error: e.message })
      }
    }
  }
  const r = await post(
    'save',
    {
      id,
      seed: p.seed,
      size: p.size,
      label: mode === 'API' ? config.model : label || '手动测试',
      mode,
      results,
    },
    signal,
  )
  info.reports.unshift(r)
  info.reports.length = Math.min(60, info.reports.length)
  render()
  report(r)
}
function detail(t) {
  if (t.error) return '<p class="bad">' + esc(t.error) + ' · 未计分</p>'
  if (t.key === 'finger') {
    const old = !t.library
    const rows = old ? t.top.concat([['未知来源', t.unknown]]) : t.top
    return (
      '<small>' +
      esc(old ? 'ModelTrace · 历史记录' : t.library + ' · ' + t.status) +
      '</small><h3>' +
      esc(t.title) +
      '</h3>' +
      rows
        .map(
          ([name, v], i) =>
            '<div class="row">' +
            esc(name) +
            '<b>' +
            (Number.isFinite(v)
              ? (100 * v).toFixed(2) + '%'
              : '第 ' + (i + 1) + ' 名') +
            '</b></div>' +
            (Number.isFinite(v) ? bar(v * 100) : ''),
        )
        .join('') +
      '<p>' +
      esc(t.reason) +
      '</p>' +
      (!old
        ? '<p>只比较库内候选，无法排除未收录的模型。排名不能证明身份或能力变化。</p>'
        : '') +
      '<small>有效数字 ' +
      t.counts.join(' / ') +
      '</small>'
    )
  }
  if (t.key === 'bird')
    return (
      '<img id="bird" alt="未能渲染，请检查 SVG 语法"><p>检查鸟喙、车轮、脚踏和车把的连接。</p><details><summary>查看源码</summary><pre>' +
      esc(t.svg) +
      '</pre></details>'
    )
  return (
    bar(t.score) +
    '<p>' +
    t.items.filter((i) => i.ok).length +
    ' / ' +
    t.items.length +
    ' 正确' +
    (t.strict ? '' : ' · 含代码围栏') +
    '</p>' +
    t.items
      .map(
        (i) =>
          '<details><summary class="' +
          (i.ok ? 'good' : 'bad') +
          '">' +
          (i.ok ? '✓ ' : '× ') +
          esc(i.name) +
          '</summary>' +
          esc(i.q) +
          '<p>收到 ' +
          esc(JSON.stringify(i.got)) +
          '　参考 ' +
          esc(JSON.stringify(i.want)) +
          '</p></details>',
      )
      .join('')
  )
}
function report(r) {
  show(
    title(r.id) + '报告',
    overview(r) +
      '<p>' +
      esc(r.label) +
      ' · ' +
      esc(r.mode) +
      ' · #' +
      r.seed +
      ' · ' +
      r.size +
      ' 条记录</p><div class="row"><button id="repeat">同题复测 · ' +
      (mode === 'API'
        ? 'API ' + (r.id === 'all' ? 8 : r.id === 'finger' ? 3 : 1) + ' 次'
        : '手动') +
      '</button><button id="export">导出 JSON</button><button class="primary" id="poster">分享海报</button></div><div id="sharePanel" hidden></div>' +
      r.results
        .map(
          (t) =>
            '<div class="panel"><div class="row"><h3>' +
            title(t.key) +
            '</h3><b>' +
            (t.score == null ? '' : t.score + ' 分') +
            '</b></div>' +
            detail(t) +
            (t.ms
              ? '<small>耗时 ' + (t.ms / 1000).toFixed(1) + ' 秒</small>'
              : '') +
            '</div>',
        )
        .join(''),
  )
  $('body').insertAdjacentHTML(
    'beforeend',
    '<div class="support"><span>辨智对你有帮助吗？欢迎在 GitHub 点亮 Star。</span><a target="_blank" rel="noopener noreferrer" class="repo" href="https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test">☆ GitHub</a></div>',
  )
  $('poster').onclick = () => openPoster(r)
  if ($('bird'))
    $('bird').src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(r.results.find((t) => t.svg).svg)
  $('repeat').onclick = () => begin(r.id, r.seed, r.size)
  $('export').onclick = () => {
    const a = document.createElement('a')
    a.download = 'AI-Test-' + r.time + '.json'
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' }),
    )
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
  }
}
function render() {
  const rows = info.reports
  for (const x of ['recent', 'records']) {
    $(x).innerHTML =
      rows
        .slice(0, x === 'recent' ? 3 : 60)
        .map(
          (r, i) =>
            '<button class="entry" data-r="' +
            i +
            '"><span>' +
            esc(r.label) +
            ' · ' +
            title(r.id) +
            '<small>' +
            new Date(r.time).toLocaleString() +
            '　#' +
            r.seed +
            '　' +
            esc(r.mode) +
            '</small></span><b>' +
            esc(
              r.results.length === 1
                ? summary(r.results[0])
                : r.results.filter((t) => !t.error).length + ' / 6 项完成',
            ) +
            '</b> ›</button>',
        )
        .join('') ||
      '<div class="panel empty"><i data-lucide="history"></i>完成首次检测后，可在这里查看报告和复测。</div>'
  }
  document
    .querySelectorAll('[data-r]')
    .forEach((b) => (b.onclick = () => report(rows[b.dataset.r])))
  const match = (r) =>
    [r.label, title(r.id), r.seed, r.mode]
      .join(' ')
      .toLowerCase()
      .includes($('search').value.trim().toLowerCase())
  document
    .querySelectorAll('#records .entry')
    .forEach((b) => (b.hidden = !match(rows[b.dataset.r])))
  const groups = new Map()
  for (const r of rows.filter(match))
    for (const t of r.results)
      if (Number.isFinite(t.score)) {
        const key = title(t.key) + ' · #' + r.seed + ' · ' + r.size + ' 条记录'
        if (!groups.has(key)) groups.set(key, [])
        groups.get(key).push([r.label, t.score, r.time, r, t])
      }
  draw()
  $('graph').innerHTML =
    '<div class="panel"><h3>同题成绩对比</h3>' +
    (groups.size
      ? '<select id="groups">' +
        [...groups.keys()]
          .map((k) => '<option value="' + esc(k) + '">' + esc(k) + '</option>')
          .join('') +
        '</select><div id="bars"></div><button id="compare" hidden>导出同题对比图</button>'
      : '<p>完成客观题后，在报告中点击同题复测以比较表现。</p>') +
    '</div>'
  if (groups.size) {
    $('groups').onchange = () => {
      const comparison = groups.get($('groups').value)
      $('compare').hidden = comparison.length < 2
      $('compare').onclick = () => comparisonPoster(comparison)
      $('bars').innerHTML = groups
        .get($('groups').value)
        .map(
          ([l, s, d]) =>
            '<div class="row">' +
            esc(l) +
            ' · ' +
            new Date(d).toLocaleString() +
            '<b>' +
            s +
            ' 分</b></div>' +
            bar(s),
        )
        .join('')
    }
    $('groups').onchange()
  }
}
async function reload() {
  info = await post('info')
  if (!$('clients').children.length) initClients()
  refreshBank(info)
  render()
}
$('refresh').onclick = reload
$('search').oninput = render
document.querySelectorAll('[data-nav]').forEach(
  (b) =>
    (b.onclick = () => {
      const id = b.dataset.nav
      for (const k of ['home', 'logs', 'coverage', 'mcp'])
        $(k).hidden = k !== id
      document
        .querySelectorAll('nav button')
        .forEach((x) => x.classList.toggle('active', x.dataset.nav === id))
      if (id === 'logs' || id === 'coverage') reload()
      window.scrollTo(0, 0)
    }),
)
$('go').onclick = () => begin('all')
async function init() {
  await reload()
  setLanguage(info.prefs.english)
  const cards = [
    [
      'fingerprint',
      '覆盖 Gemini、Grok、豆包等 ' + info.families.length + ' 个系列',
      info.models.length + ' 个候选',
      '#008c79',
      '#dbf7ef',
    ],
    ['bird', '生成 SVG，观察构图与空间关系', '视觉评估', '#5369cf', '#e8edff'],
    [
      'square-code',
      '组合计数、队列操作与代码追踪',
      '5 道题',
      '#8854ca',
      '#f2eaff',
    ],
    ['list-checks', '验证格式、排序和多重约束', '4 道题', '#ab6314', '#fff0da'],
    [
      'text-search',
      '提取分散信息，验证跨段计算',
      '4 道题',
      '#1779bc',
      '#e2f3ff',
    ],
    [
      'shield-check',
      '检查证据不足时是否编造答案',
      '6 道题',
      '#c3526b',
      '#ffe9ee',
    ],
  ]
  Object.keys(info.names).forEach((key, i) => {
    const [icon, desc, tag, ink, bg] = cards[i],
      b = document.createElement('button')
    b.className = 'card'
    b.id = key + 'Card'
    b.onclick = () => begin(key)
    b.style.setProperty('--accent', ink)
    b.style.setProperty('--tint', bg)
    b.innerHTML =
      '<div class="row"><span class="badge" style="--ink:' +
      ink +
      ';--bg:' +
      bg +
      '"><i data-lucide="' +
      icon +
      '"></i></span><small>' +
      tag +
      '</small><i data-lucide="arrow-up-right"></i></div><h3>' +
      title(key) +
      '</h3><p>' +
      desc +
      '</p>'
    $('cards').append(b)
  })
  change('手动')
  draw()
  if (info.update.auto) runUpdate('auto')
  if (info.prefs.notify) checkVersion(false)
}
window.addEventListener('DOMContentLoaded', init)
function overview(r) {
  const scored = r.results.filter((t) => t.items)
  if (!scored.length) return ''
  const items = scored.flatMap((t) => t.items),
    hits = items.filter((i) => i.ok).length
  const ratio = Math.round((100 * hits) / items.length)
  return (
    '<div class="summary"><div class="ring" style="--n:' +
    ratio +
    '%"><strong>' +
    ratio +
    '%</strong></div><div><h3>客观题正确率</h3><span>答对 ' +
    hits +
    ' / ' +
    items.length +
    ' 题 · 仅统计有效回答</span></div></div>'
  )
}
function paint() {
  const c = $('art'),
    w = c.clientWidth,
    h = c.clientHeight
  if (!w) return
  c.width = w * 2
  c.height = h * 2
  const g = c.getContext('2d')
  g.scale(2, 2)
  g.translate(w * (w < 600 ? 0.87 : 0.77), h * (w < 600 ? 0.34 : 0.5))
  const scale = Math.min(w / 900, 1)
  g.scale(scale, scale)
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 95; i++) {
    const u = i / 94
    g.strokeStyle = 'rgba(103,179,255,' + (0.07 + u * 0.12) + ')'
    g.beginPath()
    for (let j = 0; j <= 160; j++) {
      const a = (j * Math.PI) / 80,
        rad = 94 + 14 * Math.sin(3 * a + u * 4) + 9 * Math.cos(2 * a - u * 4)
      const x = (rad + 70) * Math.cos(a),
        y = rad * Math.sin(a) * (0.46 + 0.48 * Math.cos(u * 3.2))
      const d = u * 2.7 - 1.5
      g.lineTo(
        x * Math.cos(d) - y * Math.sin(d),
        0.78 * (x * Math.sin(d) + y * Math.cos(d)),
      )
    }
    g.stroke()
  }
  for (let i = 0; i < 240; i++) {
    const x = Math.sin(i * 48) * 350,
      y = Math.cos(i * 123) * 150
    g.fillStyle = 'rgba(170,210,255,' + (0.15 + (0.45 * (i % 9)) / 9) + ')'
    g.beginPath()
    g.arc(x, y, i % 12 === 0 ? 1.4 : 0.65, 0, 7)
    g.fill()
  }
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = '#98dbff44'
    g.beginPath()
    g.ellipse(0, 0, 215 + i * 68, 78 + i * 22, -0.27, 0, 7)
    g.stroke()
  }
}
new ResizeObserver(paint).observe($('art'))

const clients = [
  ['Codex', '在用户目录的 .codex/config.toml 添加以下 TOML 配置。', 'toml'],
  [
    'Claude Desktop',
    '桌面端打开设置 → 开发者 → 编辑配置，合并到 claude_desktop_config.json。Windows 通常位于 %APPDATA% 的 Claude 目录。',
  ],
  [
    'Claude Code',
    '在项目根目录的 .mcp.json 合并以下配置。重新打开项目后确认信任，使用 /mcp 检查。',
    'stdio',
  ],
  ['Gemini CLI', '合并到用户目录 .gemini/settings.json，使用 /mcp 检查工具。'],
  [
    'Antigravity',
    '在 MCP Servers 打开配置文件路径，将配置合并到 mcp_config.json。新版默认使用 ~/.gemini/config/mcp_config.json，以客户端显示的位置为准。',
  ],
  ['Cursor', '在项目 .cursor/mcp.json 或客户端 MCP 设置中添加服务器。'],
  [
    'VS Code',
    '适用于 .vscode/mcp.json 的 servers 格式。使用原生 Copilot 配置时请选择 GitHub Copilot。',
    'vscode',
  ],
  [
    'GitHub Copilot',
    '使用用户目录 .copilot/mcp-config.json 的 mcpServers 配置。',
    'stdio',
  ],
  [
    'TRAE',
    '在 MCP Servers 管理中选择添加 → 手动添加，或将 JSON 合并到项目 .trae/mcp.json。',
  ],
  [
    '腾讯 CodeBuddy',
    '打开 MCP 管理页添加自定义服务。若界面要求单独字段，展开下方命令与参数。',
  ],
  ['Qwen Code', '在用户目录 .qwen/settings.json 合并配置后重新启动。'],
  [
    'Kimi Code CLI',
    '在 /mcp-config 中查看配置路径，合并到 mcp.json。新版默认目录为 ~/.kimi-code。',
  ],
  [
    'Cherry Studio',
    '在设置 → MCP 服务器中添加 STDIO 服务。可使用 JSON 导入，或按下方命令和参数分项填写。',
  ],
  [
    '通用 stdio',
    '适用于支持本地命令的其他客户端。若不支持 JSON 导入，请展开手动填写。',
  ],
]
function initClients() {
  const entry = { command: info.command, args: [info.script] }
  $('fields').textContent =
    (english ? 'Command  ' : '命令　') +
    info.command +
    (english ? '\nArgument  ' : '\n参数　') +
    info.script
  const select = (i) => {
    const [name, help, type] = clients[i]
    $('clientTitle').textContent = name
    $('clientHelp').textContent = english
      ? [
          'Add the TOML below to ~/.codex/config.toml.',
          'Under Settings → Developer, edit claude_desktop_config.json.',
          'Merge into .mcp.json at the project root and check /mcp.',
          'Merge into ~/.gemini/settings.json and check /mcp.',
          'Open MCP Servers and copy the path to mcp_config.json. Merge the following JSON there.',
          'Merge into .cursor/mcp.json or add the server in MCP settings.',
          'Use .vscode/mcp.json for the servers format. For native Copilot configuration select GitHub Copilot.',
          'Use ~/.copilot/mcp-config.json.',
          'Add a custom server in MCP Servers or merge into .trae/mcp.json.',
          'Add a custom server in MCP settings. Expand the fields below if needed.',
          'Merge into ~/.qwen/settings.json and restart.',
          'Check /mcp-config and merge into mcp.json.',
          'Add a stdio server in MCP settings or import the JSON below.',
          'For clients without JSON import, use the command and argument below.',
        ][i]
      : help
    $('configText').textContent =
      type === 'toml'
        ? [
            '[mcp_servers.ai_test]',
            'command = ' + JSON.stringify(info.command),
            'args = [' + JSON.stringify(info.script) + ']',
            'env_vars = ["AI_BASE_URL", "AI_MODEL", "AI_API_KEY"]',
          ].join('\n')
        : JSON.stringify(
            {
              [type === 'vscode' ? 'servers' : 'mcpServers']: {
                ai_test: type ? { type: 'stdio', ...entry } : entry,
              },
            },
            null,
            2,
          )
    Array.from($('clients').children).forEach((b, j) =>
      b.setAttribute('aria-pressed', i === j),
    )
    $('copyConfig').textContent = '复制配置'
  }
  $('clients').replaceChildren(
    ...clients.map(([name], i) => {
      const b = document.createElement('button')
      b.textContent = name
      b.onclick = () => select(i)
      return b
    }),
  )
  select(0)
  $('copyConfig').onclick = async () => {
    await navigator.clipboard.writeText($('configText').textContent)
    $('copyConfig').textContent = '已复制'
  }
}
function initCoverage() {
  const matches = (p) =>
    info.families.find((f) => f.id === p.bankId)?.labels || []
  $('bankTitle').textContent =
    'Dubias · ' +
    info.families.length +
    ' 个系列 / ' +
    info.models.length +
    ' 个标签 · 展开查看全部型号'
  $('bankList').innerHTML =
    '<p>库内相对排名不包含未知模型。标签来自上游样本，不保证对应在售型号或 API ID。Seed 为字节跳动模型，不能代表全部豆包版本。</p><input type="search" id="bankSearch" placeholder="筛选全部指纹，例如 豆包、Qwen、MiMo"><div id="bankRows"></div>'
  $('bankSearch').oninput = () => {
    const q = $('bankSearch').value.trim().toLowerCase()
    $('bankRows').innerHTML =
      info.families
        .map((f) => {
          const tags = f.labels.filter((l) =>
            (
              f.name +
              ' ' +
              f.id +
              ' ' +
              l +
              (f.id === 'seed' ? ' doubao' : '') +
              ' ' +
              info.providers.find((p) => p.bankId === f.id)?.family
            )
              .toLowerCase()
              .includes(q),
          )
          return tags.length
            ? '<h4>' +
                esc(f.name) +
                ' · ' +
                tags.length +
                ' 个标签</h4>' +
                tags.map((l) => '<code>' + esc(l) + '</code>').join('')
            : ''
        })
        .join('') || '<p>当前指纹库未收录</p>'
  }
  $('bankSearch').oninput()
  $('custom').onclick = () => settings('')
  $('familySearch').oninput = () => {
    const term = $('familySearch').value.trim().toLowerCase()
    $('families').replaceChildren()
    for (const p of info.providers) {
      const ids = matches(p)
      if (
        ![p.family, p.platform, p.url, ...ids]
          .join(' ')
          .toLowerCase()
          .includes(term)
      )
        continue
      const el = document.createElement('article')
      el.innerHTML =
        '<small>' +
        esc(p.platform) +
        '</small><h3>' +
        esc(p.family) +
        '</h3><p class="good">手动测试 · API 预设</p><div>' +
        (ids.length
          ? '<details><summary>指纹库收录 ' +
            ids.length +
            ' 个标签</summary>' +
            ids.map(esc).join('<br>') +
            '</details>'
          : '指纹库未按此平台单独收录') +
        '</div><button>配置 API</button>'
      el.querySelector('button').onclick = () => settings(p.url)
      $('families').append(el)
    }
    if (!$('families').children.length)
      $('families').textContent = '未找到预设。可手动测试或配置兼容接口。'
  }
  $('familySearch').oninput()
}
function providerSettings(initial) {
  const provider = $('provider'),
    list = $('modelChoices'),
    status = $('listStatus')
  provider.innerHTML =
    '<option value="">自定义兼容接口</option>' +
    info.providers
      .map(
        (p) =>
          '<option value="' +
          esc(p.url) +
          '">' +
          esc(p.family + ' · ' + p.platform) +
          '</option>',
      )
      .join('')
  let request
  function reset() {
    request?.abort()
    $('key').value = ''
    $('model').value = ''
    list.hidden = true
    list.replaceChildren()
    status.textContent = '接口变更后请重新填写密钥。'
  }
  provider.onchange = () => {
    reset()
    $('url').value = provider.value
  }
  $('url').oninput = () => {
    reset()
    provider.value =
      info.providers.find((p) => p.url === $('url').value.trim())?.url || ''
  }
  if (initial !== config.url) {
    reset()
    $('url').value = initial
  }
  provider.value = info.providers.find((p) => p.url === initial)?.url || ''
  $('getModels').onclick = async () => {
    const url = $('url').value.trim()
    if (!url) {
      status.textContent = '请先填写接口地址'
      return
    }
    request?.abort()
    request = new AbortController()
    status.textContent = '正在读取…'
    list.hidden = true
    try {
      const ids = await post(
        'models',
        { url, key: $('key').value.trim() },
        request.signal,
      )
      list.replaceChildren(
        new Option('请选择模型 ID', ''),
        ...ids.map((id) => new Option(id, id)),
      )
      list.hidden = false
      status.textContent =
        '返回 ' + ids.length + ' 项，可能包含不支持对话的型号。'
    } catch (e) {
      if (e.name !== 'AbortError') status.textContent = e.message
    }
  }
  list.onchange = () => {
    if (list.value) $('model').value = list.value
  }
}
let updating = false
function refreshBank(data) {
  Object.assign(info, data)
  const u = info.update
  $('bankVersion').textContent =
    info.library +
    ' · ' +
    (u.builtin ? '内置版' : '在线更新版') +
    ' · ' +
    u.built.slice(0, 10) +
    ' · ' +
    info.models.length +
    ' 个标签 / ' +
    info.families.length +
    ' 个系列'
  $('autoBank').checked = u.auto
  $('rollback').hidden = !u.canRollback
  if (!updating)
    $('updateNote').textContent = [
      u.message,
      u.checked ? '上次成功检查 ' + new Date(u.checked).toLocaleString() : '',
    ]
      .filter(Boolean)
      .join('　')
  const card = $('fingerCard')
  if (card) {
    card.querySelector('small').textContent = info.models.length + ' 个候选'
    card.querySelector('p').textContent =
      '覆盖 Gemini、Grok、豆包等 ' + info.families.length + ' 个系列'
  }
  initCoverage()
}
async function runUpdate(action) {
  if (updating) return
  if (
    action === 'rollback' &&
    !confirm('回退到上一版指纹库并关闭自动更新？历史报告会保留。')
  )
    return
  updating = true
  const buttons = ['syncBank', 'rollback', 'autoBank'].map($)
  buttons.forEach((b) => (b.disabled = true))
  $('syncBank').querySelector('span').textContent = '处理中…'
  $('updateNote').textContent =
    action === 'rollback'
      ? '正在校验上一版…'
      : '正在检查 GitHub，如有新版将自动下载并验证…'
  try {
    const data = await post('bank/update', { action })
    updating = false
    refreshBank(data)
  } catch (e) {
    $('updateNote').textContent = e.message
  } finally {
    updating = false
    buttons.forEach((b) => (b.disabled = false))
    $('syncBank').querySelector('span').textContent = '一键更新指纹库'
  }
}
$('syncBank').onclick = () => runUpdate('update')
$('rollback').onclick = () => runUpdate('rollback')
$('autoBank').onchange = async () => {
  const input = $('autoBank')
  input.disabled = true
  try {
    refreshBank(await post('bank/preference', { auto: input.checked }))
  } catch (e) {
    input.checked = !input.checked
    $('updateNote').textContent = e.message
  } finally {
    input.disabled = false
  }
}
