const project = 'https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test'
const en = () => document.documentElement.lang === 'en'
const tr = (cn, english) => (en() ? english : cn)
async function checkVersion(manual = true) {
  if (manual) {
    show(
      tr('软件更新', 'App updates'),
      '<p>BianZhi AI Test · v' +
        esc(info.version) +
        '</p><p id="latest" role="status">' +
        tr('正在检查 GitHub…', 'Checking GitHub…') +
        '</p><a class="repo" href="' +
        project +
        '/releases/latest" target="_blank" rel="noopener noreferrer">' +
        tr('查看发布页与下载', 'Open release & download') +
        ' ↗</a><label class="autoUpdate"><input type="checkbox" id="notify">' +
        tr('启动时检查软件新版本', 'Check for new releases on startup') +
        '</label><small>' +
        tr(
          '此选项只检查版本。下载后关闭程序，在原目录替换 EXE，保留 Bianzhi.data。',
          'Only checks the version. Close the app before replacing the EXE. Keep Bianzhi.data.',
        ) +
        '</small>',
    )
    $('notify').checked = info.prefs.notify
    $('notify').onchange = async () => {
      const n = $('notify')
      try {
        info.prefs = await post('prefs', { notify: n.checked })
      } catch (e) {
        n.checked = !n.checked
        warnPref(e)
      }
    }
  }
  try {
    const { current, latest } = await post('version')
    const diff = latest
      .slice(1)
      .split('.')
      .map((v, i) => Number(v) - Number(current.split('.')[i]))
      .find((n) => n !== 0)
    const newer = diff > 0
    $('version').classList.toggle('available', newer)
    if (manual && $('latest'))
      $('latest').textContent =
        (newer
          ? tr('有新版本 ', 'New release ')
          : tr(
              '暂无更新。GitHub 最新版 ',
              'No update available. Latest release ',
            )) + latest
  } catch {
    if (manual && $('latest'))
      $('latest').textContent = tr(
        '检查失败，请稍后重试或直接查看发布页。',
        'Check failed. Try again or open Releases.',
      )
  }
}
function warnPref(e) {
  if ($('warning')) $('warning').textContent = e.message
}
$('version').onclick = () => checkVersion()
function openPoster(r) {
  const panel = $('sharePanel')
  if (!panel.hidden) {
    panel.hidden = true
    return
  }
  panel.hidden = false
  poster(panel, r)
}
function comparisonPoster(rows) {
  show(tr('同题对比图', 'Compare results'), '<div id="sharePanel"></div>')
  poster($('sharePanel'), rows[0][3], rows)
}
function poster(panel, r, comparison) {
  panel.innerHTML =
    '<label class="autoUpdate"><input id="reveal" type="checkbox">' +
    tr(
      '显示模型或渠道名称（默认隐藏）',
      'Include model or channel names (off by default)',
    ) +
    '</label><small>' +
    tr(
      '图片不包含原始回答、接口地址或密钥。请先检查预览。',
      'Check the preview. Raw answers, endpoints and keys are excluded.',
    ) +
    '</small><canvas id="posterCanvas"></canvas><button class="primary" id="savePNG">' +
    tr('保存 PNG 图片', 'Save PNG') +
    '</button>'
  const canvas = $('posterCanvas')
  const c = canvas.getContext('2d')
  function paintReport() {
    const visible = $('reveal').checked
    const rows = comparison
      ? comparison.map(([name, score, , item, t], i) => [
          visible ? name : tr('记录 ', 'Run ') + (i + 1),
          score,
          score + '%',
        ])
      : r.results.map((t) => [
          translated(title(t.key)),
          t.score,
          t.error
            ? tr('未计分', 'Unscored')
            : t.key === 'finger'
              ? t.prediction || tr('无法归因', 'Unknown')
              : t.key === 'bird'
                ? tr('目视评估', 'Visual review')
                : t.score + '%',
        ])
    const h = 560 + rows.length * 106
    canvas.width = 1080
    canvas.height = h
    const bg = c.createLinearGradient(0, 0, 1080, 390)
    bg.addColorStop(0, '#111e54')
    bg.addColorStop(1, '#445fe3')
    c.fillStyle = '#f2f5ff'
    c.fillRect(0, 0, 1080, h)
    c.fillStyle = bg
    c.fillRect(0, 0, 1080, 352)
    function text(
      value,
      x,
      y,
      size,
      color,
      weight = 500,
      max = 935,
      right = false,
    ) {
      c.fillStyle = color
      c.textAlign = right ? 'right' : 'left'
      c.font =
        weight + ' ' + size + 'px "Segoe UI","Microsoft YaHei",sans-serif'
      const chars = Array.from(String(value).replace(/[\r\n]/g, ' ')).slice(
        0,
        96,
      )
      const initial = chars.length
      while (chars.length && c.measureText(chars.join('') + '…').width > max)
        chars.pop()
      c.fillText(chars.join('') + (chars.length < initial ? '…' : ''), x, y)
    }
    function box(x, y, w, height, radius, color) {
      c.beginPath()
      c.roundRect(x, y, w, height, radius)
      c.fillStyle = color
      c.fill()
    }
    c.save()
    c.translate(940, 145)
    c.strokeStyle = '#8ccfff57'
    for (let i = 0; i < 36; i++) {
      c.rotate(0.068)
      c.beginPath()
      c.ellipse(0, 0, 196, 62, 0, 0, 7)
      c.stroke()
    }
    c.restore()
    text('辨智    /    BIANZHI AI TEST', 66, 70, 28, '#c9dcff', 700)
    text(
      comparison
        ? translated(title(comparison[0][4].key)) +
            ' · ' +
            tr('同题对比', 'Comparison')
        : tr('模型检测报告', 'Model test report'),
      66,
      163,
      55,
      '#fff',
      700,
      900,
    )
    const items = r.results.flatMap((t) => t.items || [])
    const score = items.length
      ? tr('客观题答对 ', 'Correct ') +
        items.filter((i) => i.ok).length +
        ' / ' +
        items.length
      : ''
    text(
      comparison
        ? tr('同一题组 · 最近记录在前', 'Same task · Latest first')
        : visible
          ? r.label
          : tr('匿名测试', 'Anonymous run'),
      66,
      244,
      32,
      '#fff',
      600,
      620,
    )
    if (!comparison) text(score, 1014, 244, 30, '#fff', 600, 340, true)
    text(
      '#' + r.seed + '    /    ' + r.size + tr(' 条记录', ' records'),
      66,
      298,
      25,
      '#d6e3ff',
    )
    box(40, 331, 1000, rows.length * 106 + 38, 28, 'white')
    rows.forEach(([name, n, value], i) => {
      const y = 401 + i * 106
      text(name, 73, y, 32, '#182b50', 600, 520)
      text(value, 1006, y, 31, '#334cc1', 650, 392, true)
      if (Number.isFinite(n)) {
        box(74, y + 21, 932, 10, 5, '#e9eefa')
        if (n > 0) box(74, y + 21, (932 * n) / 100, 10, 5, '#4660e0')
      }
    })
    text(
      tr(
        '仅统计有效作答。指纹排名不能确认身份，单次分差不代表降智。',
        'Valid answers only. Fingerprints cannot prove identity or a downgrade.',
      ),
      64,
      h - 106,
      25,
      '#465678',
    )
    text(
      'github.com/aumbachandersjesus-prog/BianZhi-AI-Test',
      64,
      h - 47,
      27,
      '#2947b9',
      650,
    )
  }
  paintReport()
  $('reveal').onchange = paintReport
  $('savePNG').onclick = () =>
    canvas.toBlob((blob) => {
      const a = document.createElement('a')
      a.download =
        'BianZhi-' + (comparison ? 'compare-' : 'report-') + r.seed + '.png'
      a.href = URL.createObjectURL(blob)
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 3000)
    })
}
