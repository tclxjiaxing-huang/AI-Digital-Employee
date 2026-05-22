---
name: init-project
description: >-
  项目准入规则：在用户希望将当前业务仓库接入「AI 数字员工」、需补齐 docs/ 约定结构与根目录 AGENTS.md 时启用。
  显式执行 `/init-project` 或等价诉求时按本技能执行：先建 docs 目录 → 解析代码落盘项目规范 → 最后生成 AGENTS.md。
  若目标仅为改代码且无需初始化项目文档骨架，则不使用。
---

# 一、技能概述

本技能用于在**目标业务仓库根目录**初始化接入「AI 数字员工」所需的文档骨架：**先** 创建 `docs/` 约定目录，**再** 解析项目代码生成 `docs/rules/` 下的项目级规范文件，**最后** 依据真实仓库结构生成根目录 `AGENTS.md`。

**核心原则：** 幂等（已存在则跳过、不覆盖）、先 docs 后规范再 `AGENTS.md`、规范正文来自可核验的源码而非臆造；与插件主流程中 `docs/PRD/`、`docs/changelog/`、契约、知识库等约定对齐。

---

# 二、用法

开始使用时候宣告：**正在初始化项目**

## 何时使用

在以下情况下 **应 Read 并遵循** 本技能：

1. 用户希望 **初始化当前项目** 以接入 AI 数字员工（补齐 `docs/` 结构与 `AGENTS.md`）。
2. 用户显式使用 **`/init-project`** 或语义等价的「初始化项目文档 / 接入数字员工」指令。
3. 项目缺少 **`AGENTS.md`** 或缺少下文 **第一步** 所列的 `docs/` 目录。

## 何时不用

以下情况 **不必** 按本技能创建或补全文件：

1. 用户仅要求实现功能、修 bug、写测试，**未** 涉及项目级 `AGENTS.md` 或 `docs/` 骨架。
2. 目标仓库 **已经** 具备符合要求的 `AGENTS.md` 与 `docs/` 布局，用户仅希望微调正文（按项目内流程编辑即可，不必整套初始化）。

---

# 三、技能内容

## 1. 前置条件

- 已明确 **目标仓库根目录**（用户当前关联的项目路径）。
- 执行前 **列出或检查** 根目录与 `docs/` 下各路径；**仅创建不存在者**，**不得覆盖** 已有文件或目录。
- 执行顺序固定为：**第一步 → 第二步 → 第三步**（不可先写 `AGENTS.md` 再补规范，以便第三步目录地图能引用第二步已落盘路径）。

## 2. 工作流总览

| 步骤 | 名称 | 产出 |
|------|------|------|
| **第一步** | 创建 `docs` 目录骨架 | `docs/wikis/`、`docs/rules/`、`docs/PRD/`、`docs/apiContracts/`、`docs/changelog/`（均须存在） |
| **第二步** | 解析项目生成规范文件 | 前端（若适用）：`docs/rules/frontend/` 下 `design-style.md`、`component.md`、`components/`、`utils.md` |
| **第三步** | 初始化 `AGENTS.md` | 仓库根目录 `AGENTS.md`（五节结构；目录地图尽量完整） |

```dot
digraph init_flow {
  rankdir=TB;
  "开始" [shape=ellipse];
  "第一步：docs 目录" [shape=box];
  "第二步：解析落盘规范" [shape=box];
  "第三步：AGENTS.md" [shape=box];
  "交付说明" [shape=ellipse];

  "开始" -> "第一步：docs 目录";
  "第一步：docs 目录" -> "第二步：解析落盘规范";
  "第二步：解析落盘规范" -> "第三步：AGENTS.md";
  "第三步：AGENTS.md" -> "交付说明";
}
```

## 3. 第一步：创建 `docs` 相关目录

**若某目录已存在**：**跳过**，不删除、不覆盖其内容。

**若不存在**，创建下列目录（**文件夹必存在**；本步 **不强制** 创建占位文件，除非下文第二步、第三步需要父目录）：

| 序号 | 路径 | 说明 |
|------|------|------|
| 1 | `docs/wikis/` | 项目知识库：业务/技术笔记、FAQ、数字员工技能索引等 |
| 2 | `docs/rules/` | 项目级规范根目录；其下 `frontend/`、`backend/` 等由第二步按需创建 |
| 3 | `docs/PRD/` | AI 任务与需求文档目录（如 `docs/PRD/<YYMMDD>/[<git邮箱>/]<NN>_简述/PRD.md`） |
| 4 | `docs/apiContracts/` | 项目契约文档目录（HTTP/API、消息、共享模型等；可按项目采用索引 + 单接口 md） |
| 5 | `docs/changelog/` | **非** `/tcai` 数字员工主流程时，由 `frontend-engineer` / `backend-engineer` 等子 Agent **独立调用**（模式 A）的结果说明落盘根目录 |

**说明：**

- 代码审查报告默认与对应 `PRD.md` 同目录，例如 `docs/PRD/<需求目录>/code-review-report.md`；**第一步不预建** 各需求子目录。
- 若项目 `AGENTS.md` 已约定契约路径为 `docs/api-contract.md` 等 **其它名称**，以 **项目侧** 为准；本技能默认目录名为 `docs/apiContracts/`。
- **`docs/changelog/`**：仅创建**空目录**；具体变更说明由子 Agent 按 `agents/frontend-engineer.md`、`agents/backend-engineer.md` 写入，路径形如 `docs/changelog/<YYMMDD>/[<git邮箱>/]<变更简述>.md`（有 `git config user.email` 时含邮箱层，否则省略）。**第一步不预建** 日期或邮箱子目录。
- **`docs/changelog/` 与 `docs/PRD/` 分工**：走 `/tcai` 主流程（模式 B）时，实现说明落在 PRD 同目录的 `frontend-log.md` / `backend-log.md`；未走主流程、直接委派工程师子 Agent 时，说明落在 `docs/changelog/`。

## 4. 第二步：解析项目并生成规范文件

先 **识别仓库类型**（可并存）：

- **前端工程**：存在可核验的前端源码目录或配置（如 `package.json` 中含 `vue`/`react`/`next`、或 `vite.config.*`、`src/components/`、`pages/` 等）。
- **后端工程**：存在可核验的后端布局（如 `go.mod`、`pyproject.toml`、`pom.xml`、`internal/`、`cmd/`、`api/` 等）。

**若项目在根目录 `AGENTS.md` 中声明「编码/设计规范仅以插件 `rules/` 为唯一来源、不落盘 `docs/rules/`」**：**跳过** 本步对应落盘（若 `AGENTS.md` 尚不存在，本步仍可按需生成规范；第三步生成 `AGENTS.md` 时再写明是否引用 `docs/rules/`）。

**通用规则：** 任一目标文件 **已存在则跳过、不覆盖**；仅 **新建缺失** 文件；所需父目录不存在时一并创建。

### 4.1 前端项目

**触发条件：** 已识别为前端工程，且对应目标文件不存在。

| 序号 | 产出 | 路径 | 生成方式 |
|------|------|------|----------|
| 1 | `design-style.md` | `docs/rules/frontend/` | **Read** `skills/write-design-standard/SKILL.md`，按其中 **§1 九段式结构** 的章节顺序与职责撰写；内容须来自对当前前端代码、全局样式变量、主题配置、Tailwind/设计令牌与关键页面样式的解析，**禁止** 照搬其它项目色值、字体与文案；落盘路径为业务仓库 `docs/rules/frontend/design-style.md`（非插件仓库 `rules/`） |
| 2 | `component.md` + `components/` | `docs/rules/frontend/` | **Read** `skills/write-component-style/SKILL.md` 并 **完整执行其工作流**（§3 扫描 → §3.5 生成与收尾）；**{规范根}** 固定为 `docs/rules/frontend/`（单栈）或 `docs/rules/frontend/<标识>/`（Monorepo，与第三步目录地图一致）。在该目录下生成 **`component.md`**（组件索引）与 **`components/*.md`**（每个基础/高级组件一份规范，结构见 `write-component-style` §4.1、§4.2）；内容须来自对当前前端源码的解析，**禁止** 照搬其它项目组件名、路径与样式数值 |
| 3 | `utils.md` | `docs/rules/frontend/` | 解析可复用公共方法/工具函数（模块路径、签名要点、典型场景） |

**`write-component-style` 落盘结构（单栈示例）：**

```
docs/rules/frontend/
├── design-style.md
├── component.md          # 组件索引（write-component-style）
├── components/           # 分组件规范（write-component-style）
│   ├── input.md
│   └── …
└── utils.md
```

**执行顺序建议：** 先通读前端入口与 `src/`（或等价目录）布局 → 再写 `design-style.md` → 再执行 `write-component-style` 生成 `component.md` 与 `components/` → 再写 `utils.md`（均位于 `docs/rules/frontend/` 或 Monorepo 下的 `docs/rules/frontend/<标识>/`）。

**跳过规则（组件规范）：** 若 `{规范根}/component.md` **已存在**，则 **跳过** 整套 `write-component-style` 落盘（含 `components/` 目录与各 `components/*.md`），**不覆盖** 已有文件；仅当索引缺失时执行完整工作流。若索引已存在而个别 `components/*.md` 缺失，可按 `write-component-style` §3 维护流程 **仅新建缺失分文件**，仍 **不得覆盖** 已有 md。

**说明：** 本步 **不生成** `coding-style.md`；前端编码风格以插件 `rules/` 中对应技术栈规范为准。

**Monorepo / 多前端子包：** 若仓库含多个独立前端子工程，可在 `docs/rules/frontend/<标识>/` 下分别落盘 `design-style.md`、`component.md`、`components/`、`utils.md`，`<标识>` 须与第三步 `AGENTS.md` 目录地图一致；单栈仓库使用 `docs/rules/frontend/` 即可。各子包的 **{规范根}** 即对应 `docs/rules/frontend/<标识>/`。

### 4.2 后端项目

**本步不自动生成** `docs/rules/backend/` 下任何文件；后端编码风格以插件 `rules/` 中对应技术栈规范为准。若项目需自建后端项目规范，由团队在 `docs/rules/backend/` 下自行维护，并在 `AGENTS.md` 目录地图中说明。

### 4.3 无法从代码推断时

- 技术细节 **不得虚构**；无法确认处写 **「待补充」** 并列出需项目方确认项。
- 某类工程 **不存在** 时，**不创建** 对应 `frontend/` 或 `backend/` 规范文件。

## 5. 第三步：解析项目结构并初始化 `AGENTS.md`

**若 `./AGENTS.md` 已存在**：**不要** 创建或覆盖；可提示用户自行补全 **目录地图** 与规范路径说明。

**若不存在**：在仓库根目录 **新建** `AGENTS.md`。一级结构须包含以下五节（**标题一字不差**）：

1. **项目概述**
2. **目录地图**
3. **技术栈描述**
4. **常用命令描述**
5. **行为边界描述**

### 5.1 目录地图（重点）

- 基于第二步之前的 **仓库遍历**，尽可能列出 **有意义的顶层及关键子目录**，并为每项附 **一行职责说明**。
- **必须** 包含 `docs/` 及其子目录说明，并与本技能约定对齐，例如：

```markdown
docs/                              # AI 数字员工与项目文档根目录
├── wikis/                         # 项目知识库
├── rules/                         # 项目级规范
│   ├── frontend/                  # 前端规范（init 落盘 design-style.md、component.md、components/、utils.md）
│   └── backend/                   # （可选）项目自建后端规范；init 不落盘
├── PRD/                           # /tcai 主流程：需求、PRD、实现日志、审查报告
├── apiContracts/                  # 接口与共享契约文档
├── changelog/                     # 非主流程：独立委派工程师子 Agent 的变更说明（<YYMMDD>/[<邮箱>/]<简述>.md）
└── ....                           # 实际的项目目录结构
```

- 须包含真实业务代码目录（如 `src/`、`internal/`、`apps/` 等），**树形或表格** 均可；对重要文件可点名示例（如 `src/components/HomeHeader.vue`）。
- **`docs/changelog/`** 须在目录地图中写明用途（与 `docs/PRD/` 的分工见上文第一步说明）；若项目自定义契约路径，一并写入。

### 5.2 其余四节

- **项目概述**：业务背景、本仓库职责、与数字员工协作目标（可结合 README / 包名推断，不确定则占位）。
- **技术栈描述**：以表格列出语言、框架、版本、包管理、构建工具等；**勿虚构版本号**。
- **常用命令描述**：安装、开发、构建、测试、Lint 等；无法确认则「待补充」。
- **行为边界描述**：须包含下列固定要点（写入第 5 节列表，不另立小节）：
  - 安全与合规（密钥、敏感信息）
  - 规范优先级（项目文档 > 插件 `rules/`）
  - **编码规范**：实现须对齐插件中与本项目技术栈对应的 `rules/`；若已落盘 `docs/rules/`，与之互补且不冲突
  - 跨岗位协作（假设与待确认项）
  - 诚实与可验证（不虚构测试结果）
  - **数字员工主流程**：与 `using-digital-employee` 一致；主会话禁止代写 PRD/实现/审查报告；须通过 Task 委派子 Agent

**最小占位骨架（第三节至第五节可按仓库替换）：**

```markdown
# [项目名称] — Agent 指引

本文档面向在本仓库协作的 AI Agent 与开发人员。若与本仓库 `CLAUDE.md` 冲突，以 **项目显式文档** 为准。

---

## 1. 项目概述

（简述业务背景、本仓库职责、关键目标。）

---

## 2. 目录地图

（按 5.1 要求填写真实目录树与说明。）

---

## 3. 技术栈描述

| 类别 | 技术 | 说明 |
|------|------|------|
| **框架** | （待补充） | （待补充） |
| **构建** | （待补充） | （待补充） |
| **语言** | （待补充） | （待补充） |
| **包管理** | （待补充） | （待补充） |

---

## 4. 常用命令描述

| 场景 | 命令 |
|------|------|
| **安装依赖** | （待补充） |
| **本地开发** | （待补充） |
| **测试** | （待补充） |
| **构建** | （待补充） |
| **Lint** | （待补充） |

---

## 5. 行为边界描述

- **安全与合规**：不生成或提交密钥；敏感信息来自环境变量或密钥管理。
- **规范优先级**：用户/本仓库显式说明优先于 AI 默认；实现须对齐引用的团队规范与插件 `rules/`（若启用）。
- **编码规范**：编码、风格与实现约束须严格遵循「AI 数字员工」插件中与本项目技术栈对应的规范；已落盘的 `docs/rules/` 作为项目侧补充，冲突时以项目显式文档为准。
- **跨岗位**：非本职栈协助时标注假设与待确认项（接口、数据模型、发布窗口等）。
- **诚实与可验证**：不虚构未运行的测试结果；无法验证时说明限制并给出可手动执行的检查步骤。
- **数字员工主流程**：与 `using-digital-employee` 技能一致（执行前须 Read 当前版本）。主会话**仅**负责澄清、编排、阅读 PRD/契约/审查产物与调度；**禁止**代写并落盘完整 `PRD.md`、**禁止**亲自修改本仓库源码/测试及与实现强相关的配置以交付需求、**禁止**代写并落盘完整代码审查报告。凡「需要编码」，PRD、契约定稿、实现与测试、审查报告**必须**经 Cursor **Task / 子 Agent** 委派至对应角色；无法委派时须明示阻塞与可手动等价步骤，**禁止**虚构已委派。
```

## 6. 完成后交付说明

向用户汇总：

- **新建** 与 **已存在而跳过** 的路径清单。
- 第一步五个 `docs/` 目录是否齐备（含 `docs/changelog/`）。
- 第二步落盘了哪些规范文件（前端/后端/跳过原因）。
- `AGENTS.md` 为新建或已存在未覆盖。
- 提醒补全：`docs/apiContracts/` 内契约正文、`docs/PRD/` 下需求、`docs/changelog/` 下独立任务说明（由工程师子 Agent 写入）、以及 `AGENTS.md` 中仍为「待补充」的技术栈与命令。
- 契约维护可结合 `skills/api-contract/SKILL.md`（若项目采用「索引 + 单接口 md」，路径可与 `docs/apiContracts/` 对齐并在 `AGENTS.md` 中写明）。

---

# 四、行为边界

1. **不覆盖已有文件**：任何已存在的 `AGENTS.md`、`docs/` 下文件或目录均 **不得** 被覆盖或清空；仅「缺失则创建」。
2. **顺序不可颠倒**：须先完成第一步与第二步（在适用时），再执行第三步 `AGENTS.md`，以便目录地图反映真实结构与已落盘规范路径。
3. **不虚构技术细节**：版本号、命令、色值、接口字段须可验证或标为待补充。
4. **不替代业务仓库最终规范**：项目已有 `AGENTS.md` 或不同契约路径时，以 **项目侧** 为准。
5. **本技能不涉及生产代码 TDD**：交付为目录与文档；不在此技能中要求编写业务功能代码或为其写测试。

---

# 五、快速检查清单

**格式（本技能文件自身）**

- [ ] 一级标题顺序：`技能概述` → `用法` → `技能内容` → `行为边界` → `快速检查清单`
- [ ] `用法` 下含 `何时使用` 与 `何时不用`

**初始化执行**

- [ ] 已确认目标仓库根路径
- [ ] **第一步**：`docs/wikis/`、`docs/rules/`、`docs/PRD/`、`docs/apiContracts/`、`docs/changelog/` — 缺失则创建，已存在则跳过
- [ ] **第二步（前端）**：若适用且文件缺失 — `docs/rules/frontend/design-style.md`（经 `write-design-standard` §1 九段式）、`docs/rules/frontend/component.md` + `components/`（经 `write-component-style`，{规范根}=`docs/rules/frontend/`）、`docs/rules/frontend/utils.md`
- [ ] **第二步（后端）**：init 不生成 `docs/rules/backend/` 文件（编码规范用插件 `rules/`）
- [ ] **第二步**：已存在文件均未覆盖；无对应工程则不创建该栈目录
- [ ] **第三步**：`AGENTS.md` 不存在则按五节创建；存在则未覆盖；**目录地图** 含 `docs/` 子目录及主要业务目录说明
- [ ] 交付清单区分新建与跳过项
- [ ] 未写入密钥、token
