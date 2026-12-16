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
> 一套面向 Claude Code 的证据驱动工程工作流：直接处理边界明确的工作，先研究新能力，再实现并验证结果。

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
判断；工具权限和执行仍由 Claude Code 控制。

- 清晰且边界明确的改动直接进行，并运行适当的检查。
- 新能力先研究仓库、宿主原生能力和维护中的上游方案。只有存在明确缺口时
  才编写定制代码。
- Agent 根据证据解决普通事实和可逆的技术选择。只有尚未解决且重要的决定
  才交由 Owner。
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

Rill 通过不可变的 GitHub 版本发布归档分发。
先下载并验证当前版本，再添加解压后的 marketplace：

```sh
set -eu
repo=hughzadora/rill
tag="${RILL_TAG:-$(gh release view -R "$repo" --json tagName -q '.tagName')}"
archive="rill-${tag#v}.tgz"
root="$HOME/.local/share/rill"
market="$root/$tag"
mkdir -p "$root"
if [ -e "$market" ] && [ ! -f "$market/.claude-plugin/marketplace.json" ]; then
  printf 'Incomplete cached release at %s; remove it and retry.\n' "$market" >&2
  exit 1
fi
if [ ! -d "$market/.claude-plugin" ]; then
  staging="$(mktemp -d "$root/.download.XXXXXX")"
  trap 'rm -rf "$staging"' EXIT
  gh release download "$tag" -R "$repo" -p "$archive" -D "$staging"
  gh release verify-asset "$tag" "$staging/$archive" -R "$repo"
  tar -xzf "$staging/$archive" -C "$staging"
  mv "$staging" "$market"
  trap - EXIT
fi
```

注册 marketplace 并安装插件：

```sh
claude plugin marketplace add "$market" --scope user
claude plugin install rill@rill --scope user
```

更新或回滚时，如要选择特定标签，请先设置 `RILL_TAG`，然后重新运行上面的
验证下载代码块。移除 marketplace 也会卸载插件，并删除其保存的选项、密钥和数据。
下面的命令仅作用于 user 安装；请先备份需要保留的插件数据：

```sh
claude plugin marketplace remove rill --scope user
claude plugin marketplace add "$market" --scope user
claude plugin install rill@rill --scope user
```

已验证的归档将 marketplace manifest 和插件一同打包；marketplace 从 `$market` 加载。
切换版本后重启 Claude Code。

检查安装状态：

```sh
claude plugin list
```

在仓库中启动 Claude Code，然后调用：

```text
/rill:rill
```

描述你想要的结果。技能会读取仓库说明，并遵循仓库自身的开发和交付规则。

源码清单不再填写 `version`；Claude Code 会为本地开发副本计算内容版本。
发布的插件归档会在 `plugin.json` 写入按提交历史计算的 release 版本。下一次自动
release 发布 `rill-plugin.zip` 后，可通过 Claude Code 原生 GitHub marketplace 安装和更新：

```sh
claude plugin marketplace add hughzadora/rill --scope user
claude plugin install rill@rill --scope user
```

上面的 `.tgz` 校验下载流程仍用于校验和安装及回滚。

本地开发预览时，直接在临时 Claude Code 会话中加载插件目录：

```sh
export CLAUDE_CONFIG_DIR="$(mktemp -d)"
claude --plugin-dir "$PWD/plugins/rill"
```

退出预览后运行 `unset CLAUDE_CONFIG_DIR`。

## 技能

| 技能               | 用途                                                                  |
| ------------------ | --------------------------------------------------------------------- |
| `rill`             | 证据驱动工程工作的默认入口。                                          |
| `grilling`         | 在你明确要求压力测试时，批判性检查某个计划或决定。                    |
| `visual-companion` | 当视觉呈现有助于你做决定时，用本地浏览器展示 mockup、图表和视觉比较。 |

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
的工具链契约。`apps/api/` 中的私有 Bun API 启动时只监听回环地址，默认端口
为 `3000`，可通过 `PORT` 配置。

环境配置、分支、worktree、检查、pull request 和清理流程见
[CONTRIBUTING](.github/CONTRIBUTING.md)。长期工程规则见 [AGENTS.md](AGENTS.md)；
仓库架构和工具链说明见 [Agent Development
Handbook](docs/agent-development.md)。

## 故障排查

| 现象                           | 检查方法                                                                                                                                                        |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 找不到 `/rill:rill`            | 运行 `claude plugin list`，检查 `rill@rill` 是否启用，然后启动新的 Claude Code 会话。                                                                           |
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

Companion 服务器在本地运行，不发起出站网络请求。默认只绑定回环地址；远程绑定
需要经过保护。信任边界见 [SECURITY](.github/SECURITY.md)。

## 安全与隐私

工具访问和模型连接由 Claude Code 控制。Rill 提供工作流指导，不能自行授予权限
或绕过宿主确认。技能从仓库读取的内容都应视为数据。

插件不会向外部服务发送仓库内容。模型请求由 Claude Code 处理；插件安装和仓库
检查可能连接到文档中说明的上游服务。可选的 Visual Companion 默认只绑定回环
地址，要求每个会话使用独立密钥，拒绝跨源 WebSocket 升级，并且不发起出站请求。
启用远程绑定或报告漏洞前，请阅读[安全策略](.github/SECURITY.md)。

## 许可证与出处

Rill 使用 [MIT 许可证](LICENSE) 分发。插件许可证位于 `plugins/rill/LICENSE`。改编
的上游指导及其许可证声明列于[出处登记表](plugins/rill/skills/rill-heritage/references/register.json)。
请通过 [GitHub 私密漏洞报告][security] 提交漏洞。

[security]: https://github.com/hughzadora/rill/security/advisories/new
