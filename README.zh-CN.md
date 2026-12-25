# Rill

[English](README.md) | **简体中文**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Main CI](https://github.com/hughzadora/rill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)

[![Release](https://img.shields.io/github/v/release/hughzadora/rill)](https://github.com/hughzadora/rill/releases/latest)

**原生优先的工程标准与集成技能**

Rill 定义项目自身的质量下限，而非新 Agent 运行时。明确的任务直接使用原生工具；存在实质歧义时，Explore 先主动调研成熟与前沿上游方案，再由集成的 grilling 和 brainstorming 确认需求。Claude Code 与 Codex 共用自包含原生 Skill，保留上游方法，仅适配文档及交互。Bun 工作区演示用 Turborepo 协调原生检查。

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
- 保持唯一英文项目权威定义，以 README 作为结构门户并维护中文翻译镜像；基于可归因的实际任务证据改进 Skill，而不进行例行复盘。

## 架构

![Rill 插件和工作区验证流程](assets/architecture.svg)

`一句话需求 → 原生范围判断 → 明确任务直做或 Explore → grilling + brainstorming 联合决策 → 已批准的 GitHub Issue → 项目自身门禁 → PR / CI → 分别授权的发布或部署`。纯探索止于证据。失败案例先转化为项目回归测试，共享标准依据跨项目证据和审查更新。

[架构参考](README.md#architecture)涵盖 OpenAI 的仓库约束、Anthropic 的渐进式加载与任务评估、Shopify 的短反馈周期和 Cloudflare 的隔离执行。这些先例不代表 Rill 的实测效果。

## 功能矩阵

| 领域       | Rill 要求                                                 | 原生归属           |
| ---------- | --------------------------------------------------------- | ------------------ |
| 工程结果   | 质量、安全、隐私、可靠性、恢复与发布结果均为强制要求。    | 项目、宿主、CI     |
| 参考配置   | 按技术栈提供默认工具链；项目自行锁定兼容版本。            | 项目清单与锁文件   |
| 交付流程   | Issue 拥有需求；PR 拥有精确候选证据；使用分支/PR 集成。   | GitHub 与宿主      |
| 验证       | 在精确候选上运行原生 lint、format、类型、测试与 CI。      | 项目门禁与 CI      |
| 安全       | 证据脱敏、密钥扫描、明确回滚与不可变发布。                | 项目门禁与授权发布 |
| Agent 方法 | 明确任务直接开发；实质歧义触发 Explore 与集成的上游方法。 | 受支持宿主与 Agent |
| 源码溯源   | APM 仅供维护者在隔离环境锁定原版素材，不是消费项目依赖。  | 维护者清单与锁文件 |

## 快速开始

### 原生市场与按范围分流

[市场目录](.claude-plugin/marketplace.json)指向[同一插件包](plugins/rill/)，其中包含 [Claude Code](plugins/rill/.claude-plugin/plugin.json) 和 [Codex](plugins/rill/.codex-plugin/plugin.json) 清单。安装经过核验的 Git 标签版本，并采用[原生项目入口](.github/CONTRIBUTING.md#adopt-the-native-agent-entry)。

- **Claude Code** — 添加经过核验的 GitHub 市场版本，安装 `rill@rill`；`/rill:explore` 与 `/rill:rill` 也可显式调用。
- **Codex** — Workspace 管理员从获准版本导入市场并管理可用范围，使用启用的 Explore Skill。本地验证不能证明 Workspace 已导入或成员已获访问权限。
  Claude Code 首次安装可固定到已发布的市场版本：

```sh
claude plugin marketplace add hughzadora/rill#v0.1.48
claude plugin install rill@rill
```

- **明确的常规任务：** 直接使用项目原生工具及测试；保留已经批准的设计，无需 Explore 或重复确认。
- **实质歧义或复杂需求：** [Explore](plugins/rill/skills/explore/SKILL.md) 优先使用已配置且获授权的 Advisor 角色，在实现前主动调研真实问题、成熟替代及前沿方案。意图未决时联合唤醒 [grilling](plugins/rill/skills/grilling/SKILL.md) 与 [brainstorming](plugins/rill/skills/brainstorming/SKILL.md)，用原生结构化界面处理同一个决策前沿；批准 Issue 后才使用 [writing-plans](plugins/rill/skills/writing-plans/SKILL.md)。纯探索止于证据，不进入开发。

直接试用 `让用户能输入盎司。`。参考示例中，质量盎司和液量盎司含义不同。Agent 应先调查现有标准与方案，再通过原生选择确认关键决策，而不是自行猜测换算规则。明确的小修直接进入验证。[验收场景](.github/CONTRIBUTING.md#exercise-the-installed-entry)提供预期行为。

原生 Skill：[rill](plugins/rill/skills/rill/SKILL.md)、[explore](plugins/rill/skills/explore/SKILL.md)、[grilling](plugins/rill/skills/grilling/SKILL.md)、[brainstorming](plugins/rill/skills/brainstorming/SKILL.md)、[visual-companion](plugins/rill/skills/visual-companion/SKILL.md)、[writing-plans](plugins/rill/skills/writing-plans/SKILL.md)、[rebuild](plugins/rill/skills/rebuild/SKILL.md)、[github-actions](plugins/rill/skills/github-actions/SKILL.md)、[phase-acceptance](plugins/rill/skills/phase-acceptance/SKILL.md)。手册规定按比例界定范围、独立验收目标与证据分级；Skill 负责路由这些结果，实际执行仍由项目原生门禁、宿主控制与真实证据保证。

可选的 [APM 清单](apm.yml)和[锁文件](apm.lock.yaml)仅用于维护者在隔离环境核验上游原版源码。不要在消费项目里与 Rill 同时安装未适配的原版 Skill。它不是另一套工作流或必需构建工具。

### 验证和采用参考配置

安装 Git 与 mise 后，在仓库根目录运行。参考配置面向 Linux x64，其他平台尚未验证。

```sh
mise install
bun install --frozen-lockfile
mise run verify
```

[Turbo](turbo.json) 协调仓库检查与[示例工作区](examples/typescript/package.json)的任务。确定性的代码检查可复用本地结果。密钥扫描、工作流检查、EditorConfig、链接检查和依赖审计每次都执行。按[采用步骤](.github/CONTRIBUTING.md#adopt-the-native-reference)适配自己的项目。

## 历史基线

[v0.1.45 发布](https://github.com/hughzadora/rill/releases/tag/v0.1.45)及其 Standard npm 和 CLI 工件保持不可变。从 v0.1.46 起发行形态为原生市场、项目自有手册和参考配置，不再发布旧 npm 包。已固定旧版 Standard 的项目须保留当前版本，另行迁移。保留现有安装并完成[迁移与恢复检查](.github/CONTRIBUTING.md#marketplace-migration-and-recovery)。仓库发布不等同于 Workspace 同步或商业验收。

## 文档与支持

- [工程手册与贡献标准](.github/CONTRIBUTING.md)
- [Agent 入口](AGENTS.md)
- [原生 TypeScript 参考示例](examples/typescript/)
- [安全策略](.github/SECURITY.md)
- [Issues](https://github.com/hughzadora/rill/issues) 与 [Releases](https://github.com/hughzadora/rill/releases)

## 关于与致谢

Rill 沿用 v0.1.45 的插件图标和市场标识。[随包署名与 MIT 许可](plugins/rill/skills/rill/references/engineering.md#acknowledgments)列出了既有适配方法和对应源码版本；维护者专用的 APM 锁文件记录原版上游文件。

- Jesse Vincent 的 [Superpowers](https://github.com/obra/superpowers) 提供头脑风暴、构建者检查和计划方法。Rill 适配 Issue 归属和原生交互，使用宿主预览替代上游服务器，其余方法保持完整。
- [Matt Pocock 的 Skills](https://github.com/mattpocock/skills) 提供完整的分轮质询方法；Rill 适配原生决策界面。
- Lauren Tan 的 [pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack) 提供 8 项完整工程原则，不包含模型调度器。
- yuwen-cool 的 [actions-speedup](https://github.com/yuwen-cool/actions-speedup) 为 CI 诊断提供了方法。

[OpenSpec explore](https://github.com/Fission-AI/OpenSpec/blob/4f1cfc7be541eb04ecb11f4356d2642bdf6c9d17/skills/openspec-explore/SKILL.md) 与 [Anthropic 研究工程](https://www.anthropic.com/research/multi-agent-research-system) 启发 Explore；[Microsoft APM](https://github.com/microsoft/apm) 提供维护者专用的上游源码完整性核验。参考配置使用 [GitHub](https://github.com)、[Bun](https://bun.sh)、[Turborepo](https://turborepo.com)、[mise](https://mise.jdx.dev)、[Oxc](https://oxc.rs)、[Lefthook](https://github.com/evilmartians/lefthook)、[Gitleaks](https://github.com/gitleaks/gitleaks)、[Knip](https://knip.dev)、[dependency-cruiser](https://github.com/sverweij/dependency-cruiser) 和 [EditorConfig](https://editorconfig.org)。

## 许可证

Rill 采用 [MIT 许可证](LICENSE)分发。
