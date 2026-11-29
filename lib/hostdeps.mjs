import { join } from "node:path";
import { pathToFileURL } from "node:url";

function candidateRoots() {
  const roots = [];
  const push = function (p) { if (p && roots.indexOf(p) < 0) roots.push(p); };
  push(process.env.DSH_HOST_MODULES);
  const pf = process.env.ProgramFiles;
  if (pf) {
    push(join(pf, "nodejs", "node_modules", "@deepseek-ai", "dsh", "node_modules", "@deepseek-ai"));
    push(join(pf, "nodejs", "node_modules", "@deepseek-ai"));
  }
  if (process.env.APPDATA) {
    push(join(process.env.APPDATA, "npm", "node_modules", "@deepseek-ai", "dsh", "node_modules", "@deepseek-ai"));
    push(join(process.env.APPDATA, "npm", "node_modules", "@deepseek-ai"));
  }
  push("/usr/local/lib/node_modules/@deepseek-ai/dsh/node_modules/@deepseek-ai");
  push("/usr/lib/node_modules/@deepseek-ai/dsh/node_modules/@deepseek-ai");
  return roots;
}

export async function resolveDefineTool() {
  const inTest = !!process.env.NODE_TEST_CONTEXT || (process.argv || []).indexOf("--test") >= 0;
  if (inTest) return function localDefineTool(spec) { return spec; };
  const specs = ["@deepseek-ai/dsh-tools"];
  for (const r of candidateRoots()) {
    specs.push(pathToFileURL(join(r, "dsh-tools", "lib", "index.js")).href);
    specs.push(pathToFileURL(join(r, "dsh-tools", "index.js")).href);
  }
  for (const s of specs) {
    try {
      const m = await import(s);
      const f = m.defineTool || (m.default && m.default.defineTool);
      if (typeof f === "function") return f;
    } catch (e) {}
  }
  return function fallbackDefineTool(spec) { return spec; };
}
