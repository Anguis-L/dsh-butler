#!/usr/bin/env node
import readline from "node:readline";
import { handleMessage } from "./server.js";

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

const pending = new Set();

rl.on("line", function (line) {
  const text = String(line).trim();
  if (!text) return;
  let msg;
  try {
    msg = JSON.parse(text);
  } catch (e) {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }
  const task = handleMessage(msg)
    .then(function (res) { if (res) send(res); })
    .catch(function (err) {
      send({ jsonrpc: "2.0", id: msg && msg.id !== undefined ? msg.id : null, error: { code: -32603, message: String((err && err.message) || err) } });
    })
    .finally(function () { pending.delete(task); });
  pending.add(task);
});

rl.on("close", function () {
  Promise.allSettled(Array.from(pending)).then(function () { process.exit(0); });
});
process.on("SIGINT", function () { process.exit(0); });
