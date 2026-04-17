// Jean 平台 token 校验脚本
// 用法：
//   npx tsx skills/jean-platform/scripts/validate-token.ts
//   npx tsx skills/jean-platform/scripts/validate-token.ts --save=<new-token>
//
// 原则：token 不打印完整值，只打印末 4 位
// 注意：Jean 平台未提供 SDK，此处使用 HTTP 直连 + MCP

import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const TOKEN_PATH = resolve(
  process.cwd(),
  "skills/jean-platform/assets/jean-token",
);

// Jean 平台 token 探针接口（示例路径；实际以 MCP / 运维文档为准）
const PROBE_URL = process.env.JEAN_PROBE_URL ?? "https://jean.17usoft.com/api/v1/me";

function mask(token: string): string {
  if (!token) return "(empty)";
  return `****${token.slice(-4)}`;
}

function readCachedToken(): string | null {
  if (!existsSync(TOKEN_PATH)) return null;
  const t = readFileSync(TOKEN_PATH, "utf8").trim();
  return t.length > 0 ? t : null;
}

function writeCachedToken(token: string) {
  mkdirSync(dirname(TOKEN_PATH), { recursive: true });
  writeFileSync(TOKEN_PATH, token, { mode: 0o600 });
}

async function validate(token: string): Promise<boolean> {
  try {
    const res = await fetch(PROBE_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.ok;
  } catch (e) {
    console.error(`[validate-token] 请求失败：${(e as Error).message}`);
    return false;
  }
}

async function main() {
  const saveArg = process.argv.find((a) => a.startsWith("--save="));
  const newToken = saveArg?.split("=", 2)[1];

  const token = newToken ?? process.env.JEAN_TOKEN ?? readCachedToken();
  if (!token) {
    console.error("[validate-token] 未找到 token（env/cache/--save 均为空）");
    process.exit(2);
  }

  console.log(`[validate-token] 校验 token ${mask(token)}`);
  const ok = await validate(token);
  if (!ok) {
    console.error("[validate-token] token 无效或服务探针返回非 2xx");
    process.exit(1);
  }

  if (newToken) {
    writeCachedToken(newToken);
    console.log(`[validate-token] 已保存到 ${TOKEN_PATH}`);
  }
  console.log("[validate-token] OK");
}

main();
