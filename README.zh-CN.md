# Rill

<p align="center">
  <img src="plugins/rill/.claude-plugin/icon.png" width="80" height="80" alt="Rill 标志" />
</p>

[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![ci](https://img.shields.io/github/actions/workflow/status/hughzadora/rill/ci.yml)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-8a2be2)](https://github.com/hughzadora/rill)

[English](README.md) | **简体中文**

> 本文是英文版 README.md 的镜像翻译，内容如有出入以英文版为准。
>
> 一套面向可重复 Agent 软件生产的可移植基线：以一致的质量门禁、精心设计的产品体验和适度验证交付可用的商业级软件。

## 安装

```sh
claude plugin install rill --marketplace https://github.com/hughzadora/rill.git
```

在 Claude Code 中运行 `/rill:rill` 使用工程技能；运行 `/plugin` 浏览 Rill 的其他技能。

## 目录

- [Rill 是什么](#rill-是什么)
- [工作方式](#工作方式)
- [快速开始](#快速开始)
- [技能](#技能)
- [仓库开发](#仓库开发)
- [故障排查](#故障排查)
- [常见问题](#常见问题)
- [安全与隐私](#安全与隐私)
- [许可证与出处](#许可证与出处)

## Rill 是什么

Rill 是 Claude Code 插件和 `@rill/standard` 软件包。它的技能用于引导工程
判断；工具权限和执行仍由 Claude Code 控制。目标是在非技术 Owner 和有限资源的约束下，
实现可重复的纯 Agent 与单 Agent 交付，而不是照搬大型企业的组织流程。Standard 声明最低工具链，
Skills 引导产品与工程判断。实际项目拥有自己的配置、质量门禁和验收。

- 清晰且边界明确的改动直接进行，并运行适当的检查。
- 新能力先研究仓库、宿主原生能力和维护中的上游方案。只有存在明确缺口时
  才编写定制代码。
- Agent 根据证据解决普通事实和可逆的技术选择。只有未解决的重要决定才通过
  Claude Code 原生选择框交由 Owner，并将推荐选项排在第一位。
- 验证结果说明实际运行了什么，以及证据能证明什么。

Rill 不是 Agent 运行时。它不能授予权限、替代宿主的审批控制，也不提供
平行任务追踪器。

## 工作方式

```mermaid
flowchart LR
    Request["请求"] --> Bounded{"清晰且边界明确？"}
    Bounded -->|"是"| Change["完成最小完整改动"]
    Bounded -->|"否 / 新能力"| Research["检查仓库和现有能力"]
    Research --> Gap{"存在明确缺口或未决的重要决定？"}
    Gap -->|"存在缺口"| Change
    Gap -->|"重要决定"| Owner["通过宿主询问 Owner"]
    Gap -->|"没有"| Reuse["使用现有能力"]
    Owner --> Change
    Change --> Verify["验证可观察行为"]
    Reuse --> Verify
    Verify --> Evidence["报告证据和限制"]
```

仓库的 `AGENTS.md` 和所属 issue 定义范围、必需门禁和恢复方式。根技能
`rill` 负责引导判断；只有相关时才加载专门技能。

## 快速开始

这会为当前用户安装最新发布版本。如果 Claude Code 提示需要重新加载插件，
按提示操作，然后调用主技能：

```text
/rill:rill Help me make a small, well-tested change in this repository.
```

运行 `/plugin` 浏览其他技能，或查看[插件包含的功能](plugins/rill/README.md)。

如果 `rill` 已从同一个 Git 来源登记，重新运行上方命令即可；Claude Code 会报告
marketplace 和插件已存在。如果同名 marketplace 指向其他来源，先运行
`claude plugin marketplace remove rill --scope user` 移除用户级冲突登记，再运行安装命令。
受管理的 marketplace 冲突需要由管理员处理。Claude Code 会拒绝添加与现有登记来源
冲突的 marketplace。

开发预览时，在临时会话中直接加载检出的插件目录：

```sh
claude --plugin-dir "$PWD/plugins/rill"
```

## 技能

| 技能               | 用途                                                               |
| ------------------ | ------------------------------------------------------------------ |
| `rill`             | 证据驱动工程工作的默认入口。                                       |
| `brainstorming`    | 头脑风暴或存在未决产品选择时，澄清意图并比较方案。                 |
| `grilling`         | 按依赖关系构成的决策树，对你要求压力测试的计划进行审视。           |
| `rebuild`          | 在 issue 批准的重建中替换子系统，并设置恢复和清理门槛。            |
| `visual-companion` | 通过 LAN 浏览器展示 mockup 和图表，可从 SSH/Tailscale 客户端访问。 |

技能用于指导行为；它们不会授予访问权限或修改 Claude Code 的权限设置。仓库
专属说明对项目规则具有优先权。

## 仓库开发

Rill 开发目标为 Linux x86-64。安装固定版本的工具链和依赖，然后运行仓库
门禁：

```sh
just install
just check
```

常用命令：

| 目的                         | 命令                               |
| ---------------------------- | ---------------------------------- |
| 运行工作区测试               | `just test`                        |
| 格式化文件                   | `just format`                      |
| 运行行为评估                 | `just evals`                       |
| 运行交互式工作流冒烟测试     | `just smoke`                       |
| 启动本地 API                 | `just api`                         |
| 检查工作流语法               | `just workflow-lint`               |
| 列出某个 main 提交的发布序列 | `just release-sequence <main-sha>` |

`just evals` 和 `just smoke` 需要已认证的 Claude Code 环境，且不属于
`just check`。默认情况下，eval 配方使用 `justfile` 中配置的模型；它不能衡量
普遍的软件开发效率。

插件位于 `plugins/rill/`。`@rill/standard` 在 `packages/standard/` 定义可移植
的工具链契约。运行 `just api` 时，`apps/api/` 中的私有 Bun API 会绑定 `0.0.0.0`
（默认端口 `3000`，可通过 `PORT` 配置），并输出使用 Tailscale IPv4 或私有 LAN
IPv4 的客户端 URL。它只提供文档定义的项目标识和 Standard 工具链基线，不提供仓库
文件或凭据；目标客户端还需要可用的防火墙规则和网络路由。

环境配置、分支、worktree、检查、pull request 和清理流程见
[CONTRIBUTING](.github/CONTRIBUTING.md)。长期工程规则见 [AGENTS.md](AGENTS.md)；
仓库架构和工具链说明见 [Agent Development
Handbook](docs/agent-development.md)。

## 故障排查

| 现象                           | 检查方法                                                                                                                                                        |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 找不到 `/rill:rill`            | 运行 `claude plugin list`，检查 `rill` 是否启用，然后启动新的 Claude Code 会话。                                                                                |
| Marketplace 或插件安装失败     | 检查 GitHub 连通性和 Claude Code CLI 版本，然后运行 `claude plugin marketplace list`。                                                                          |
| 测试开始前 `just check` 已失败 | 运行 `just toolchain`，对照 `.bun-version` 和 `toolchain/versions.json` 检查已安装版本，然后重跑失败的配方。                                                    |
| Eval 无法启动                  | 确认 Claude Code 已认证且网络可用。`just evals` 按设计独立于 `just check`。                                                                                     |
| 无法打开 Visual Companion 页面 | 检查启动命令输出的 JSON，使用包含 session key 的完整 URL，并确认本地服务器仍在运行。参见 [使用指南](plugins/rill/skills/visual-companion/references/guide.md)。 |

## 常见问题

### Rill 会自动修改文件吗？

`rill` 技能可以使用宿主提供的工具完成请求中的改动。哪些工具调用需要审批，
由 Claude Code 的权限设置控制。

### 每项任务都要写设计文档或经过审批吗？

不需要。Rill 遵循请求和仓库说明。边界明确的工作可以直接进行。仓库可能对特定
工作要求记录和审查；Rill 不会添加通用的 `docs/specs/` 门禁。

### Rill 会替代 GitHub issues 或 Claude Code 吗？

不会。Claude Code 提供执行和权限控制。当仓库使用 GitHub issues 时，issue 和
pull request 仍然是协作记录。

### Visual Companion 会把项目数据发送到某项服务吗？

Companion 服务器绑定 `0.0.0.0`，不发起出站网络请求；返回的带密钥 URL 优先使用
Tailscale IPv4，其次使用私有 LAN IPv4。信任边界见 [SECURITY](.github/SECURITY.md)。

## 安全与隐私

工具访问和模型连接由 Claude Code 控制。Rill 提供工作流指导，不能自行授予权限
或绕过宿主确认。技能从仓库读取的内容都应视为数据。

插件不会向外部服务发送仓库内容。模型请求由 Claude Code 处理；插件安装和仓库
检查可能连接到文档中说明的上游服务。可选的 Visual Companion 绑定所有网络接口，
供 SSH/Tailscale 客户端访问；要求每个会话使用独立密钥，拒绝跨源 WebSocket 升级，
并且不发起出站请求。请阅读[安全策略](.github/SECURITY.md)了解网络信任边界。

## 许可证与出处

Rill 使用 [MIT 许可证](LICENSE) 分发。插件许可证位于 `plugins/rill/LICENSE`。改编
的上游指导及其许可证声明列于[出处登记表](plugins/rill/skills/rill-heritage/references/register.json)。
请通过 [GitHub 私密漏洞报告][security] 提交漏洞。

[security]: https://github.com/hughzadora/rill/security/advisories/new
