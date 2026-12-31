# 辨智 · AI Test

用同一组题比较 AI 模型在不同渠道、不同时间的表现。遇到回答质量下降时，可以先查数字指纹，再复测推理、指令遵循和长文检索，逐题查看差异。

**[下载 Windows x64 绿色版 · Bianzhi.exe](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/releases/latest/download/Bianzhi.exe)**　·　[版本记录与校验文件](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/releases/latest)　·　[使用指南](docs/guide.md)

![辨智检测台，支持手动测试和 API 自动测试](docs/screenshots/dashboard.png)

## 第一次使用

1. 把 `Bianzhi.exe` 保存到有写入权限的文件夹，双击启动。Windows 10 / 11 x64 下使用独立窗口，无需安装 Node.js。首次启动会在旁边创建 `Bianzhi.data`。
2. 选择 **手动测试 → 逻辑与代码**，把提示词复制到待测模型的新对话，再将完整回答粘贴回来。这个流程无需 API Key。
3. 保存第一个模型的报告，点 **同题复测**，改用另一个模型或渠道回答。进入 **历史对比**，按题组查看结果。

桌面版依赖 Microsoft Edge WebView2 Runtime 和 .NET Framework 4.7.2 或更高版本。EXE 未签名，可用 PowerShell 的 `Get-FileHash .\Bianzhi.exe -Algorithm SHA256` 核对 Release 附件中的校验值。

## 能测什么

| 项目 | 用途 | 如何读结果 |
| --- | --- | --- |
| 数字指纹 | 用三次独立的数字回答与参考库匹配 | 展示库内候选排名。未收录的模型也可能得到很高的匹配分 |
| 鹈鹕骑车 | 让模型用 SVG 绘制复杂场景 | 人工检查车架、踏板和肢体的空间关系 |
| 逻辑与代码 | 5 道组合、排序和程序状态题 | 按参考答案评分，不执行模型生成的代码 |
| 指令遵循 | 4 道格式、字符和结构约束题 | 检查回答是否满足指定规则 |
| 长文检索 | 4 道定位与跨段汇总题 | 可选 120、600 或 1,800 条记录 |
| 幻觉检测 | 6 道证据判断题 | 检查有据作答和证据不足时的处理 |

**比较时先看有效题数。** 客观题共 19 道，跳过、接口失败或无法解析的回答不计入正确率。相同题组可以复现客观题，指纹挑战每次重新采样。建议保持推理档位、工具权限和系统提示一致，重复几轮。单次分差或指纹变化无法证明模型被替换。

### 同题复测与逐题报告

以下截图使用演示答卷，不代表任何厂商的成绩。

![同一题组的基准、首次检测和复测成绩](docs/screenshots/history.png)

<details>
<summary>展开查看评分详情与错题示例</summary>

<img src="docs/screenshots/report.png" width="530" alt="逻辑与代码报告，答对四题，展开显示代码追踪题的回答和参考值">

</details>

## 模型覆盖与更新

内置 [Dubias](https://github.com/Ikaleio/dubias) 的 **17 个系列、90 个指纹标签**，包含 GPT、Claude、Gemini、Grok、DeepSeek、千问、Kimi、GLM 和豆包 Seed 等。完整名单可在应用中搜索。标签来自社区样本，具体型号和渠道可能混淆。[查看参考库来源和回放验证](vendor/dubias/README.md)

在 **模型覆盖 → 一键更新指纹库** 获取兼容数据。程序会核对文件、检查模型与参数是否匹配并试跑评分。更新失败时保留原库，成功后可回退。自动检查默认关闭，启用后启动时每 24 小时最多检查一次。

![模型覆盖页，包含指纹库更新、候选标签和服务商配置](docs/screenshots/models.png)

## API 与 MCP

- **API 自动测试**　填写兼容 OpenAI Chat Completions 的地址、模型 ID 和密钥。支持非流式文本请求，提供 14 个地址预设。全套发出 8 次请求，服务商可能计费。模型列表和使用权限以账号为准。
- **MCP 接入**　在窗口中选择 Codex、Claude Desktop、Claude Code、Gemini CLI、Antigravity、TRAE、Cherry Studio 等客户端，复制配置后按提示合并。支持本地 stdio。移动或升级 EXE 后，请重新复制配置。
- **数据存放**　手动评分和指纹比对可离线完成。API 请求发往你选择的服务商。报告明文保存在 `Bianzhi.data/reports/`，可能含模型回答与图形源码。分享软件只需发送 EXE，请勿上传数据目录或密钥。

[查看 MCP 工具、配置路径和 API 限制](docs/guide.md)

## 从源码运行

使用 Node.js 24。Windows 可双击 `start.cmd` 启动本地网页版，或在项目根目录运行以下命令。

```sh
npm ci --ignore-scripts
npm run open
```

运行 `npm test` 检查更新、回退、MCP 和界面流程。Windows 测试使用 Edge，其他平台请先运行 `npx playwright install chromium`。测试使用本地模拟接口。

在 Windows x64 上使用 PowerShell 7 执行 `./desktop/build.ps1` 构建独立窗口版，产物位于 `dist/Windows/Bianzhi.exe`。构建需要网络连接、.NET Framework 编译器和 WebView2 SDK。可在空目录运行 `Bianzhi.exe --self-test` 自检。

[第三方组件与许可](docs/credits.md)
