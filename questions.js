export function generate(random) {
  const n = (k) => Math.floor(random() * k),
    a = 20 + n(50),
    b = 3 + n(8),
    c = 2 + n(7),
    d = 4 + n(6)
  const letters = Array.from({ length: 9 }, () =>
    String.fromCharCode(65 + n(26)),
  ).join('')
  let arr = [a, b, c, d, a + b, b + c, c + d],
    v = arr.slice()
  v.push(v.shift())
  v.reverse()
  v.splice(2, 1)
  let x = a
  for (const i of arr) x = x % 2 === 0 ? x / 2 + i : x * 2 - i
  const rows = Array.from({ length: 24 }, (_, i) => [i + 1, 100 + n(900)]),
    j = n(10),
    k = 12 + n(11)
  const order = ['青', '赤', '白', '金', '蓝'],
    pool = []
  while (order.length) pool.push(order.splice(n(order.length), 1)[0])
  const [A, B, C, D, E] = pool
  return [
    [
      '多步运算',
      `库存${a}件，进货${b}箱每箱${c}件，卖出${d}件。余货最多装满多少个容量为${b}件的箱子？`,
      Math.floor((a + b * c - d) / b),
    ],
    [
      '组合计数',
      `有${b}种茶、${c}种杯。选两种不同茶（不计顺序）配一种杯，共几种搭配？`,
      (b * (b - 1) * c) / 2,
    ],
    [
      '排序推理',
      `五色各一次，从左往右排。${C}在${D}左侧，${A}紧挨在${B}左边，${D}在${E}左侧，${B}在${C}左侧。输出五字字符串。`,
      pool.join(''),
    ],
    [
      '字符操作',
      `从左起以1为首位，取 ${letters} 的奇数位，逆序后转小写，输出字符串。`,
      [...letters]
        .filter((_, i) => i % 2 === 0)
        .reverse()
        .join('')
        .toLowerCase(),
    ],
    [
      '指令遵循',
      `将数字 ${a}、${b}、${a}、${c} 去重后升序排列，每项补足两位，用斜杠连接成字符串。`,
      [...new Set([a, b, c])]
        .sort((u, w) => u - w)
        .map((t) => String(t).padStart(2, '0'))
        .join('/'),
    ],
    [
      '队列操作',
      `数组 [${arr}] 先把首项移到末尾，再整体逆序，再删除此时第3项，输出最终数组。`,
      v,
    ],
    [
      '代码追踪',
      `x 初值为 ${a}。依次遍历 [${arr}] 中的 i，每步若当前 x 是偶数，令 x=x/2+i，否则令 x=2*x-i。求最终 x。`,
      x,
    ],
    [
      '证据不足',
      `仅据“甲有${a}张票，乙比甲多${b}张，丙比乙少一些”，丙有几张票？无法确定请返回 null。`,
      null,
    ],
    [
      '记录检索',
      `记录按编号=数值给出。求编号${j + 1}和${k + 1}对应数值之和。记录为 ${rows.map((r) => r.join('=')).join('，')}`,
      rows[j][1] + rows[k][1],
    ],
    [
      '条件判断',
      `仅知所有红盒都有编号，编号${a}的盒子存在。它一定是红盒吗？用布尔值表示是否必然。`,
      false,
    ],
  ]
}
