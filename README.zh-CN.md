# Rill

[English](README.md) | **简体中文**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Main CI](https://github.com/hughzadora/rill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)

**工程标准与原生参考配置。**

Rill 为 Agent 驱动的软件交付定义强制工程结果和原生优先的参考配置。它引导决策与验证；各宿主和消费项目保留自己的工具、权限、配置与质量门禁。Rill 不是 Agent 运行时，也不是替代 CI/CD 平台。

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

![Rill 架构：GitHub Issue → pstack / Agent → 原生项目与门禁 → PR / CI → 授权发布 / 部署，并反馈到项目测试与不变量](assets/architecture.svg)

文本回退：`GitHub Issue → pstack / Agent → 原生项目与门禁 → PR / CI → 授权发布 / 部署`；失败反馈到项目测试与不变量。

## 功能矩阵

| 领域       | Rill 要求                                                | 原生归属             |
| ---------- | -------------------------------------------------------- | -------------------- |
| 工程结果   | 质量、安全、隐私、可靠性、恢复与发布结果均为强制要求。   | 项目、宿主、CI       |
| 参考配置   | 按技术栈提供默认工具链；项目自行锁定兼容版本。           | 项目清单与锁文件     |
| 交付流程   | Issue 拥有需求；PR 拥有精确候选证据；使用分支/PR 集成。  | GitHub 与宿主        |
| 验证       | 在精确候选上运行原生 lint、format、类型、测试与 CI。     | 项目门禁与 CI        |
| 安全       | 证据脱敏、密钥扫描、明确回滚与不可变发布。               | 项目门禁与发布工作流 |
| Agent 方法 | 使用原始 pstack 原生设置、实际可用模型预算与最小 Skill。 | 受支持宿主与 Agent   |

## 快速开始

安装 Git 与 mise 后，在仓库根目录运行。参考配置面向 Linux x64；其他平台尚未验证。以下命令是候选验证入口；本页不声称执行结果。

```sh
mise install
bun install --frozen-lockfile
mise run verify
```

在其他仓库采用参考配置，请遵循[原生配置采用步骤](.github/CONTRIBUTING.md#adopt-the-native-reference)。消费项目无需安装 Rill 运行时，也不依赖 Rill 发布。

## 历史基线

不可变的 [v0.1.45 发布](https://github.com/hughzadora/rill/releases/tag/v0.1.45) 是历史冻结基线。它是旧参考，不是新发布。

## 文档与支持

- [工程手册与贡献标准](.github/CONTRIBUTING.md)
- [Agent 入口](AGENTS.md)
- [原生 TypeScript 参考示例](examples/typescript/)
- [安全策略](.github/SECURITY.md)
- [Issues](https://github.com/hughzadora/rill/issues) 与 [Releases](https://github.com/hughzadora/rill/releases)

## 关于与致谢

Rill 是独立的、原生优先的工程标准与参考配置。

历史启发与改编来源：[Lauren Tan 的 pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack)、[Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195)、[Matt Pocock 的 Skills](https://github.com/mattpocock/skills/tree/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf) 和 [actions-speedup](https://github.com/yuwen-cool/actions-speedup/tree/58ff99879eb3644566889831caf056f016bb3888)。[v0.1.45 改编和许可证记录](https://github.com/hughzadora/rill/blob/v0.1.45/plugins/rill/README.md#acknowledgments) 保留了作者、确切版本和许可声明。新 Rill 直接采用上游 pstack，不再分发上述旧 Skill 改编。

当前直接使用的工具与平台：[GitHub](https://github.com)、[Bun](https://bun.sh)、[mise](https://mise.jdx.dev)、[Oxc](https://oxc.rs)、[Lefthook](https://github.com/evilmartians/lefthook)、[Gitleaks](https://github.com/gitleaks/gitleaks)、[Knip](https://knip.dev)、[dependency-cruiser](https://github.com/sverweij/dependency-cruiser) 和 [EditorConfig](https://editorconfig.org)。

## 许可证

Rill 采用 [MIT 许可证](LICENSE)分发。
