# Rill

[English](README.md) | **简体中文**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Main CI](https://github.com/hughzadora/rill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)

**原生工程技能与参考配置 · 未发布候选版本**

Rill 为 Claude Code 和 Codex 提供一套包含工程手册和 8 个 Skill 的插件。Bun 工作区演示如何用 Turborepo 协调原生检查。各项目自行管理工具、权限、配置和质量门禁。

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

`GitHub Issue → Claude Code 或 Codex 中的 Rill Skills → Bun 工作区与 Turbo → PR / CI → 分别授权的发布或部署`。失败案例反馈到项目测试与约束。

## 功能矩阵

| 领域       | Rill 要求                                               | 原生归属             |
| ---------- | ------------------------------------------------------- | -------------------- |
| 工程结果   | 质量、安全、隐私、可靠性、恢复与发布结果均为强制要求。  | 项目、宿主、CI       |
| 参考配置   | 按技术栈提供默认工具链；项目自行锁定兼容版本。          | 项目清单与锁文件     |
| 交付流程   | Issue 拥有需求；PR 拥有精确候选证据；使用分支/PR 集成。 | GitHub 与宿主        |
| 验证       | 在精确候选上运行原生 lint、format、类型、测试与 CI。    | 项目门禁与 CI        |
| 安全       | 证据脱敏、密钥扫描、明确回滚与不可变发布。              | 项目门禁与发布工作流 |
| Agent 方法 | 适用时使用已安装的 pstack，也可直接使用宿主原生工具。   | 受支持宿主与 Agent   |

## 快速开始

### 安装和使用插件

[市场目录](.claude-plugin/marketplace.json)指向[同一插件包](plugins/rill/)，其中包含 [Claude Code](plugins/rill/.claude-plugin/plugin.json) 和 [Codex](plugins/rill/.codex-plugin/plugin.json) 清单。候选版本尚未发布。以下安装方式仅适用于已获授权的目录版本。

- **Claude Code** — 在原生插件管理器中添加可信的 `hughzadora/rill` 市场，安装 `rill@rill`，核对来源与版本。在消费项目中运行 `/rill:rill`。
- **Codex** — Workspace 管理员从获准版本的 `.claude-plugin` 导入仓库市场并管理可用范围。成员在项目中选择已启用的 Rill Skill。本地包支持取决于宿主版本。本地验证无法证明 Workspace 已导入或成员已获访问权限。

[主 Skill](plugins/rill/skills/rill/SKILL.md) 随包提供[工程手册](plugins/rill/skills/rill/references/engineering.md)。可使用宿主已提供的上游 pstack 工作流，也可按各 Skill 的说明直接执行。视觉比较使用原生预览或文字，无需启动服务器。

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

Rill 沿用 v0.1.45 的插件图标和市场标识。[随包署名与 MIT 许可](plugins/rill/skills/rill/references/engineering.md#acknowledgments)列出了改编方法和对应源码版本。

- Jesse Vincent 的 [Superpowers](https://github.com/obra/superpowers) 为方案比较、计划和视觉反馈提供了参考。
- [Matt Pocock 的 Skills](https://github.com/mattpocock/skills) 为结构化计划质询提供了方法。
- Lauren Tan 的 [pstack](https://github.com/cursor/plugins/tree/main/pstack) 为执行原则提供了参考。宿主已安装时可使用原版工作流。
- yuwen-cool 的 [actions-speedup](https://github.com/yuwen-cool/actions-speedup) 为 CI 诊断提供了方法。

参考配置使用 [GitHub](https://github.com)、[Bun](https://bun.sh)、[Turborepo](https://turborepo.com)、[mise](https://mise.jdx.dev)、[Oxc](https://oxc.rs)、[Lefthook](https://github.com/evilmartians/lefthook)、[Gitleaks](https://github.com/gitleaks/gitleaks)、[Knip](https://knip.dev)、[dependency-cruiser](https://github.com/sverweij/dependency-cruiser) 和 [EditorConfig](https://editorconfig.org)。

## 许可证

Rill 采用 [MIT 许可证](LICENSE)分发。
