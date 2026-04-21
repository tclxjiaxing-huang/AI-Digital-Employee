#!/usr/bin/env node
// Jean 平台环境检查脚本
// 作用：确认 Node / git / MCP CLI 可用
// 用法：node skills/jean-platform/scripts/check-env.js

const { execSync } = require("node:child_process");

const MIN_NODE = 18;

function log(tag, msg) {
  console.log(`[check-env] ${tag} ${msg}`);
}

function check(cmd, label, required = true) {
  try {
    const out = execSync(cmd, { stdio: ["ignore", "pipe", "pipe"] })
      .toString()
      .trim();
    log("OK", `${label}: ${out.split("\n")[0]}`);
    return true;
  } catch (e) {
    log(required ? "ERR" : "WARN", `${label} 不可用：${cmd}`);
    return false;
  }
}

let ok = true;

// Node 版本
const nodeMajor = Number(process.versions.node.split(".")[0]);
if (nodeMajor < MIN_NODE) {
  log("ERR", `Node 版本 ${process.versions.node} < ${MIN_NODE}，请升级`);
  ok = false;
} else {
  log("OK", `Node ${process.versions.node}`);
}

ok = check("git --version", "git") && ok;
ok = check("mcp --version", "mcp") && ok;

// git remote（可选）
check("git remote get-url origin", "git remote origin", false);

if (!ok) {
  process.exit(1);
}
log("OK", "环境检查通过");
