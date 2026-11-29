/**
 * dsh-pc-steward — DSH plugin host half.
 * Registers the butler tools into DeepSeek Harness via ctx.tools.register(defineTool(...)).
 * The same tools are also exposed as a standalone MCP server at src/index.js.
 */
import { TOOL_DEFS } from "./src/tools-defs.js";
import { callTool } from "./src/tools/index.js";
import { resolveDefineTool } from "./lib/hostdeps.mjs";

export const name = "pc-steward";
export const inject = ["tools"];

const defineTool = await resolveDefineTool();

const textOutput = {
  schema: { type: "json" },
  render: function (args, value) {
    return [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }];
  },
};

function safe(v) {
  if (v === undefined || v === null || typeof v === "string" || typeof v === "number" || typeof v === "boolean") return v;
  try { return JSON.parse(JSON.stringify(v)); } catch (e) { return String(v); }
}

function toParameters(def) {
  const parameters = {};
  const schema = def.inputSchema || {};
  const props = schema.properties || {};
  const required = schema.required || [];
  for (const key of Object.keys(props)) {
    const p = props[key] || {};
    const entry = { type: p.type === "integer" ? "number" : (p.type || "string"), description: p.description || "" };
    if (required.indexOf(key) >= 0) entry.required = true;
    parameters[key] = entry;
  }
  return parameters;
}

export function apply(ctx, config) {
  const tool = function (spec) {
    return ctx.tools.register(defineTool({
      ...spec,
      output: spec.output || textOutput,
      async execute(args, exec) { return safe(await spec.execute(args, exec)); },
    }));
  };
  for (const def of TOOL_DEFS) {
    tool({
      name: def.name,
      description: def.description,
      parameters: toParameters(def),
      async execute(args) { return callTool(def.name, args || {}); },
    });
  }
}
