// 通过 git remote URL 识别 Jean 平台 appUk
// 用法：npx tsx skills/jean-platform/scripts/get-appuk.ts
//
// 策略：
// 1. 读取 git remote origin URL
// 2. 解析 owner/repo
// 3. 调用 Jean 平台 HTTP 接口 /apps/search?repo=owner/repo 查询 appUk
// 4. 若 MCP 可用，可优先走 `mcp jean app resolve --repo=...`

import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const TOKEN_PATH = resolve(
  process.cwd(),
  "skills/jean-platform/assets/jean-token",
);
const JEAN_API = process.env.JEAN_API ?? "https://jean.17usoft.com/api/v1";

function readToken(): string {
  const t =
    process.env.JEAN_TOKEN ??
    (existsSync(TOKEN_PATH) ? readFileSync(TOKEN_PATH, "utf8").trim() : "");
  if (!t) {
    console.error("[get-appuk] 缺少 token，请先运行 validate-token.ts");
    process.exit(2);
  }
  return t;
}

function readRemote(): string {
  try {
    return execSync("git remote get-url origin").toString().trim();
  } catch {
    console.error("[get-appuk] 当前目录不是 git 仓库或未配置 origin");
    process.exit(2);
  }
}

function parseRepo(url: string): string {
  // 支持形式：
  //   git@git.17usoft.com:group/repo.git
  //   https://git.17usoft.com/group/repo.git
  const m = url.match(/[:/]([^:/]+\/[^/]+?)(?:\.git)?$/);
  if (!m) {
    console.error(`[get-appuk] 无法解析 remote: ${url}`);
    process.exit(2);
  }
  return m[1];
}

async function resolveAppUk(repo: string, token: string): Promise<string> {
  const res = await fetch(
    `${JEAN_API}/apps/search?repo=${encodeURIComponent(repo)}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) {
    console.error(`[get-appuk] 查询失败：HTTP ${res.status}`);
    process.exit(1);
  }
  const data = (await res.json()) as { appUk?: string; candidates?: string[] };
  if (data.appUk) return data.appUk;

  if (data.candidates?.length) {
    console.error(
      `[get-appuk] 未精确匹配，候选：${data.candidates.join(", ")}`,
    );
  } else {
    console.error("[get-appuk] 未查询到对应 appUk，请在 Jean 平台确认");
  }
  process.exit(1);
}

async function main() {
  const remote = readRemote();
  const repo = parseRepo(remote);
  const token = readToken();
  const appUk = await resolveAppUk(repo, token);
  console.log(appUk);
}

main();
