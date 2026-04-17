// 浏览器登录获取 Jean 平台 token
// 用法：npx tsx skills/jean-platform/scripts/get-jean-token.ts
//
// 策略：
// 1. 打开 Jean 登录页
// 2. 引导用户复制回调 token 粘贴到终端
// 3. 校验并落盘到 assets/jean-token
//
// 注意：不要把 token 打印到终端或日志（仅尾 4 位）。

import { execSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const LOGIN_URL =
  process.env.JEAN_LOGIN_URL ?? "https://jean.17usoft.com/login?redirect=cli";
const TOKEN_PATH = resolve(
  process.cwd(),
  "skills/jean-platform/assets/jean-token",
);

function openBrowser(url: string) {
  const cmd =
    process.platform === "darwin"
      ? `open "${url}"`
      : process.platform === "win32"
        ? `start "" "${url}"`
        : `xdg-open "${url}"`;
  try {
    execSync(cmd, { stdio: "ignore" });
  } catch {
    console.error(`[get-jean-token] 打开浏览器失败，请手动访问：\n  ${url}`);
  }
}

async function main() {
  console.log(`[get-jean-token] 打开登录页：${LOGIN_URL}`);
  openBrowser(LOGIN_URL);

  const rl = createInterface({ input, output });
  const token = (await rl.question("请粘贴 token（回车确认）: ")).trim();
  rl.close();

  if (!token) {
    console.error("[get-jean-token] token 为空，已取消");
    process.exit(2);
  }

  mkdirSync(dirname(TOKEN_PATH), { recursive: true });
  writeFileSync(TOKEN_PATH, token, { mode: 0o600 });
  console.log(
    `[get-jean-token] 已写入 ${TOKEN_PATH}（尾 4 位：****${token.slice(-4)}）`,
  );
  console.log("[get-jean-token] 建议立即运行 validate-token.ts 验证");
}

main();
