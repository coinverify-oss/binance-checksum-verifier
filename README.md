# Binance Checksum Verifier

> Lightweight, **100% offline** SHA-256 integrity verification scripts (`PowerShell` & `Bash`) and security troubleshooting reference for Binance desktop (`EXE` / `DMG`) and mobile (`APK`) installers.
>
> 轻量级、**纯离线运行**的安装包 SHA-256 完整性校验脚本（支持 Windows / macOS / Linux），帮助用户在安装桌面端或安卓客户端前独立核对文件指纹，避免误装被篡改或下载残缺的安装包。

## [Open CoinVerify · 浏览器本地校验](https://coinverify-oss.github.io/binance-checksum-verifier/)

Drag one file into the page and optionally paste the publisher’s SHA-256. No file bytes or hashes are uploaded. A match only confirms consistency with the reference, not authenticity.

拖入一个文件即可在本机计算，也可以粘贴可信发布方的 SHA-256 进行比对。文件与参考值一致不代表来源可信。页面提供 BianApp 第三方校验资料链接。

The site is served from `docs/`. Preview via `python -m http.server 8080 --directory docs --bind 127.0.0.1`. The dedicated worker reads 4 MiB chunks using the vendored [@noble/hashes 1.8.0](docs/assets/noble-LICENSE.txt). To rebuild it in a temporary directory with Node.js, copy `docs/assets/worker.src.js` there as `worker.js`, then run:

```sh
npm install --ignore-scripts --no-save @noble/hashes@1.8.0 esbuild@0.25.12
npx --no-install esbuild worker.js --bundle --minify --outfile=sha256.js
```

Copy the generated file and the package LICENSE back to `docs/assets/sha256.js` and `docs/assets/noble-LICENSE.txt` respectively.

## Features / 特性

- **Zero network calls / 零网络请求**：仅调用系统自带哈希组件（Windows `Get-FileHash`、Linux `sha256sum`、macOS `shasum` / `openssl`），不上传任何文件或日志。
- **Case-insensitive comparison / 大小写与空白自动容错**：支持一键比对 64 位 SHA-256 十六进制指纹，并返回标准退出码（`0` 通过 / `1` 不匹配 / `2` 参数或文件错误），便于集成到自动化脚本。
- **Cross-platform / 跨平台**：原生支持 Windows PowerShell 5.1+ / PowerShell 7、macOS（Intel & Apple Silicon）与主流 Linux 发行版。

---

## Quick Start / 快速使用

### Windows (PowerShell)

```powershell
# 1. Print local file SHA-256 / 仅计算本地文件 SHA-256
.\verify-sha256.ps1 -File .\binance-setup.exe

# 2. Verify against expected SHA-256 / 与官方参考值自动比对
.\verify-sha256.ps1 -File .\BNApp64.apk -Expected "<64-char-sha256-digest>"
```

### macOS & Linux (Bash)

```bash
chmod +x ./verify-sha256.sh

# 1. Print local file SHA-256 / 仅计算本地文件 SHA-256
./verify-sha256.sh ./binance-arm64.dmg

# 2. Verify against expected SHA-256 / 与官方参考值自动比对
./verify-sha256.sh ./BNApp64.apk "<64-char-sha256-digest>"
```

### Exit Codes / 退出码说明

| Code | Meaning | 说明 |
| ---- | ------- | ---- |
| `0` | Success / Checksum matched | 计算完成或校验完全一致 |
| `1` | Checksum mismatch (DO NOT INSTALL) | 哈希不匹配（请勿安装） |
| `2` | Invalid arguments or file missing | 参数格式错误或文件不存在 |

---

## Checksum Reference & Companion Tools / 在线校验参考与配套工具

Need the latest version records, SHA-256 reference values, or fee calculators?

- **SHA-256 Reference Center / 安装包版本与 SHA-256 校验中心**: [https://bianapp.org/verify](https://bianapp.org/verify)
- **Fee & Risk Utilities / 实用交易计算工具**: [https://bianapp.org/tools](https://bianapp.org/tools)

---

## Troubleshooting Index / 常见安装与安全排障指南

For detailed platform-specific notes, see [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) or the full Chinese technical guides below:

| Scenario / 场景 | Reference Guide / 参考指南 |
| --------------- | -------------------------- |
| Android APK 更新与 SHA-256 核对全流程 | [APK SHA-256 Verify & Update Guide](https://bianapp.org/guide/binance-apk-sha256-verify-update-guide) |
| macOS M 芯片提示「已损坏，无法打开」修复 | [macOS Apple Silicon Gatekeeper Fix](https://bianapp.org/guide/mac-m-chip-binance-damaged-fix) |
| Android 提示「解析包时出现问题」排查 | [Android APK Parse Error Fix](https://bianapp.org/guide/binance-apk-parse-error-fix) |
| 独立身份验证器（2FA）绑定与多设备备份 | [Binance Authenticator 2FA Setup](https://bianapp.org/guide/binance-authenticator-2fa) |
| 手机丢失/换机导致 2FA 失效重置找回 | [2FA Lost & Recovery Guide](https://bianapp.org/guide/binance-2fa-lost-reset-guide) |
| 防钓鱼码、Passkey 与提币地址白名单配置 | [Anti-Phishing, Passkey & Whitelist](https://bianapp.org/guide/binance-anti-phishing-passkey-whitelist) |

---

## Disclaimer / 免责声明

This repository is an independent open-source utility maintained for educational and file-integrity verification purposes only. It is **not** affiliated with, endorsed by, or officially connected to Binance. Always verify software checksums against official channels before installation.

## License

[MIT](./LICENSE)
