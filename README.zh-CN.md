# Rill

[English](README.md) | **简体中文**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Main CI](https://github.com/hughzadora/rill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)

**原生优先的工程标准与可选技能 · 未发布候选版本**

Rill 定义项目自身的质量下限，而非强制 Agent 框架。明确的任务直接使用原生工具；产品意图未决时使用上游原版方法。Bun 工作区演示如何用 Turborepo 协调原生检查，Claude Code 和 Codex 共用的 8 个 Skill 市场包保留为可选、自包含的备用路线。

[安装](#快速开始) · [入口验收示例](.github/CONTRIBUTING.md#exercise-the-installed-entry) · [工程手册](plugins/rill/skills/rill/references/engineering.md) · [架构地图（英文）](docs/architecture.md) · [问题反馈](https://github.com/hughzadora/rill/issues)

## 导航

- [目的](#目的)
- [架构](#架构)
- [功能矩阵](#功能矩阵)
- [快速开始](#快速开始)
- [历史基线](#历史基线)
- [文档与支持](#文档与支持)
- [关于与致谢](#关于与致谢)
- [许可证](#许可证)

## 目的

- 明确并强制执行质量、安全、隐私、可靠性与恢复结果。
- 让工程执行保持原生，归属宿主与消费项目。
- 提供小型默认参考配置，由项目自行固定、锁定和验证。
- 让交付证据绑定所属 Issue 和精确候选版本。

## 架构

![Rill 插件和工作区验证流程](assets/architecture.svg)

`一句话需求 → 原生调研 → 明确范围或直接使用上游方法（APM 可选）→ 所属 GitHub Issue → 项目自身门禁 → PR / CI → 分别授权的发布或部署`。Rill 市场包只作为独立的备用路线。失败案例先转化为项目回归测试，共享标准仅依据跨项目证据和审查更新。

[架构参考](README.md#architecture)涵盖 OpenAI 的仓库约束、Anthropic 的渐进式加载与任务评估、Shopify 的短反馈周期和 Cloudflare 的隔离执行。这些先例不代表 Rill 的实测效果。

## 功能矩阵

| 领域            | Rill 要求                                                    | 原生归属             |
| --------------- | ------------------------------------------------------------ | -------------------- |
| 工程结果        | 质量、安全、隐私、可靠性、恢复与发布结果均为强制要求。       | 项目、宿主、CI       |
| 参考配置        | 按技术栈提供默认工具链；项目自行锁定兼容版本。               | 项目清单与锁文件     |
| 交付流程        | Issue 拥有需求；PR 拥有精确候选证据；使用分支/PR 集成。      | GitHub 与宿主        |
| 验证            | 在精确候选上运行原生 lint、format、类型、测试与 CI。         | 项目门禁与 CI        |
| 安全            | 证据脱敏、密钥扫描、明确回滚与不可变发布。                   | 项目门禁与发布工作流 |
| Agent 方法      | 明确任务直接开发；存在歧义时使用原版方法；可选内置备用路线。 | 受支持宿主与 Agent   |
| 可选 Skill 分发 | Microsoft APM 锁定原版文件与项目内完整性；非必需构建工具。   | 项目清单与锁文件     |

## 快速开始

### 选择原生路线

- **范围明确：** 使用项目原生工具、所属 Issue、测试和必需门禁。无需插件或 APM；不重复确认已经批准的设计。
- **实质歧义：** 完整使用 [Matt Pocock grilling](https://github.com/mattpocock/skills) 和 [Superpowers brainstorming](https://github.com/obra/superpowers) 原版方法，经确认后通过 writing-plans 拆分可验证任务。使用原生结构化选择解决关键产品决策；设计和计划落在所属 Issue 或原生任务，而非重复文档。
- **可选 APM：** 用 [APM 参考清单](apm.yml) 和[锁文件](apm.lock.yaml)安装项目内原版技能。准备好 [APM v1.0.1](https://github.com/microsoft/apm/releases/tag/v1.0.1)，从仓库根目录运行 `apm install --frozen --no-trust-bin` 和 `apm audit --ci`。原版文件不改写，生成的宿主目录不提交；普通验证不依赖 APM。

### 可选的原生市场备用路线

[市场目录](.claude-plugin/marketplace.json)指向[同一插件包](plugins/rill/)，其中包含 [Claude Code](plugins/rill/.claude-plugin/plugin.json) 和 [Codex](plugins/rill/.codex-plugin/plugin.json) 清单。候选版本尚未发布。保留既有原生市场路线作为独立、自包含的备用方案；默认不同时安装或激活两套方法。APM 的项目内安装尚不能证明可替代 Workspace 市场。

- **Claude Code** — 安装获准目录中的 `rill@rill`，选择使用内置工作流时显式调用 `/rill:rill`。
- **Codex** — Workspace 管理员从获准版本导入市场并管理可用范围，显式选择启用的 Rill Skill。本地验证不能证明 Workspace 已导入或成员已获访问权限。

直接试用 `让用户能输入盎司。`。在数量示例中，重量盎司和液量盎司的含义不同。Agent 应先调研，再通过原生界面确认一个关键选择，而不是自行猜测换算规则。明确的小修直接进入验证周期。[验收场景](.github/CONTRIBUTING.md#exercise-the-installed-entry)提供预期行为。

- [rill](plugins/rill/skills/rill/SKILL.md) 是可选的内置备用工作流；[grilling](plugins/rill/skills/grilling/SKILL.md)、[brainstorming](plugins/rill/skills/brainstorming/SKILL.md) 和 [visual-companion](plugins/rill/skills/visual-companion/SKILL.md) 保留既有适配版调研方法。
- [writing-plans](plugins/rill/skills/writing-plans/SKILL.md)、[rebuild](plugins/rill/skills/rebuild/SKILL.md)、[github-actions](plugins/rill/skills/github-actions/SKILL.md) 和 [phase-acceptance](plugins/rill/skills/phase-acceptance/SKILL.md) 保留完整的备用计划、恢复、CI 与验收方法。

### 验证和采用参考配置

安装 Git 与 mise 后，在仓库根目录运行。参考配置面向 Linux x64，其他平台尚未验证。

```sh
mise install
bun install --frozen-lockfile
mise run verify
```

[Turbo](turbo.json) 协调仓库检查与[示例工作区](examples/typescript/package.json)的任务。确定性的代码检查可复用本地结果。密钥扫描、工作流检查、EditorConfig、链接检查和依赖审计每次都执行。按[采用步骤](.github/CONTRIBUTING.md#adopt-the-native-reference)适配自己的项目。

## 历史基线

[v0.1.45 发布](https://github.com/hughzadora/rill/releases/tag/v0.1.45) 保持不可变。已有市场订阅可能跟随 `main`。保留现有安装，切换前完成[隔离迁移与恢复检查](.github/CONTRIBUTING.md#marketplace-migration-and-recovery)。候选验证不进行线上同步。

## 文档与支持

- [工程手册与贡献标准](.github/CONTRIBUTING.md)
- [Agent 入口](AGENTS.md)
- [原生 TypeScript 参考示例](examples/typescript/)
- [安全策略](.github/SECURITY.md)
- [Issues](https://github.com/hughzadora/rill/issues) 与 [Releases](https://github.com/hughzadora/rill/releases)

## 关于与致谢

Rill 沿用 v0.1.45 的插件图标和市场标识。[随包署名与 MIT 许可](plugins/rill/skills/rill/references/engineering.md#acknowledgments)列出了备用适配方法和对应源码版本；可选 APM 锁文件记录原版上游文件。

- Jesse Vincent 的 [Superpowers](https://github.com/obra/superpowers) 提供头脑风暴、构建者检查和计划方法。APM 路线使用原版；内置备用路线适配 Issue 归属和原生交互，使用宿主预览替代上游服务器。
- [Matt Pocock 的 Skills](https://github.com/mattpocock/skills) 提供完整的分轮质询方法；内置备用路线适配原生决策界面。
- Lauren Tan 的 [pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack) 提供 8 项完整工程原则，不包含模型调度器。
- yuwen-cool 的 [actions-speedup](https://github.com/yuwen-cool/actions-speedup) 为 CI 诊断提供了方法。

[Microsoft APM](https://github.com/microsoft/apm) 提供可选项目依赖与完整性工具。参考配置使用 [GitHub](https://github.com)、[Bun](https://bun.sh)、[Turborepo](https://turborepo.com)、[mise](https://mise.jdx.dev)、[Oxc](https://oxc.rs)、[Lefthook](https://github.com/evilmartians/lefthook)、[Gitleaks](https://github.com/gitleaks/gitleaks)、[Knip](https://knip.dev)、[dependency-cruiser](https://github.com/sverweij/dependency-cruiser) 和 [EditorConfig](https://editorconfig.org)。

## 许可证

Rill 采用 [MIT 许可证](LICENSE)分发。
