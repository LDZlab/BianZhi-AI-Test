import { library } from './bank-store.js'
export const providers = [
  ['GPT', 'OpenAI', 'https://api.openai.com/v1'],
  ['Claude', 'Anthropic', 'https://api.anthropic.com/v1'],
  [
    'Gemini',
    'Google AI Studio',
    'https://generativelanguage.googleapis.com/v1beta/openai',
  ],
  ['Grok', 'xAI', 'https://api.x.ai/v1'],
  ['DeepSeek · 深度求索', 'DeepSeek', 'https://api.deepseek.com'],
  [
    'Qwen · 通义千问',
    '阿里云百炼 · 北京',
    'https://dashscope.aliyuncs.com/compatible-mode/v1',
  ],
  ['Kimi · 月之暗面', 'Moonshot 中国站', 'https://api.moonshot.cn/v1'],
  [
    'GLM · 智谱清言',
    '智谱开放平台 · 通用',
    'https://open.bigmodel.cn/api/paas/v4',
  ],
  [
    '豆包 · Doubao Seed',
    '火山方舟 · 北京',
    'https://ark.cn-beijing.volces.com/api/v3',
  ],
  ['MiniMax · 海螺', 'MiniMax 中国站', 'https://api.minimaxi.com/v1'],
  ['混元 · Hunyuan', '腾讯云', 'https://api.hunyuan.cloud.tencent.com/v1'],
  ['文心 · ERNIE', '百度千帆', 'https://qianfan.baidubce.com/v2'],
  ['多模型托管', '硅基流动 · 中国站', 'https://api.siliconflow.cn/v1'],
  [
    '本地模型 · Llama / Qwen / Mistral 等',
    'Ollama',
    'http://127.0.0.1:11434/v1',
  ],
].map(([family, platform, url]) => ({
  family,
  platform,
  url,
  bankId: family.startsWith('豆包')
    ? 'seed'
    : family.startsWith('混元')
      ? 'hunyuan'
      : family.split(' ')[0].toLowerCase(),
}))
export const coverage = () => ({
  providers,
  ...library(),
  manual:
    '可向文本对话模型发送提示词并回填答案。客观题要求 JSON，绘图要求 SVG 源码。',
  automatic:
    '需要可用的模型 ID、相应权限和非流式 Chat Completions 兼容接口。预设不表示已实测。',
  fingerprint:
    '仅可在下列参考标签中归因，未收录模型即使返回相近候选也不能据此确认身份。',
})
