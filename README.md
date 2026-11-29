# 砺锋 CTF HUB · LIFENG

一个纯前端的网络安全练习题库，用于巩固 Web、密码学、日志分析与杂项基础。无需登录、无需后端，进度保存在浏览器本地。

在线访问：<https://kabaker915.github.io/lifeng-ctfhub/>

> **禁止商用。** 代码以 PolyForm Noncommercial License 1.0.0 授权，内容以 CC BY-NC-SA 4.0 授权。
> 本项目是「砺锋 LIFENG 攻防进阶平台」的独立配套项目，所有题目均为虚构环境，仅用于合法学习。

## 功能

- 24 道分类挑战：Web / 密码学 / 日志分析 / 杂项，各 6 道
- 分类与难度筛选，flag 即时判定
- 逐条提示与通过后的知识点解析
- 本地进度（localStorage），刷新不丢，可一键重置
- 内置解码工具箱：Base64、URL、Hex、ROT13、凯撒、JWT Payload、摩斯、ASCII 十进制、字符串反转
- 零依赖、零构建，可直接部署到 GitHub Pages

## 本地运行

直接双击 `index.html` 也能浏览题库；flag 校验与工具箱全部在浏览器内完成。若浏览器限制了本地文件的部分能力，建议起一个静态服务器：

```bash
npx serve .
# 或
python -m http.server 8080
```

然后访问 `http://localhost:8080`。

## 部署到 GitHub Pages

1. 推送本目录到 GitHub 仓库（默认分支 `main`）。
2. 仓库 **Settings → Pages** 选择 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)`。
3. 等待一分钟，访问 `https://<username>.github.io/lifeng-ctfhub/`。

本项目已包含 `.nojekyll`，无需额外配置。

## 目录结构

```text
lifeng-ctfhub/
├── index.html
├── assets/
│   ├── app.js          # 交互、flag 校验、工具箱、本地进度
│   ├── challenges.js   # 题目数据（24 道）
│   ├── styles.css
│   └── favicon.svg
├── LICENSE             # PolyForm Noncommercial 1.0.0（代码）
├── LICENSE-CONTENT.md  # CC BY-NC-SA 4.0（内容）
├── .nojekyll
└── README.md
```

## flag 校验说明

为了不把答案明文写进页面，提交内容会先做一次 FNV-1a 哈希，再与题目中预置的哈希比较。这是**练习用的轻量校验**，不是安全机制；请勿把它当作真实的认证或防作弊方案。

## 题目范围与边界

- 所有域名、账号、日志与数据均为虚构（`.test` / 文档保留地址）。
- 题目只覆盖基础概念与最小验证，不包含真实目标、批量工具或武器化利用。
- 请勿将本站技术用于任何未授权系统；真实测试必须有书面授权，并遵守当地法律法规。

## 与主站的关系

主站「砺锋 LIFENG 攻防进阶平台」提供系统课程、仿真靶场、代码审计与综合演练；本仓库是独立的巩固题库，两者共用名称与视觉语言，但分别部署、分别维护。

- 主站：<https://lifeng-academy-yn0wku233h1.qoder.zone>
- 主站仓库：<https://github.com/kabaker915/lifeng-platform>

## 许可

- **代码**：PolyForm Noncommercial License 1.0.0，全文见 [LICENSE](./LICENSE)。禁止任何商业使用。
- **课程、题目与文档内容**：CC BY-NC-SA 4.0，见 [LICENSE-CONTENT.md](./LICENSE-CONTENT.md)。允许非商业的转载、改编与教学使用，需保留署名并以相同方式共享。

Required Notice: Copyright 2026 kabaker915 (砺锋 LIFENG). Licensed under the PolyForm Noncommercial License 1.0.0. Commercial use is prohibited.

欢迎提 issue 或 pull request 补充题目与修正错误。请保留署名与非商用条款。
