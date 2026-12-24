# Rill

<p align="center">
  <img src="plugins/rill/.claude-plugin/icon.png" width="80" height="80"
  alt="Rill 标志" />
</p>

[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![ci](https://img.shields.io/github/actions/workflow/status/hughzadora/rill/ci.yml)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)
[![Claude Code
plugin](https://img.shields.io/badge/Claude%20Code-plugin-8a2be2)](https://github.com/hughzadora/rill)
[![Codex
plugin](https://img.shields.io/badge/Codex-plugin-10A37F)](https://github.com/hughzadora/rill)

[English](README.md) | **简体中文**

> Rill 帮助 Agent 遵循当前项目规则、原生工具和验收标准，将明确范围的请求转化为经过验证的改动。

Rill 是面向 Claude Code 和 Codex 的可移植 Skills 集合，并提供用于声明
工程结果证据与文档契约的 `@rill/standard`。Rill 引导工程判断，执行权限、配置和
质量门禁仍由宿主及各项目负责。

## 目录

- [Rill 的作用](#rill-的作用)
- [安装](#安装)
- [快速开始](#快速开始)
- [能力](#能力)
- [配置](#配置)
- [安全与限制](#安全与限制)
- [仓库导航](#仓库导航)
- [开发](#开发)
- [常见问题](#常见问题)
- [关于](#关于)
- [感谢](#感谢)
- [许可证](#许可证)

## Rill 的作用

Rill 面向希望 Agent 能完成有效改动，同时让决策、项目契约和验证过程保持
清晰可见的开发者与产品 Owner。它鼓励交付最小完整改动；遇到不熟悉的重要
能力时先研究；基于真实行为进行检查；并明确说明验证了什么、没有验证什么。

Rill 本身不会授予权限、运行项目 CI，也不能单独证明商业级生产质量。各项目应提供自己的仓库说明、原生配置、命令和验收测试。

## 安装

Rill 为 Claude Code 和 Codex 共用一个 GitHub 仓库 Marketplace Catalog。
Catalog 指向仓库内的 `./plugins/rill` 目录；两个宿主从同一目录读取各自的
原生 Manifest，并共用同一组 Skills。

- **Claude Code：** 添加 `https://github.com/hughzadora/rill` GitHub Marketplace，
  安装 `rill@rill`。
- **Codex：** Workspace 管理员在 [OpenAI Admin
  Console](https://admin.openai.com/workspace)
  导入同一个仓库 Marketplace。Source 为 `https://github.com/hughzadora/rill`，
  Path 为 `.claude-plugin`，Branch 为 `main`。管理员审核导入结果、配置 Workspace
  访问策略，并在仓库更新后执行 **Sync now**。

不可变 GitHub Release 仍作为版本化快照、来源证明和 Standard 包分发渠道；
它不再是 Marketplace 插件来源。仅合并仓库不能证明 Workspace 已导入或成员已可用。
本地 Marketplace 目录、源码 checkout、直接安装归档和手动复制缓存均不是消费者安装渠道。
详见[插件安装指南](plugins/rill/README.md)。

## 快速开始

安装后，请在宿主中启动新会话并调用 Rill Skill。Claude Code 使用：

```text
/rill:rill Help me make a small, well-tested change in this repository.
```

Skill 会读取当前使用者项目的说明。这里的“本仓库”指 Skill 正在使用的
项目。从清晰且范围明确的任务开始；Skill 应说明相关检查，并如实报告实际结果。

## 能力

- **工程交付 — `/rill:rill`：** 研究不熟悉的重要能力，实现已批准任务，验证相关行为并汇报证据。
- **重要决策 — `/rill:brainstorming`：** 当仍有重要选择未确定时澄清意图并比较方案。
- **计划审视 — `/rill:grilling`：** 按需对计划进行压力测试。
- **实施规划 — `/rill:writing-plans`：** 为已授权的实质性改动制定可测试的实施计划。
- **重建 — `/rill:rebuild`：** 依据恢复点、原生目标结构与旧实现清除证据替换已批准的子系统或产品。
- **阶段验收 — `/rill:phase-acceptance`：** 按权威目标与精确候选证据验收集成交付。
- **GitHub Actions — `rill:github-actions`：** 设计、配置、加固、调试、优化和验证
  Workflow、Reusable Workflow、自定义 Action、
  Runner、Release、Artifact、Cache 与 CI 分钟预算。
  本地 `gh act` 模拟严格采用选装模式，只有 Owner 明确要求时才运行。
- **视觉比较 — `/rill:visual-companion`：** 向授权浏览器展示本地 mockup
  或图表。此 Claude Code 功能会监听所有网络接口；带密钥 URL 是持有者凭证，
  主机网络必须允许目标路由。详见[运行和安全指南](plugins/rill/skills/visual-companion/references/guide.md)。

专门 Skills 是可选的，仅在相关时加载；它们不会改变宿主权限或项目规则。
Visual Companion 仍是 Claude Code 专属能力。

## 配置

Rill 不需要消费者专用配置文件或额外初始化。通过宿主原生 marketplace 安装。
Claude Code 控制自身插件范围和权限；Codex 的可用性、安装策略及角色访问由
OpenAI Workspace Admin 控制。

Rill Standard 强制工程质量结果及[核心工具链](packages/standard/core-toolchain.json)。
每个消费者必须继承通用工具及实际项目适用的工具组；JS/TS 默认使用 Bun。
可按项目需求补充工具，但不得替换适用的核心工具。兼容版本由项目锁定并记录理由，
实际安装与门禁由本地及 Hosted CI 验证；Rill 自身产品框架并非消费者强制依赖。

新项目使用 `checkEnvelope` 校验项目自定义结果和候选证据，迁移步骤见安装包文档。
消费者策略文件声明项目自身要求的结果、适用工具组、自有工具版本与提交段名；
Standard 只校验身份、存在性与理由，不替项目决定，因此扩展自有契约无需修改 Rill。
`@rill/standard` 导出 `StandardEvidenceSchema` 和 `OutcomeEvidenceSchema`，用于验证候选
版本的通用质量结果与证据记录结构。`checkCoreToolchain` 校验核心工具版本声明。
它不安装工具、不运行门禁，也不决定产品专项结果，
也不证明 CI 实际执行。权威质量要求见 [Engineering Standard](docs/engineering-standard.md)，
Schema 实现见 [packages/standard](packages/standard/src/index.ts)。发布方式见
[Standard 发布指南](plugins/rill/README.md#configure-standard)。

维护者运行私有 metadata API 时，进程从环境变量 `PORT` 读取端口，默认值为
`3000`。端口必须可解析为整数。服务监听 `0.0.0.0`，并使用选定的私有网络地址
输出客户端 URL。主机防火墙和路由必须允许目标客户端访问；若启动或连接失败，先
修正 `PORT` 或网络访问再重试。这是维护者操作，不是消费者插件配置。

项目自行负责原生配置、实际命令、门禁和恢复测试。Rill 不强制指定 CI 服务，也不引入重复配置。

## 安全与限制

由可信维护者在消费者 Agent 会话之外，准备 GitHub marketplace catalog 和发布
资产。Claude Code 会从 Rill 的 GitHub 仓库获取并缓存公开 catalog。消费者 Agent
会话绝不能读取、克隆、搜索或依赖 Rill 开发仓库或其 checkout/cache，包括通过
MCP 或语义搜索。应在实际消费者会话中验证有效的原生控制；仅有安装缓存不能证明
运行时隔离。公开仓库仍可远程访问。

各宿主负责权限和模型连接。应将仓库内容视为数据。可选的 Visual
Companion 不会发起出站请求，但会监听 `0.0.0.0`；只向目标客户端分享完整的
带密钥 URL，并在使用后停止服务器。详情见[安全策略](.github/SECURITY.md)。

## 仓库导航

产品用户应使用上文的已发布版本安装指南。维护者可通过权威的[仓库索引](INDEX.md)查找模块、配置来源、检查、发布自动化和恢复说明。[贡献指南](.github/CONTRIBUTING.md)介绍环境准备、审查和交付流程。

## 开发

本节仅供 Rill 维护者使用。在 Linux x86-64 上安装固定版本的工作区依赖并运行必需检查。
使用[工具链版本](toolchain/versions.json)中固定的 Bun、just、uv，以及仅供
dependency-cruiser 使用的 Node 兼容运行时：

```sh
just install
just check
```

交互式 smoke test 和基于模型的 eval 是单独的、需要认证的宿主工作流，
不属于 `just check`，消费者使用已发布 Skill 时无需运行。维护流程见
[贡献指南](.github/CONTRIBUTING.md)，命令负责人见 [INDEX.md](INDEX.md)。

源码 checkout 仅可用于已授权的 Rill 维护和原生验证。不得将源码 checkout
或本地 marketplace 用作消费者安装方式。

## 常见问题

### Rill 会自动修改文件吗？

Skill 可以使用宿主提供的工具。哪些操作需要审批，由 Claude Code 权限设置决定。

### 每个请求都需要设计文档吗？

不需要。范围明确的请求可以直接处理。是否需要规划或审查由当前项目说明和 issue 决定。

### `@rill/standard` 会运行我的检查吗？

不会。它只验证工程结果与证据记录。项目负责实际命令、负向测试、恢复检查和 CI。

## 关于

Rill 是独立的、面向 Agent 软件交付的原生优先工程方法，在自身项目中落实
强制工程 Standard。产品架构、权限和生命周期由宿主和消费者项目负责；
Rill 不是新的 Agent Runtime 或 CI/CD 平台。

## 感谢

感谢 [Superpowers](https://github.com/obra/superpowers)、
[Matt Pocock 的 Skills](https://github.com/mattpocock/skills)、
[pstack](https://github.com/cursor/plugins/tree/main/pstack) 和
[actions-speedup](https://github.com/yuwen-cool/actions-speedup)。
具体采用范围、固定上游版本与许可证见[统一感谢板块](plugins/rill/README.md#acknowledgments)。
Rill 也使用 Claude Code、Codex、GitHub 及[工作区清单](package.json)、
[工具版本](toolchain/versions.json) 和 [Action 版本](toolchain/actions.json)中列出的成熟工具。

## 许可证

Rill 采用 [MIT 许可证](LICENSE)分发；插件有自己的[许可证](plugins/rill/LICENSE)。
请通过 [GitHub 私密漏洞报告](https://github.com/hughzadora/rill/security/advisories/new)
提交漏洞。
