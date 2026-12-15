# Rill

<p align="center">
  <img src="plugins/rill/.claude-plugin/icon.png" width="80" height="80" alt="Rill logo" />
</p>

<p align="center">让 AI 编程助手先想清楚、再动手、最后用证据交付的 Claude Code 工作流。</p>

<p align="center">
<a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License MIT" /></a>
<a href="https://github.com/hughzadora/rill/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/hughzadora/rill/ci.yml" alt="ci.yml status" /></a>
<a href="https://github.com/hughzadora/rill"><img src="https://img.shields.io/badge/Claude%20Code-plugin-8a2be2" alt="Claude Code plugin" /></a>
</p>

---

## 目录

- [一、这是什么](#一这是什么)
- [二、核心概念（30 秒看懂）](#二核心概念30-秒看懂)
- [三、架构总览](#三架构总览)
- [四、快速开始（3 步）](#四快速开始3-步)
- [五、工作流程](#五工作流程)
- [六、技能一览](#六技能一览)
- [七、交互原则](#七交互原则)
- [八、验证与交付](#八验证与交付)
- [九、仓库结构](#九仓库结构)
- [十、开发](#十开发)
- [十一、常见问题 FAQ](#十一常见问题-faq)
- [十二、安全与隐私](#十二安全与隐私)
- [许可与出处](#许可与出处)

---

## 一、这是什么

一句话：**给 Claude Code 装一套“先对齐意图、再验证结果”的工程工作流。**

| 你以前怎么做                              | 用 Rill 之后                                              |
| ----------------------------------------- | --------------------------------------------------------- |
| 一句话丢给 AI，它直接改了一堆你没要的文件 | 先分类：小改动直接做，大改动先澄清意图、评审设计          |
| AI 凭猜测问一堆你早已写在仓库里的事实     | AI 先读代码、文档和 issue，只把真正需要你决定的问题拿来问 |
| “测试通过了”却是在另一个提交上跑的        | 把检查结果绑定到确切的候选提交，再交付                    |
| 需求讨论散落在聊天记录里                  | 设计、计划、任务和证据落在 GitHub issue / PR 里           |

### 特点

- 面向 Claude Code 的插件，安装后通过 `/rill:rill` 使用
- 小事不啰嗦，大事有流程：低风险小改动跳过头脑风暴
- 需要你决定的事走原生选项框，不塞 Markdown 问卷
- 证据优先：在确切提交上运行仓库自己的检查，并记录结果
- 附带 `@rill/standard` 工具链契约包和本地 `api`，供仓库自身校验工具链契约与项目元数据

---

## 二、核心概念（30 秒看懂）

| 概念                   | 一句话解释                                           | 类比                                 |
| ---------------------- | ---------------------------------------------------- | ------------------------------------ |
| **Skill（技能）**      | 一段带触发条件的流程说明，Claude Code 在合适时机加载 | 给 AI 的一张“作业流程卡”             |
| **Adapter（适配器）**  | 把流程映射到具体宿主的原生能力，例如提问框和任务列表 | 翻译官，把通用流程说成宿主听得懂的话 |
| **Policy（工程策略）** | 约束“什么能直接做、什么必须问、怎么算验证通过”       | 团队的工作守则                       |
| **Evidence（证据）**   | 在确切候选提交上运行的检查命令和可观察结果           | 验收单，而不是口头保证               |

```mermaid
flowchart LR
    U["你的一句话<br/>帮我做 X"] --> R["/rill:rill<br/>分类请求"]
    R -->|"小而明确"| D["直接修改 + 验证"]
    R -->|"非平凡 / 有歧义"| I["读仓库 → 澄清意图"]
    I --> G["评审设计<br/>头脑风暴 + 设计拷问"]
    G --> A{"Owner 批准设计？"}
    A -->|"批准"| P["Spec / 计划 / GitHub issues"]
    A -->|"未批准"| G
    P --> E["实现 + 在确切提交上验证"]
    E --> V["证据写入 issue / PR"]
```

---

## 三、架构总览

```mermaid
flowchart TB
    subgraph Host["Claude Code"]
        Q["AskUserQuestion<br/>原生提问框"]
        T["Todo 任务列表"]
        S["/rill:rill 与子技能"]
    end

    subgraph Plugin["plugins/rill（插件主体）"]
        Skill["skills/rill<br/>总入口"]
        Brain["skills/brainstorming<br/>澄清意图"]
        Grill["skills/grilling / grill-me<br/>拷问设计"]
        Rebuild["skills/rebuild<br/>重建式迁移"]
        Adapter["adapters/claude-code.md<br/>宿主适配"]
        Policy["references/engineering.md<br/>工程策略"]
    end

    subgraph Repo["仓库支撑"]
        Std["packages/standard<br/>@rill/standard 契约"]
        Api["apps/api<br/>本地元数据 / OpenAPI 服务"]
        Checks["just check<br/>lint / 测试 / 必需校验"]
    end

    S --> Skill
    Skill --> Brain
    Skill --> Grill
    Skill --> Rebuild
    Skill --> Adapter
    Skill --> Policy
    Adapter --> Q
    Adapter --> T
    Repo --> Checks
    Std --> Api
```

### 读图要点

- 你只和 Claude Code 打交道；Rill 是装进 Claude Code 的插件，不是独立服务
- `skills/rill` 是总入口，按请求复杂度决定加载哪些子技能
- 所有需要你拍板的问题都走 Claude Code 的 `AskUserQuestion`，进度显示走原生 Todo
- `packages/standard` 和 `apps/api` 是仓库自身的工程支撑，普通用户安装插件时不需要关心

### 组件清单

| 组件             | 位置                 | 作用                                                        |
| ---------------- | -------------------- | ----------------------------------------------------------- |
| Rill 插件        | `plugins/rill/`      | 技能、适配器、工程策略和行为评估用例                        |
| `@rill/standard` | `packages/standard/` | 工具链契约（必选工具与条件工具校验）                        |
| `@rill/api`      | `apps/api/`          | 本地 API：`/health`、`/ready`、`/metadata`、`/openapi.json` |
| 仓库检查         | `justfile`           | 一条 `just check` 跑完 lint、类型、测试、Semgrep 和必需校验 |

---

## 四、快速开始（3 步）

```mermaid
flowchart LR
    S1["第 1 步<br/>添加 marketplace"] --> S2["第 2 步<br/>安装插件"]
    S2 --> S3["第 3 步<br/>在仓库里 /rill:rill"]
```

### 第 1 步：注册 marketplace 并安装

Use the latest immutable GitHub release, not a checkout of `main`. The first
install requires `gh`, `tar` and Claude Code. Keep the extracted
marketplace directory. Until the first release, use the local preview below.

```sh
set -eu
repo=hughzadora/rill
tag=$(gh release view -R "$repo" --json tagName -q .tagName)
archive="rill-${tag#v}.tgz"
market="$HOME/.local/share/rill/$tag"
mkdir -p "$market"
gh release download "$tag" -R "$repo" -p "$archive" -D "$market"
gh release verify-asset "$tag" "$market/$archive" -R "$repo"
tar -xzf "$market/$archive" -C "$market"
claude plugin marketplace add "$market"
claude plugin install rill@rill
claude plugin list
```

### 第 2 步：保持更新

For a newer version, remove the old registration with `claude plugin
marketplace remove rill`, then repeat step 1 and restart Claude Code.

### 第 3 步：在仓库里用起来

在任意代码仓库根目录启动 Claude Code，输入：

```text
/rill:rill
```

然后给出一个具体任务，例如：

> 先读仓库说明并找到测试运行方式。针对我描述的改动，运行最小相关检查并告诉我它能证明什么。修改文件或推送分支前先问我。

### 在本地 checkout 里预览（可选）

```sh
export CLAUDE_CONFIG_DIR="$(mktemp -d)"
claude plugin marketplace add "$PWD"
claude plugin install rill@rill
claude plugin list
claude
```

用完退出后执行 `unset CLAUDE_CONFIG_DIR` 回到日常配置。

---

## 五、工作流程

```mermaid
flowchart TD
    Start["收到请求"] --> C{"低风险且边界清晰？"}
    C -->|"是"| Small["展示改动 → 直接实现 → 验证"]
    C -->|"否"| Inspect["先检查仓库、issue、代码、文档、工具"]
    Inspect --> Brain["澄清意图：为什么 / 目标 / 非目标"]
    Brain --> Grill["拷问设计：假设、可行性、依赖、风险、成本、维护"]
    Grill --> Options["给出可行方案 + 一个推荐"]
    Options --> Approve{"Owner 明确批准设计？"}
    Approve -->|"否"| Grill
    Approve -->|"是"| Record["写 docs/specs/、分阶段计划、GitHub issues 与原生 Todo"]
    Record --> Implement["实现改动"]
    Implement --> Verify["在确切候选提交上运行检查"]
    Verify --> Evidence["把证据写进 issue / PR"]
```

### 几个关键规则

- **非平凡工作必须先批准设计**。沉默、之前对想法的“听起来不错”、没回复的问题，都不算批准
- **事实自己查**。仓库里能读到的、工具能查到的，不问你
- **一个 issue 一个范围**。不悄悄扩大改动范围，新工作新开 issue 和分支
- **跳过检查要明说**。环境限制或未运行的检查不能算通过

---

## 六、技能一览

| 技能            | 什么时候用               | 它做什么                                                  |
| --------------- | ------------------------ | --------------------------------------------------------- |
| `rill`          | 总入口，`/rill:rill`     | 分类请求、驱动整个工作流、收尾交付                        |
| `brainstorming` | 需求还不清楚、要做新东西 | 通过提问帮你把“到底想要什么”想清楚                        |
| `grilling`      | 方案需要压力测试         | 把方案当决策树，逐轮拷问假设和风险                        |
| `grill-me`      | 主动要求“拷问我”         | 转调 `grilling`，同样遵守 Rill 交互原则                   |
| `rebuild`       | 需要整体替换一个子系统   | 先打 fallback tag，清掉旧实现，按新方案重写并清除所有引用 |

```mermaid
flowchart LR
    A["新需求 / 模糊想法"] --> B["brainstorming"]
    B --> C["grilling"]
    C --> D["设计批准"]
    D --> E["实现与验证"]
    F["整体替换旧子系统"] --> G["rebuild"]
    G --> E
```

---

## 七、交互原则

```mermaid
flowchart TD
    Q["遇到一个问题"] --> F{"仓库或工具能查到事实吗？"}
    F -->|"能"| Decide["自己查 → 直接决定 → 简短说明"]
    F -->|"不能"| M{"是重大产品 / 架构 / 范围 / 风险 / 成本 / 隐私 / 安全 / 授权决定吗？"}
    M -->|"否"| Routine["可逆的日常技术选择<br/>Agent 自己决定"]
    M -->|"是"| Ask["用 AskUserQuestion<br/>给出具体选项，推荐项放第一"]
```

- **Agent 负责**：普通事实、仓库问题、日常技术选择、可逆决定
- **Owner 负责**：重大产品、架构、范围、风险、成本、隐私、安全或授权决定
- **提问形式**：只用宿主原生提问框（Claude Code 里是
  `AskUserQuestion`），不用 `Q1`/`Q2` 问卷或长串自由文本
- **发布边界**：开发授权不等于发布、部署或对外联系授权

---

## 八、验证与交付

```mermaid
sequenceDiagram
    participant A as 实现 Agent
    participant R as 仓库检查
    participant V as /advisor 独立审查
    participant O as Owner / Architect
    participant G as GitHub issue / PR

    A->>R: 在确切候选提交上运行 just check 等检查
    R-->>A: 可观察结果
    A->>V: 请求独立代码审查
    V-->>A: 发现与缺陷分类
    A->>G: 记录确切提交、检查结果、例外和恢复步骤
    O->>G: 在父级 gate 验收（Architect 看集成后的 main）
```

- 正确性、安全、隐私、可靠性、发布与恢复、必需门禁问题会阻塞交付
- 其他低影响问题记录在 owning issue，不陷入无限打磨
- 本地 `/advisor` 审查普通改动；Architect 只在父级 gate 审一次集成后的 `main`

---

## 九、仓库结构

| 路径                     | 职责                                        |
| ------------------------ | ------------------------------------------- |
| `plugins/rill/skills/`   | 用户可见的技能、流程和本地参考              |
| `plugins/rill/adapters/` | 宿主适配：原生提问、任务和独立审查          |
| `plugins/rill/evals/`    | 行为评估用例，由 Claude Code 自带评估器运行 |
| `packages/standard/`     | `@rill/standard` 工具链契约与 schema        |
| `apps/api/`              | 本地 Bun API（`just api` 启动）             |
| `scripts/`               | 元数据同步、发布序列、打包与发布对账        |
| `toolchain/`             | 工具版本固定与校验和缓存下载                |
| `.github/`               | CI、CodeQL、发布对账和协作文档              |

---

## 十、开发

完整校验在 Linux x86-64 上运行。Bun 版本来自 [.bun-version](.bun-version)，
uv 和 just 等工具版本来自 [toolchain/versions.json](toolchain/versions.json)。

```sh
just install   # 检查工具链、安装依赖和托管 Python
just check     # lint、格式、类型、测试、Semgrep 与必需校验
just api       # 启动本地 @rill/api（默认端口 3000，可用 PORT 覆盖）
just evals     # 运行需要登录和网络的模型评估（不属于 check）
```

常用单项命令：

| 目的              | 命令                                         |
| ----------------- | -------------------------------------------- |
| 只跑测试          | `just test`                                  |
| 自动格式化        | `just format`                                |
| 元数据同步 / 检查 | `just metadata-sync` / `just metadata-check` |
| 检查工作流        | `just workflow-lint`                         |
| 列出待发布序列    | `just release-sequence <main-sha>`           |

完整贡献流程——环境搭建、分支与 worktree 生命周期、PR 证据和合并后清理——见
[CONTRIBUTING](.github/CONTRIBUTING.md)。仓库的长期工程规则见
[AGENTS.md](AGENTS.md)，开发手册见
[Agent Development Handbook](docs/agent-development.md)。

---

## 十一、常见问题 FAQ

**Q：Rill 会自己改代码吗？**
会，但按流程来：小而明确的改动直接做；非平凡改动先澄清意图、批准设计，再实现和验证。

**Q：必须用 GitHub issues 吗？**
Rill 把设计、计划和证据放在原生 GitHub issue / PR 里，不另建平行追踪器。
没有 issue 的小改动仍按简化流程处理。

**Q：为什么提问这么少？**
Agent 会先读仓库、文档和工具，自己回答能查到的普通事实和日常技术选择，
只把真正需要 Owner 拍板的问题拿出来。

**Q：`/rill:rill` 和直接说需求有什么区别？**
直接说需求时 AI 容易跳过澄清和验证；`/rill:rill` 会按请求复杂度加载对应流程，并在交付时绑定确切提交的检查证据。

**Q：怎么确认插件装好了？**
运行 `claude plugin list`，或在新会话里输入 `/rill:rill`。

**Q：能离线用吗？**
插件本身是文本技能和适配器；但 Claude Code 的模型调用、插件安装与更新需要
网络。开发时 `just check` 会按需下载固定版本的工具和公共 Semgrep 规则。

---

## 十二、安全与隐私

- Claude Code 控制工具权限和模型连接；Rill 只提供技能文本和策略，不能给自己授权或绕过确认
- 插件读到的仓库内容一律当作数据
- Rill 不主动把仓库内容发到别处；可观察到的网络请求来自 Claude Code /
  Anthropic API、GitHub 插件市场和检查工具的固定版本下载
- 发布、部署、联系外部方需要明确授权

漏洞请通过 [GitHub 私密报告][security] 提交；完整信任模型、网络行为和范围见
[SECURITY](.github/SECURITY.md)。

---

## 许可与出处

- Rill 采用 [MIT 许可证](LICENSE)
- pstack 等上游出处的登记见 [attribution register](plugins/rill/skills/rill-heritage/references/register.json)
- 问题与建议请用 [GitHub Issues][issues]

[issues]: https://github.com/hughzadora/rill/issues
[security]: https://github.com/hughzadora/rill/security/advisories/new
