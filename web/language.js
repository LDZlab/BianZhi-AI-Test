const words = {
  '请调用 ai_test 的 model_coverage，列出可以测试的模型和指纹库支持的版本。':
    'Call model_coverage in ai_test and list the supported model families and fingerprint labels.',
  '请用 get_prompts 取 logic 题，不调用其他工具完成作答，再用 grade_answers 提交原题组和答案。':
    'Get the logic prompts with get_prompts. Answer without other tools, then submit the same seed and answers with grade_answers.',
  '移动或更新 EXE 后请重新复制配置，保存后重新加载客户端。run_tests 测试环境变量 AI_BASE_URL、AI_MODEL、AI_API_KEY 指定的接口，和界面设置相互独立。请通过客户端环境设置注入，勿将密钥写进聊天或公开仓库。全套 8 次请求可能计费。':
    'Copy the configuration again after moving or upgrading the EXE. Reload your client. Set AI_BASE_URL, AI_MODEL and AI_API_KEY in the client environment for run_tests. Never paste keys in chat. The full suite makes 8 potentially billable requests.',
  '单次请求最长等待 150 秒，关闭窗口可停止后续请求。':
    'Requests time out after 150 seconds. Close this dialog to stop further requests.',
  '正在检查 GitHub，如有新版将自动下载并验证…':
    'Checking GitHub and verifying any new files…',
  '处理中…': 'Working…',
  '当前已是 GitHub 最新指纹库。': 'Your library is up to date.',
  '当前已是 GitHub 最新指纹库。 上次成功检查': 'Up to date. Last checked',
  激活: 'Enable',
  请求超时: 'Request timed out',
  无法归因: 'No match',
  已跳过: 'Skipped',
  '请按 Ctrl+C': 'Press Ctrl+C',
  库内校准排名: 'Calibrated in-library ranking',
  '置信度是参考库内的闭集相对概率，不包含库外模型。':
    'Relative probabilities apply only to the reference set.',

  辨智: 'BianZhi',
  检测台: 'Tests',
  历史对比: 'History',
  模型覆盖: 'Models',
  'MCP 接入': 'MCP',
  检查更新: 'Updates',
  'API 设置': 'API',
  'AI 模型能力检测': 'AI model evaluation',
  '6 项检测 · 19 道客观题 · 同题复测对比':
    '6 tests · 19 scored questions · Repeatable comparisons',
  一键检测: 'Run all tests',
  '一键检测 · 8 次': 'Run all · 8 requests',
  检测说明: 'How it works',
  单项检测: 'Individual tests',
  手动测试: 'Manual',
  'API 自动': 'API',
  '复制提示词，在新对话中测试并粘贴回答。':
    'Copy a prompt, start a fresh chat and paste the reply here.',
  数字指纹: 'Fingerprint',
  鹈鹕骑车: 'Pelican on a bike',
  逻辑与代码: 'Logic & code',
  指令遵循: 'Instructions',
  长文检索: 'Retrieval',
  幻觉检测: 'Grounding',
  全套检测: 'Full suite',
  '生成 SVG，观察构图与空间关系': 'Inspect composition and geometry in SVG.',
  视觉评估: 'Visual review',
  '组合计数、队列操作与代码追踪': 'Combinations, queues and code tracing.',
  '验证格式、排序和多重约束': 'Formatting, sorting and constraints.',
  '提取分散信息，验证跨段计算': 'Look up records and calculate a total.',
  检查证据不足时是否编造答案: 'Check how the model handles missing evidence.',
  最近记录: 'Recent runs',
  查看全部: 'View all',
  '完成首次检测后，可在这里查看报告和复测。':
    'Reports and retests will appear here after your first run.',
  刷新记录: 'Refresh',
  同题成绩对比: 'Same-task comparison',
  '完成客观题后，在报告中点击同题复测以比较表现。':
    'Complete a scored test and use Retest to compare results.',
  导出同题对比图: 'Export comparison',
  自定义接口: 'Custom endpoint',
  指纹库更新: 'Fingerprint library',
  回退上一版: 'Roll back',
  一键更新指纹库: 'Update library',
  '启动时自动检查并更新（每 24 小时最多一次）':
    'Check and update on startup (at most once a day)',
  '来源 GitHub · Ikaleio/dubias 仅更新数据，不上传密钥和测试记录。':
    'GitHub · Ikaleio/dubias. Data only. Keys and reports stay private.',
  能力测试与指纹识别: 'Capabilities and model identity',
  'API 地址预设': 'API providers',
  '手动测试 · API 预设': 'Manual · API preset',
  指纹库未按此平台单独收录: 'No dedicated fingerprint labels',
  '配置 API': 'Set up API',
  '预设仅提供接口地址，不代表账号可用或已逐一实测。网页会员与 API 授权分开。可在设置中读取服务商返回的模型 ID。':
    'Presets supply base URLs. Check API access and available IDs with your provider. Chat subscriptions may not include API access.',
  '能输出文本的模型均可尝试手动测试。客观题需要 JSON 数组，鹈鹕绘图需要 SVG 源码。自动检测需要兼容 Chat Completions 的文本接口和相应权限。':
    'Try any text model manually. Scored tests require JSON arrays. Drawing requires SVG. API runs need Chat Completions access.',
  '库内相对排名不包含未知模型。标签来自上游样本，不保证对应在售型号或 API ID。Seed 为字节跳动模型，不能代表全部豆包版本。':
    'Rankings compare reference labels only. These may differ from API IDs. Seed covers selected ByteDance models.',
  当前指纹库未收录: 'No reference found',
  '未找到预设。可手动测试或配置兼容接口。':
    'No presets found. Try manual mode or a custom endpoint.',
  '连接 AI 客户端': 'Connect an AI client',
  '本地 MCP · stdio': 'Local MCP · stdio',
  复制配置: 'Copy config',
  '合并到已有配置，保留其他服务': 'Merge without removing existing servers',
  手动填写命令与参数: 'Command and arguments',
  连接后试一试: 'Try after connecting',
  '通用 stdio': 'Other stdio',
  '让客户端调用辨智的工具。默认不读取当前对话模型的密钥。纯网页客户端或仅支持远程 MCP 的服务可使用手动测试。':
    'Clients can call BianZhi tools. Web-only or remote-only clients can use manual testing.',
  '服务名 ai_test，类型 stdio。命令和参数各占一项，路径无需额外引号。':
    'Name the stdio server ai_test. Enter the command and argument separately, without extra quotes.',
  'API 与检测设置': 'API and test settings',
  服务商预设: 'Provider',
  '接口地址 · Base URL': 'Base URL',
  'API Key · 本机可留空': 'API key · Optional for local models',
  '模型 ID': 'Model ID',
  读取模型列表: 'List models',
  长文检索长度: 'Retrieval length',
  仅应用长度: 'Apply length only',
  '使用 API 自动测试': 'Use API mode',
  自定义兼容接口: 'Custom compatible endpoint',
  '支持 OpenAI 兼容 Chat Completions。请使用可信接口，密钥仅在当前页面内存中使用，刷新后清空。':
    'Use a trusted Chat Completions endpoint. The key is held in memory and cleared on reload.',
  '可手动输入。读取时会向上方地址发送密钥。':
    'Enter an ID or list models. Listing sends your key to the URL above.',
  请填写地址和模型: 'Enter a URL and model ID.',
  '接口变更后请重新填写密钥。':
    'Re-enter your key after changing the endpoint.',
  '请选择模型 ID': 'Select a model ID',
  '正在读取…': 'Loading…',
  复制提示词: 'Copy prompt',
  已复制: 'Copied',
  跳过此项: 'Skip',
  本机评分: 'Local scoring',
  提交评分: 'Score reply',
  '导出 JSON': 'Export JSON',
  分享海报: 'Share PNG',
  客观题正确率: 'Accuracy',
  查看源码: 'View source',
  '辨智对你有帮助吗？欢迎在 GitHub 点亮 Star。':
    'Found this useful? Star the project on GitHub.',
  'Dubias 使用三道随机语言的数字题，请勿翻译或改写。每题单独新建对话，禁用工具。':
    'Use each prompt in a separate chat with tools disabled. Keep the original language.',
  '全套含 3 组指纹挑战、1 次 SVG 绘图和 4 组共 19 道客观题。手动逐项提交，API 自动串行发送。指纹和绘图单独展示，错误不计分。':
    'The suite uses 3 fingerprint probes, 1 SVG drawing and 19 scored questions. API requests run sequentially. Errors are excluded.',
  '在历史对比里打开基线，选择同题复测。保持系统提示、工具和推理档位一致，重复多轮。指纹每次重新采样。分差不能证明换模。':
    'Retest from History with the same settings. Fingerprints use new samples. A score change alone cannot prove model substitution.',
  '报告含作答内容，保存在本机 reports 目录。':
    'Reports include answers and are saved locally in reports/.',
  'Dubias 本地候选库': 'Dubias reference labels',
  '检查鸟喙、车轮、脚踏和车把的连接。':
    'Inspect the beak, wheels, pedals and handlebars.',
  '只比较库内候选，无法排除未收录的模型。排名不能证明身份或能力变化。':
    'Only catalogued models are ranked. Other models may match a candidate. This does not establish identity or quality.',
  '搜索模型、测试项目或题组编号': 'Search by model, test or seed',
  '搜索模型、平台或指纹 ID': 'Search models, providers or labels',
  '筛选全部指纹，例如 豆包、Qwen、MiMo': 'Search fingerprint labels',
  '模型或渠道名称（可选）': 'Model or provider (optional)',
  粘贴完整回答: 'Paste the complete reply',
  '输入模型 ID 或接入点 ID': 'Model or endpoint ID',
  '辨智 / 报告保存在本机 · 指纹引擎 Dubias': 'BianZhi · Local reports · Dubias',
  多步运算: 'Arithmetic',
  组合计数: 'Combinations',
  排序推理: 'Ordering',
  队列操作: 'Queue',
  代码追踪: 'Code tracing',
  字符操作: 'Characters',
  嵌套结构: 'Nesting',
  排除与重复: 'Repetition',
  跨段汇总: 'Aggregation',
  证据不足: 'Insufficient evidence',
  条件判断: 'Conditionals',
}
let english = false
function translated(text) {
  if (!english) return text
  const s = text.trim().replace(/\s+/g, ' ')
  if (Object.hasOwn(words, s)) return words[s]
  return s
    .replace('当前已是 GitHub 最新指纹库。', 'Library is up to date.')
    .replace('上次成功检查', 'Last checked')
    .replace('内置版', 'Bundled')
    .replace('在线更新版', 'Updated')
    .replace('个标签 · 展开查看全部型号', 'labels · View all')
    .replace('个标签', 'labels')
    .replace('个系列', 'families')
    .replace('有效数字', 'Valid numbers')
    .replace('库内首选 ·', 'Top match ·')
    .replace('手动 ·', 'Manual ·')
    .replace(' · 手动测试', ' · Manual')
    .replace(' 项完成', ' completed')
    .replace('库内校准排名', 'Reference ranking')
    .replace(/^正在检测 ·/, 'Testing ·')
    .replace(/^收到 (.*) 参考 (.*)$/, 'Reply $1 · Expected $2')
    .replace(/^耗时 (.+) 秒$/, 'Time $1 s')
    .replace(
      /^覆盖 Gemini、Grok、豆包等 (\d+) families$/,
      '$1 model families including Gemini and Grok',
    )
    .replace(/^(\d+) 个候选$/, '$1 labels')
    .replace(/^(\d+) 道题$/, '$1 questions')
    .replace(/^(\d+) 条记录$/, '$1 records')
    .replace(/^提示词 (\d+)$/, 'Prompt $1')
    .replace(
      /^题组 #(\d+) · 每段提示词请发送到独立的新对话。$/,
      'Seed #$1 · Use a fresh chat for each prompt. Keep the original test language.',
    )
    .replace(/^指纹库收录 (\d+) 个标签$/, '$1 reference labels')
    .replace(
      /^答对 (.+) 题 · 仅统计有效回答$/,
      '$1 correct · Valid replies only',
    )
    .replace(/^同题复测 · 手动$/, 'Retest · Manual')
    .replace(/^同题复测 · API (\d+) 次$/, 'Retest · API × $1')
    .replace(/报告$/, ' report')
    .replace(/(\d+) 分$/, '$1%')
    .replace(/ 条记录$/, ' records')
    .replace(/ 正确$/, ' correct')
    .replace(/^(✓ |× )(.+)$/, (m, a, b) => a + (words[b] || b))
    .replace(
      /^模型 (.+) · 指纹 3 次请求，其余每项 1 次，可能计费。$/,
      '$1 · 3 calls for fingerprints, 1 for others. Charges may apply.',
    )
    .replace(/^辨智 v([\d.]+).*Dubias$/, 'BianZhi v$1 · Local reports · Dubias')
}
function translateTree(node) {
  if (!english || !node.isConnected) return
  if (node.nodeType === 3) {
    if (
      !node.parentElement ||
      node.parentElement.closest(
        'textarea,code,pre,script,style,svg,[data-original]',
      )
    )
      return
    const raw = node.nodeValue
    if (!/[\u4e00-\u9fff]/.test(raw)) return
    const value = translated(raw)
    if (value !== raw.trim().replace(/\s+/g, ' '))
      node.nodeValue = raw.replace(raw.trim(), value)
    return
  }
  if (node.nodeType !== 1) return
  if (node.placeholder) node.placeholder = translated(node.placeholder)
  for (const child of node.childNodes) translateTree(child)
}
function setLanguage(enabled) {
  english = enabled
  document.documentElement.lang = english ? 'en' : 'zh-CN'
  document.getElementById('language').textContent = english ? '中文' : 'EN'
  if (!english) return
  document.title = 'BianZhi · AI Test'
  translateTree(document.body)
  new MutationObserver((records) => {
    for (const record of records)
      for (const added of record.addedNodes) translateTree(added)
  }).observe(document.body, { childList: true, subtree: true })
}
document.getElementById('language').onclick = async () => {
  if (
    config.key &&
    !confirm(
      english
        ? 'Switching languages reloads the interface and clears the API key. Continue?'
        : '切换语言将刷新界面并清空已填写的 API 密钥。继续吗？',
    )
  )
    return
  await post('prefs', { english: !english })
  location.reload()
}
