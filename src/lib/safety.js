const BLOCKED = [
  "rm -rf", "rm -fr", "rmdir /s", "del /f", "del /q", "format ", "mkfs",
  "diskpart", "shutdown", "reboot", "reg delete", "remove-item", "dd if=",
  "cipher /w", "> /dev/sd", ":(){",
];

const REVIEW = [
  "rm ", "mv ", "chmod", "chown", "reg add", "schtasks", "taskkill",
  "net user", "sc delete", "sc stop", "sc config", "cp -r", "truncate ", "> /etc/",
];

export function classifyCommand(command) {
  const c = String(command || "").toLowerCase();
  if (!c.trim()) throw new Error("command is required");
  const blocked = BLOCKED.filter(function (t) { return c.indexOf(t) >= 0; });
  if (blocked.length) {
    return { command: command, verdict: "blocked", reason: "Matches a destructive pattern.", matched: blocked };
  }
  const review = REVIEW.filter(function (t) { return c.indexOf(t) >= 0; });
  if (review.length) {
    return { command: command, verdict: "review", reason: "Mutating command; require explicit user confirmation.", matched: review };
  }
  return { command: command, verdict: "safe", reason: "No destructive or mutating pattern detected. Still verify intent." };
}
