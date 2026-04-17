// Jean 平台构建 & 部署自动化脚本
// 用法：
//   npx tsx skills/jean-platform/scripts/build-deploy.ts \
//     --env=stage [--branch=main] [--commit=HEAD] [--timeout=900] [--dry-run]
//
// 退出码：
//   0  成功
//   2  参数 / token / appUk 错误
//   10 构建失败
//   11 构建超时
//   20 部署失败
//   21 部署超时
//   22 目标环境不存在

import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const TOKEN_PATH = resolve(
  process.cwd(),
  "skills/jean-platform/assets/jean-token",
);
const JEAN_API = process.env.JEAN_API ?? "https://jean.17usoft.com/api/v1";
const POLL_MS = 5_000;
const VALID_ENVS = new Set(["test", "stage", "product"]);

interface Args {
  env: string;
  branch: string;
  commit: string;
  timeout: number;
  dryRun: boolean;
  confirm?: string;
  ticket?: string;
}

function parseArgs(): Args {
  const args = new Map<string, string>();
  let dryRun = false;
  for (const arg of process.argv.slice(2)) {
    if (arg === "--dry-run") {
      dryRun = true;
      continue;
    }
    const m = arg.match(/^--([^=]+)=(.*)$/);
    if (m) args.set(m[1], m[2]);
  }
  const env = args.get("env");
  if (!env) {
    console.error("[build-deploy] 必须指定 --env=test|stage|product");
    process.exit(2);
  }
  if (!VALID_ENVS.has(env) && !env.startsWith("custom-")) {
    console.error(`[build-deploy] 非法 --env=${env}`);
    process.exit(2);
  }
  return {
    env,
    branch: args.get("branch") ?? "main",
    commit:
      args.get("commit") ??
      execSync("git rev-parse HEAD").toString().trim(),
    timeout: Number(args.get("timeout") ?? 900),
    dryRun,
    confirm: args.get("confirm"),
    ticket: args.get("ticket"),
  };
}

function readToken(): string {
  const t =
    process.env.JEAN_TOKEN ??
    (existsSync(TOKEN_PATH) ? readFileSync(TOKEN_PATH, "utf8").trim() : "");
  if (!t) {
    console.error("[build-deploy] 未找到 token");
    process.exit(2);
  }
  return t;
}

async function api<T>(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${JEAN_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status} ${path} -> ${body}`);
  }
  return (await res.json()) as T;
}

function log(stage: string, msg: string) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${stage}] ${msg}`);
}

async function ensureEnv(appUk: string, env: string, token: string) {
  type EnvResp = { envs: { env: string }[] };
  const data = await api<EnvResp>(
    `/apps/${encodeURIComponent(appUk)}/envs`,
    token,
  );
  if (!data.envs.some((e) => e.env === env)) {
    console.error(`[build-deploy] 目标环境 ${env} 不存在`);
    process.exit(22);
  }
}

async function triggerBuild(
  appUk: string,
  args: Args,
  token: string,
): Promise<string> {
  type Resp = { buildId: string };
  const data = await api<Resp>(`/builds`, token, {
    method: "POST",
    body: JSON.stringify({
      appUk,
      branch: args.branch,
      commit: args.commit,
    }),
  });
  return data.buildId;
}

async function pollBuild(buildId: string, args: Args, token: string) {
  type Resp = { status: string; logUrl?: string };
  const deadline = Date.now() + args.timeout * 1000;
  while (Date.now() < deadline) {
    const data = await api<Resp>(`/builds/${buildId}`, token);
    log("build", `buildId=${buildId} status=${data.status}`);
    if (data.status === "SUCCESS") return;
    if (["FAILED", "CANCELLED"].includes(data.status)) {
      console.error(
        `[build-deploy] 构建失败：${data.logUrl ?? "(无日志 URL)"}`,
      );
      process.exit(10);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  console.error(`[build-deploy] 构建超时，buildId=${buildId}`);
  process.exit(11);
}

async function triggerDeploy(
  appUk: string,
  buildId: string,
  args: Args,
  token: string,
): Promise<string> {
  type Resp = { deployId: string };
  const data = await api<Resp>(`/deploys`, token, {
    method: "POST",
    body: JSON.stringify({
      appUk,
      env: args.env,
      buildId,
      ticket: args.ticket,
    }),
  });
  return data.deployId;
}

async function pollDeploy(deployId: string, args: Args, token: string) {
  type Resp = { status: string; eventUrl?: string };
  const deadline = Date.now() + args.timeout * 1000;
  while (Date.now() < deadline) {
    const data = await api<Resp>(`/deploys/${deployId}`, token);
    log("deploy", `deployId=${deployId} status=${data.status}`);
    if (data.status === "SUCCESS") return;
    if (["FAILED", "ROLLED_BACK"].includes(data.status)) {
      console.error(
        `[build-deploy] 部署失败：${data.eventUrl ?? "(无事件 URL)"}`,
      );
      process.exit(20);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
  console.error(`[build-deploy] 部署超时，deployId=${deployId}`);
  process.exit(21);
}

async function main() {
  const args = parseArgs();
  const token = readToken();

  if (args.env === "product" && args.confirm !== "I-KNOW-THIS-IS-PROD") {
    console.error(
      "[build-deploy] 生产环境必须传 --confirm=I-KNOW-THIS-IS-PROD",
    );
    process.exit(2);
  }

  // 通过 get-appuk.ts 同样逻辑识别（此处简化为调用它的输出）
  const appUk = execSync(
    "npx --yes tsx skills/jean-platform/scripts/get-appuk.ts",
    { stdio: ["ignore", "pipe", "inherit"] },
  )
    .toString()
    .trim();

  log("init", `appUk=${appUk} env=${args.env} branch=${args.branch} commit=${args.commit.slice(0, 8)}`);

  if (args.dryRun) {
    log("dry-run", "仅打印动作，不触发 Jean");
    return;
  }

  await ensureEnv(appUk, args.env, token);

  const buildId = await triggerBuild(appUk, args, token);
  log("build", `已触发构建 buildId=${buildId}`);
  await pollBuild(buildId, args, token);

  const deployId = await triggerDeploy(appUk, buildId, args, token);
  log("deploy", `已触发部署 deployId=${deployId}`);
  await pollDeploy(deployId, args, token);

  log("done", `构建 + 部署完成 appUk=${appUk} env=${args.env}`);
}

main().catch((e) => {
  console.error(`[build-deploy] 未处理异常：${e}`);
  process.exit(1);
});
