# Dubias 数字指纹库

采用 [Ikaleio/dubias 固定提交](https://github.com/Ikaleio/dubias/tree/a83878c97a1f4a99168e02ad1b4f760ea99dde1e)，MIT 许可见本目录 LICENSE。数据构建时间 2026-12-30 UTC。17 个系列、90 个参考标签，按上游 response_count 合计 4393 条。上游标签与渠道来自社区，不是供应商背书。

- challenge-browser.js 为上游 shared/challenge-browser.js。三条多语言提示保持原样，应在独立新会话使用，勿借助工具。
- bank.json 从 data/unified_bank.json 保留 built_at 和每个型号的 id、display_name、family、family_name、response_count、sources。标签 gpt-6-astra/6.1-sol 是一个合并候选。
- shared_detector.bin 为上游 data/shared_detector.bin 原件，SHA-256 为 b0c1e55c6c35c8679cc2ce88d5804b407b60af3dc7d1fd2934269705dc89eb47。detector.js 是用 esbuild 将 shared/shared-detector.ts 的 analyzeSharedOutputs、supportsSharedDetector 和 shared/detector-codec.ts 的 decodeDetector 打成的 ESM 包，含上游重排内核。只读本机数据。
- 只显示库内前三名。校准值的分母为库内候选，不表示请求来自该模型的真实概率。模型不在库中也可能出现很高的分数。重复序列可能仅给排名，非模型形态可能不排名。旧版报告保留原始未知来源字段。

## 回放验证

从同一提交取得 holdout 文件夹，运行 node verify-bank.js 路径/holdout 。读取 report/latest.json 的 selected_attempt，在 samples.jsonl 取对应原始回答。只统计上游标注 complete 的组，使用本项目 grade 函数重新评分，逐组比较首选。未使用厂商密钥，也不是独立新采样。

182 组中 180 组完整，另两组 kimi-k2.8-preview 不完整。180 组首选与上游报告一致，169 组具体型号正确，176 组家族正确。部分组包含重试。小样本不适合推断真实接口准确率。

| 系列 | 首选型号正确 / 完整组 | 家族正确 |
|---|---|---|
| Gemini | 22/24 | 24/24 |
| Grok | 6/6 | 6/6 |
| DeepSeek | 13/16 | 16/16 |
| Qwen | 10/12 | 10/12 |
| Kimi | 6/6 | 6/6 |
| GLM | 8/10 | 10/10 |
| 字节 Seed | 6/6 | 6/6 |

Seed 样本来自 OpenRouter 字节渠道，覆盖 seed-2.0-mini、seed-2.0-lite、seed-2.1-turbo，不代表所有豆包产品。千问有两组首选为 MiMo，Gemini、DeepSeek、GLM 存在相近版本混淆。
