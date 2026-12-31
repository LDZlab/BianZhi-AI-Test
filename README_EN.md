# BianZhi · AI Test

[简体中文](README.md) · **English**

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/aumbachandersjesus-prog/BianZhi-AI-Test?style=flat&label=Stars)](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/stargazers)
[![Windows EXE downloads](https://img.shields.io/github/downloads/aumbachandersjesus-prog/BianZhi-AI-Test/Bianzhi.exe?label=EXE%20downloads)](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/releases)
[![GitHub release](https://img.shields.io/github/v/release/aumbachandersjesus-prog/BianZhi-AI-Test)](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/releases/latest)
[![Tests](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/actions/workflows/test.yml/badge.svg)](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/actions/workflows/test.yml)

Does the same model answer differently across providers or over time? BianZhi runs repeatable checks on your computer. Compare answers question by question, inspect a model fingerprint, and export a comparison without sharing your prompts or credentials.

**[Download Bianzhi.exe for Windows x64](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/releases/latest/download/Bianzhi.exe)** · [Releases and checksums](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/releases/latest) · [Demo in Chinese](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/releases/download/v1.5.0/BianZhi-demo.mp4) · [Report an issue](https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test/issues/new)

![BianZhi dashboard](docs/screenshots/dashboard-en.png)

## Start without an API key

1. Place the portable EXE in a writable folder and launch it. Click **EN** in the header. Windows 10 or 11 x64, WebView2 Runtime and .NET Framework 4.7.2 or later are required. The executable is unsigned. Compare its SHA-256 with the checksum in Releases.
2. Select **Manual → Logic & code**. Copy the prompt into a new model conversation, paste the reply and submit it for scoring. The interface can switch languages. Test prompts and some detailed diagnostic messages retain their original language.
3. Click **Retest** in the report. Use a different endpoint or model with the same tools and reasoning settings. Compare results in **History**. Single-run and comparison PNGs hide model labels by default.

## What the tests measure

| Test | Output |
| --- | --- |
| Fingerprint | Three independent numeric responses ranked against a local reference set |
| Pelican on a bike | An SVG preview for manual assessment of geometry |
| Logic & code | Five questions covering counting, ordering and code tracing |
| Instructions | Four questions testing formatting and constraints |
| Retrieval | Four questions with 120, 600 or 1,800 records |
| Grounding | Six questions testing evidence use and missing information |

The accuracy score counts valid responses to 19 objective questions. Check the denominator before comparing runs. Skipped tests, API failures and unparseable replies are excluded. A single score drop cannot establish model substitution.

The bundled [Dubias](https://github.com/Ikaleio/dubias) snapshot contains 90 labels across 17 families. A model outside the reference set can still produce a high match. Use **Models → Update library** to fetch compatible data from GitHub. The app validates new data before switching and supports rollback. Optional startup checks for the library and application are separate. Software updates require a manual download.

## API and MCP

Use a trusted endpoint that supports non-streaming OpenAI-compatible Chat Completions. A complete run sends eight requests which may incur charges. API access and consumer chat subscriptions can differ.

For local stdio clients including Codex, Claude Desktop, Claude Code, Gemini CLI, Antigravity and Cursor, open **MCP**, select a template and merge it with your configuration. After moving or upgrading the app, refresh the paths. The tools are `model_coverage`, `start_dashboard`, `get_prompts`, `grade_answers`, `run_tests` and `recent_reports`. Set `AI_BASE_URL`, `AI_MODEL` and `AI_API_KEY` in the MCP client environment for automatic calls.

## Privacy and development

Manual scoring works offline. API calls send prompts and credentials to the configured endpoint. Local reports may contain raw replies. Keep `Bianzhi.data` when upgrading and exclude it from files you share. Only distribute the executable. Visit the project on GitHub to leave a Star if it helps you.

For the local web app, install Node.js 24, run `npm ci --ignore-scripts` and `npm run open`. Run `npm test` with Edge on Windows or install Chromium with `npx playwright install chromium` on other platforms. Build the desktop version with PowerShell 7 on Windows x64 using `./desktop/build.ps1`.

## License

BianZhi’s original code is available under the [MIT License](LICENSE). You may use, modify, distribute and sell it. Include the copyright and permission notices in all copies or substantial portions of the software. [Third-party components](docs/credits.md) retain their own licenses.
