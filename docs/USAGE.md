# 使用示例 (dsh-pc-steward)

装上后，在 DSH 里直接用自然语言让 agent 调用 butler_* 工具即可。下面是常见场景与工具流。

## 常见场景

- “电脑有点卡，帮我看看”
  -> butler_health_report(quick:true) -> butler_process_top -> 参考 system-tuneup 技能
- “C 盘满了怎么办”
  -> butler_health_report -> butler_dir_size -> butler_find_large_files -> 参考 disk-space-analysis
- “开机启动项太多了”
  -> butler_startup_items -> 参考 startup-optimization
- “帮我整理下载文件夹”
  -> butler_organize_plan（只看计划）-> 用户确认后 butler_quarantine_files(confirm:true)
- “把这个链接/文件夹打开”
  -> butler_open_url / butler_open_path (confirm:true)
- “看看最近有什么系统错误”
  -> butler_event_errors -> 参考 event-log-triage

## 每日巡检（配合 DSH 定时任务）

建一个 DSH 定时任务，提示词写：
调用 butler_health_report（quick:false），若 summary.healthy=false，就按 recommendations 逐条处理其中的只读项，并输出一份简报告。

## 输出约定

- 只读工具直接返回数据。
- 动作工具默认返回 { mode: "plan" }，只有传 confirm:true 才执行，且可逆。
- 拒绝系统关键进程与系统目录（windows / system32 / program files 等）。

## 示例：health_report 摘要

~~~json
{
  "ok": true,
  "summary": { "healthy": false, "flags": ["disk C:/ 91.2% full"] },
  "recommendations": [ { "area": "disk", "action": "Free space: run butler_dir_size / butler_find_large_files ..." } ]
}
~~~
