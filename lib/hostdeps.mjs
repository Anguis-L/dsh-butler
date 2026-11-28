/**
 * Resolve defineTool from the host tree, with graceful fallback.
 * A bare top-level import of @deepseek-ai/dsh-tools can make the whole plugin
 * fail to activate on profiles where optional peers are not installed, so we
 * resolve it dynamically and fall back to an identity wrapper.
 */
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function resolveDefineTool() {
  const specs = ["@deepseek-ai/dsh-tools"];
  const roots = [];
  if (process.env.DSH_HOST_MODULES) roots.push(process.env.DSH_HOST_MODULES);
  if (process.env.APPDATA) roots.push(join(process.env.APPDATA, "npm", "node_modules", "@deepseek-ai"));
  for (const r of roots) specs.push(pathToFileURL(join(r, "dsh-tools", "index.js")).href);

  for (const s of specs) {
    try {
      const m = await import(s);
      const f = m.defineTool || (m.default && m.default.defineTool);
      if (typeof f === "function") return f;
    } catch (e) {}
  }
  return function fallbackDefineTool(spec) { return spec; };
}
