# 给 AI 助手看的（本仓库 = 一个 DSH 插件）

dsh-pc-steward 是一个 **DSH（DeepSeek Harness）插件**，给 Harness 装一套安全的“PC 管家”工具与技能。

## 它提供什么

- 22 个工具（17 只读 + 5 个需 confirm 的动作）：系统信息 / 一键健康巡检 / 磁盘用量 / 进程 Top / 文件查找 /
  大文件查找 / 整理计划（dry-run）/ 目录占用 / 网络信息 / 开机启动项 / 系统事件错误 / 已装软件 /
  开路径·开链接·开应用·结束进程·隔离文件（均 confirm 门控）/ 技能列表 / 读技能 / 技能匹配 / 任务拆解 / 命令分级。
- 12 个 Agent Skills（SKILL.md）：磁盘空间分析、蓝屏排查、文件整理、IT 资产盘点、性能检查、网络诊断、
  开机启动优化、软件清单审计、驱动诊断、事件日志分析、磁盘性能、安全基线。

## 帮用户安装时，按这个顺序

1. 确认 DSH 版本 >= 0.1.7-rc.1（版本不满足时内核会静默跳过该插件）。
2. 安装：
   - npm（发布后）：dsh plugin --profile web add dsh-pc-steward
   - 直接来源仓库：dsh plugin --profile web add github:Anguis-L/dsh-pc-steward
   - 本地开发：dsh plugin --profile web add link:<插件目录>
3. 提醒用户重启一次 dsh（插件在 bundle 层组装，需重启生效；新版支持 HMR 热挂载）。
4. 重启后在工具注册列表里应能看到 butler_ 前缀的 22 个工具。

## 安全边界

- 所有工具默认只读；动作类工具只在 confirm:true 时执行，且可逆、拒动系统关键进程/目录。
- butler_guard_command 可对命令做 safe / review / blocked 分级。
