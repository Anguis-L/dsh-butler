import { TOOL_DEFS } from "./tools-defs.js";
import { callTool } from "./tools/index.js";

export const SERVER_INFO = { name: "dsh-pc-steward", version: "0.1.0" };
const PROTOCOL_VERSION = "2024-11-05";

function ok(id, result) {
  return { jsonrpc: "2.0", id: id, result: result };
}
function fail(id, code, message) {
  return { jsonrpc: "2.0", id: id === undefined ? null : id, error: { code: code, message: message } };
}

export async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return fail(null, -32600, "Invalid Request");
  const id = msg.id;
  const method = msg.method;
  const params = msg.params || {};

  if (method === "initialize") {
    return ok(id, {
      protocolVersion: params.protocolVersion || PROTOCOL_VERSION,
      capabilities: { tools: { listChanged: false }, resources: {} },
      serverInfo: SERVER_INFO,
    });
  }
  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }
  if (method === "ping") return ok(id, {});
  if (method === "tools/list") return ok(id, { tools: TOOL_DEFS });
  if (method === "tools/call") {
    const name = params.name;
    const args = params.arguments || {};
    const def = TOOL_DEFS.find(function (t) { return t.name === name; });
    if (!def) return fail(id, -32602, "Unknown tool: " + name);
    try {
      const result = await callTool(name, args);
      const text = typeof result === "string" ? result : JSON.stringify(result, null, 2);
      return ok(id, { content: [{ type: "text", text: text }], isError: false });
    } catch (e) {
      return ok(id, { content: [{ type: "text", text: "Tool error: " + String((e && e.message) || e) }], isError: true });
    }
  }
  if (id === undefined) return null;
  return fail(id, -32601, "Method not found: " + method);
}
