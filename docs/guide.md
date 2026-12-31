# 使用指南

[返回首页](../README.md)

## 一键更新指纹库

进入「模型覆盖 → 一键更新指纹库」。应用从 [Dubias](https://github.com/Ikaleio/dubias/tree/main/data) 的 main 分支定位固定提交，比较两个数据文件的 Git blob ID。无变更时只读取版本与清单。有更新时下载 unified_bank.json 和 shared_detector.bin，核对文件内容、模型顺序、参考数目、库与参数的配对关系并试跑评分。验证通过才切换版本，当前界面和后续 MCP 检测即可使用。不会下载或执行上游的新代码，不发送密钥、答卷或报告。

- 默认只在手动点击时联网。可勾选启动时自动检查并更新，自动检查间隔至少 24 小时。离线时可使用已有库。
- 更新成功后可回退上一版。回退会关闭自动更新，防止下次打开时立即覆盖。旧检测报告仍显示当时的库版本。
- Windows 版使用 EXE 同目录的 Bianzhi.data/fingerprints/，源码版使用项目根目录 fingerprints/。清理时请保留报告目录。内置库始终随程序提供。
- 上游新增兼容当前检测器的数据时无需更换应用。若更换了格式、算法或下载位置，可能仍需更新应用。GitHub 限流或网络失败时稍后重新点击。

## 选择检测方式

- **手动**　点击单项或一键检测。将每段提示词发到单独的新对话，再粘贴完整回答。指纹需要三次独立采样。全套允许跳过单项。
- **API 自动**　在 API 设置中填写可信的 Chat Completions 地址（通常以 /v1 结尾）、模型 ID 和密钥。支持 HTTPS 和本机 HTTP，使用非流式文本响应。单项 1 次请求，指纹 3 次，全套 8 次。每次超时 150 秒，供应商可能计费。关闭进度窗口可停止后续请求。
- **MCP**　进入「MCP 接入」选择客户端，按界面说明合并配置并重新加载客户端。移动项目后重新复制。自动模式使用客户端环境变量 AI_BASE_URL、AI_MODEL 和 AI_API_KEY，独立于网页。手动模式无需密钥。

| MCP 工具 | 用途 |
|---|---|
| model_coverage | 本地列出模型系列、预设地址和指纹候选 |
| start_dashboard | 启动本地面板并返回地址 |
| get_prompts | 取单项提示词，保留 seed、size 和 prompts |
| grade_answers | 提交同一 id、seed、size 和 answers 数组，指纹还需传 prompts |
| run_tests | 单项或 all 自动运行，需配置 API |
| recent_reports | 读取最近 10 份摘要 |

## 客户端与模型覆盖

客户端用于调用工具。内置本地 stdio 接入模板包括 Codex、Claude Desktop、Claude Code、Gemini CLI、Google Antigravity、Cursor、VS Code、GitHub Copilot、TRAE、腾讯 CodeBuddy、Qwen Code、Kimi Code CLI 和 Cherry Studio。另有通用模板。仅支持远程 MCP 的网页服务无法直接启动本机进程。配置示例不会自动写入其他应用。

模型是检测对象。get_prompts 和 grade_answers 可以配合当前会话答题。run_tests 请求环境配置指定的模型，不会自动测试调用工具的客户端。指纹测试应分别在三个独立会话答题。

- **手动**　可测试能提供文本回答的模型。JSON 解析失败不计分。绘图需输出 SVG 源码。
- **API**　地址预设包括 GPT、Claude、Gemini、Grok、DeepSeek、Qwen、Kimi、GLM、豆包、MiniMax、混元、文心，以及硅基流动和 Ollama。请核实地区、计费计划和授权。读取模型列表会向所填地址发出 GET /models，部分服务不提供该列表。返回的 ID 可能包括不支持对话的型号。只支持非流式 Chat Completions 文本请求，其他协议需要兼容端点。
- **身份识别**　内置 Dubias 快照覆盖 17 个系列、90 个标签，更新后的数量以界面为准。包括 Gemini 12、Grok 3、DeepSeek 8、千问 6、Kimi 4、GLM 5、字节 Seed 3。具体名单在「模型覆盖」中可展开搜索。标签来自第三方样本，不能当成官方型号清单。其他系列仍可做能力题。

配置参考包括 [Codex](https://developers.openai.com/codex/mcp/)、[Claude Code](https://code.claude.com/docs/en/mcp)、[Antigravity](https://antigravity.google/docs/mcp/)、[Gemini CLI](https://geminicli.com/docs/cli/tutorials/mcp-setup/)、[TRAE](https://docs.trae.cn/ide_add-mcp-servers)、[Cherry Studio](https://docs.cherry-studio-ai.com/advanced-basic/mcp/config)、[Kimi Code](https://www.kimi.com/code/docs/en/kimi-code-cli/customization/mcp)、[Qwen Code](https://qwenlm.github.io/qwen-code-docs/en/developers/tools/mcp-server/)。各客户端的界面与配置路径可能随版本改变。

## 读懂结果

| 项目 | id | 结果 |
|---|---|---|
| 数字指纹 | finger | Dubias 库内候选排名与有效性检查。百分比不包含未知来源，不能当成身份认证 |
| 鹈鹕骑车 | bird | 预览 SVG，人工检查空间关系 |
| 逻辑与代码 | logic | 5 题，含程序状态追踪，不执行生成代码 |
| 指令遵循 | rules | 4 题，检查排序、字符与结构 |
| 长文检索 | memory | 4 题，可选 120、600、1800 条记录 |
| 幻觉检测 | facts | 6 题，检查证据不足时的回答 |

正确率按有效客观题的答对数计算。跳过、接口错误和无法解析的回答不计分，比较时注意有效题数。打开可信报告，切换待测配置，点击「同题复测」。保持系统提示、工具和推理档位一致，分多轮观察。相同种子复现客观题，指纹每次重新采样。参考库有限，单次分差或候选变化无法证明降智或换模。

## 数据与隐私

服务仅监听本机回环，适用于受信任的个人电脑。手动评分无需网络。API 模式将题目和密钥发往所选接口。页面刷新后清除密钥。报告含模型标签、客观题回答、绘图和分数，桌面版明文保存在 Bianzhi.data/reports/，源码版保存在 reports/，界面显示最近 60 条。分享前请检查导出的 JSON，不要提交报告、密钥或本地配置。
