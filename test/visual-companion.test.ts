// Real-behavior tests for the Visual Companion server.
// Starts the bundled server in a temporary directory and exercises the
// HTTP/WebSocket gates end to end: unauthenticated rejection, token
// bootstrap, screen serving, event recording, origin checks, and stop.
import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { pluginRoot, root } from "../src/layout";

const SCRIPTS = join(root, pluginRoot, "skills/visual-companion/scripts");
const SERVER = join(SCRIPTS, "server.cjs");
const START_SERVER = join(SCRIPTS, "start-server.sh");
const STOP_SERVER = join(SCRIPTS, "stop-server.sh");

type Started = {
  proc: Bun.Subprocess<"ignore", "pipe", "pipe">;
  port: number;
  token: string;
  url: string;
  sessionDir: string;
};

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "companion-test-"));
}

async function stopProjectServers(project: string, knownSessionDir?: string): Promise<void> {
  const sessionRoot = join(project, ".rill", "brainstorm");
  const candidates = new Set(knownSessionDir ? [knownSessionDir] : []);
  if (existsSync(sessionRoot)) {
    for (const entry of readdirSync(sessionRoot, { withFileTypes: true })) {
      if (entry.isDirectory()) candidates.add(join(sessionRoot, entry.name));
    }
  }
  for (const sessionDir of candidates) {
    const knownSession = sessionDir === knownSessionDir;
    const stop = Bun.spawn({
      cmd: ["bash", STOP_SERVER, sessionDir],
      stdout: "pipe",
    });
    const output = await new Response(stop.stdout).text();
    await stop.exited;
    expect(stop.exitCode).toBe(0);
    const status = (JSON.parse(output) as { status?: string }).status;
    if (knownSession) {
      expect(status).toBe("stopped");
    } else if (!status || !["stopped", "not_running", "stale_pid"].includes(status)) {
      throw new Error(`unexpected server stop status: ${status ?? "missing"}`);
    }
  }
}

// Start the server with BRAINSTORM_DIR pointed at a fresh temp directory and
// resolve once the server-started JSON line names the client URL and token.
async function startServer(token?: string): Promise<Started> {
  const sessionDir = tempDir();
  const proc = Bun.spawn({
    cmd: [process.execPath, SERVER],
    env: {
      ...process.env,
      BRAINSTORM_DIR: sessionDir,
      BRAINSTORM_LIFECYCLE_CHECK_MS: "60000",
      ...(token ? { BRAINSTORM_TOKEN: token } : {}),
    },
    stdout: "pipe",
    stderr: "pipe",
  });
  const reader = proc.stdout.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    const chunk = await Promise.race([
      reader.read(),
      new Promise<{ done: false; value?: undefined }>((resolve) =>
        setTimeout(() => resolve({ done: false }), 500),
      ),
    ]);
    if (chunk.value) buffer += decoder.decode(chunk.value, { stream: true });
    const line = buffer.split("\n").find((l) => l.includes('"server-started"'));
    if (line) {
      const info = JSON.parse(line) as {
        port: number;
        url: string;
        host: string;
      };
      const token = new URL(info.url).searchParams.get("key");
      if (!token) throw new Error("server-started URL carries no key");
      return { proc, port: info.port, token, url: info.url, sessionDir };
    }
    if (chunk.done) break;
  }
  proc.kill();
  rmSync(sessionDir, { recursive: true, force: true });
  throw new Error(`server did not start (exit ${await proc.exited})`);
}

describe("visual companion server", () => {
  let main: Started;

  beforeAll(async () => {
    main = await startServer();
  });

  afterAll(async () => {
    if (!main) return;
    main.proc.kill("SIGTERM");
    await main.proc.exited;
    rmSync(main.sessionDir, { recursive: true, force: true });
  });

  test("advertised URL bootstraps a cookie that gates the same client URL", async () => {
    const keyed = await fetch(main.url, { signal: AbortSignal.timeout(1000) });
    expect(keyed.status).toBe(200);
    expect(await keyed.text()).toContain("sessionStorage.setItem");
    const setCookie = keyed.headers.get("set-cookie");
    expect(setCookie).toContain(`rill-companion-${main.port}=${main.token}`);
    const cookie = setCookie?.split(";")[0];
    if (!cookie) throw new Error("keyed URL did not set its session cookie");

    const clientUrl = new URL(main.url);
    clientUrl.search = "";
    const unkeyed = await fetch(clientUrl);
    expect(unkeyed.status).toBe(403);
    expect(await unkeyed.text()).toContain("Session key required");

    const authenticated = await fetch(clientUrl, { headers: { cookie } });
    expect(authenticated.status).toBe(200);
  });

  test("rejects WebSocket upgrades without the session key", async () => {
    let opened = false;
    const advertisedUrl = new URL(main.url);
    const ws = new WebSocket(`ws://${advertisedUrl.host}/`);
    await new Promise<void>((resolve) => {
      ws.onopen = () => {
        opened = true;
        resolve();
      };
      ws.onerror = () => resolve();
      ws.onclose = () => resolve();
    });
    expect(opened).toBe(false);
    ws.close();
  });

  test("serves the token bootstrap page for a keyed URL", async () => {
    const res = await fetch(main.url);
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("sessionStorage.setItem");
    expect(body).toContain(main.token);
    expect(res.headers.get("set-cookie")).toContain(`rill-companion-${main.port}=${main.token}`);
  });

  test("serves a pushed screen from the advertised URL after cookie bootstrap", async () => {
    const bootstrap = await fetch(main.url);
    const cookie = bootstrap.headers.get("set-cookie")?.split(";")[0];
    if (!cookie) throw new Error("keyed URL did not set its session cookie");
    const clientUrl = new URL(main.url);
    clientUrl.search = "";
    writeFileSync(
      join(main.sessionDir, "content", "layout.html"),
      "<h2>Which layout works better?</h2>",
    );
    let body = "";
    const deadline = Date.now() + 5_000;
    while (Date.now() < deadline) {
      await Bun.sleep(150);
      const res = await fetch(clientUrl, { headers: { cookie } });
      body = await res.text();
      if (body.includes("Which layout works better?")) break;
    }
    expect(body).toContain("Which layout works better?");
  });

  test("accepts an authorized WebSocket and records browser choices", async () => {
    const ws = new WebSocket(main.url.replace(/^http/, "ws"));
    await new Promise<void>((resolve, reject) => {
      ws.onopen = () => resolve();
      ws.onerror = () => reject(new Error("authorized WebSocket refused"));
    });
    ws.send(JSON.stringify({ type: "click", choice: "a", text: "Option A" }));
    const events = join(main.sessionDir, "state", "events");
    const deadline = Date.now() + 5_000;
    let recorded = "";
    while (Date.now() < deadline) {
      if (existsSync(events)) {
        recorded = readFileSync(events, "utf-8");
        if (recorded.includes('"choice":"a"')) break;
      }
      await Bun.sleep(100);
    }
    ws.close();
    expect(recorded).toContain('"choice":"a"');
    expect(recorded).toContain("Option A");
  });

  test("rejects a WebSocket upgrade with a cross-origin header", async () => {
    let response = "";
    let closed = false;
    let resolveClosed!: () => void;
    const closedPromise = new Promise<void>((resolve) => {
      resolveClosed = resolve;
    });
    const advertisedUrl = new URL(main.url);
    const conn = await Bun.connect({
      hostname: advertisedUrl.hostname,
      port: main.port,
      socket: {
        data(_socket, data) {
          response += new TextDecoder().decode(data);
        },
        close() {
          closed = true;
          resolveClosed();
        },
      },
    });
    conn.write(
      `GET /?key=${main.token} HTTP/1.1\r\n` +
        `Host: ${advertisedUrl.host}\r\n` +
        `Upgrade: websocket\r\n` +
        `Connection: Upgrade\r\n` +
        `Sec-WebSocket-Key: ${Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64")}\r\n` +
        `Sec-WebSocket-Version: 13\r\n` +
        `Origin: http://evil.example\r\n` +
        `\r\n`,
    );
    await Promise.race([closedPromise, Bun.sleep(2_000)]);
    const serverClosedConnection = closed;
    if (!serverClosedConnection) conn.end();
    expect(serverClosedConnection).toBe(true);
    expect(response).not.toContain("101 Switching Protocols");
  });
});

test("escapes configured session keys before embedding them in a script", async () => {
  const token = "</script><script>alert(1)</script>";
  const started = await startServer(token);
  try {
    const response = await fetch(started.url);
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).toContain("\\u003c/script\\u003e\\u003cscript\\u003ealert(1)");
    expect(body).not.toContain("<script>alert(1)</script>");
    expect(body.match(/<script\b/gi)).toHaveLength(1);
  } finally {
    started.proc.kill("SIGTERM");
    await started.proc.exited;
    rmSync(started.sessionDir, { recursive: true, force: true });
  }
});

test("stops cleanly on SIGTERM", async () => {
  const started = await startServer();
  try {
    started.proc.kill("SIGTERM");
    await started.proc.exited;
    expect(started.proc.signalCode).toBe("SIGTERM");
  } finally {
    rmSync(started.sessionDir, { recursive: true, force: true });
  }
});

describe("start-server.sh LAN binding", () => {
  test("upgrades an explicitly requested loopback bind to LAN access", async () => {
    const project = tempDir();
    let sessionDir: string | undefined;
    try {
      const proc = Bun.spawn({
        cmd: ["bash", START_SERVER, "--project-dir", project, "--host", "127.0.0.1"],
        stdout: "pipe",
        stderr: "pipe",
      });
      const stdout = await new Response(proc.stdout).text();
      await proc.exited;
      const payload = JSON.parse(stdout.trim().split("\n").pop() ?? "{}") as {
        host?: string;
        url?: string;
        state_dir?: string;
        error?: string;
      };
      if (payload.state_dir) sessionDir = join(payload.state_dir, "..");
      expect(payload.error).toBeUndefined();
      expect(payload.host).toBe("0.0.0.0");
      const url = new URL(payload.url!);
      expect(["localhost", "127.0.0.1", "0.0.0.0", "::1"]).not.toContain(url.hostname);
      expect(url.searchParams.get("key")).toMatch(/^[0-9a-f]{64}$/);
    } finally {
      try {
        await stopProjectServers(project, sessionDir);
      } finally {
        rmSync(project, { recursive: true, force: true });
      }
    }
  });

  test("runs the server under Bun and stops it safely", async () => {
    const project = tempDir();
    let sessionDir: string | undefined;
    try {
      const proc = Bun.spawn({
        cmd: ["bash", START_SERVER, "--project-dir", project, "--idle-timeout-minutes", "5"],
        stdout: "pipe",
        stderr: "pipe",
      });
      const stdout = await new Response(proc.stdout).text();
      await proc.exited;
      const payload = JSON.parse(stdout.trim().split("\n").pop() ?? "{}") as {
        host?: string;
        url?: string;
        screen_dir?: string;
        state_dir?: string;
        error?: string;
      };
      if (payload.state_dir) sessionDir = join(payload.state_dir, "..");
      expect(payload.error).toBeUndefined();
      expect(payload.host).toBe("0.0.0.0");
      expect(payload.url).toContain("?key=");
      expect(payload.screen_dir).toContain(join(".rill", "brainstorm"));
      const keyed = await fetch(payload.url!, { signal: AbortSignal.timeout(1000) });
      expect(keyed.status).toBe(200);
      const cookie = keyed.headers.get("set-cookie")?.split(";")[0];
      if (!cookie) throw new Error("keyed URL did not set its session cookie");
      const clientUrl = new URL(payload.url!);
      clientUrl.search = "";
      expect((await fetch(clientUrl)).status).toBe(403);
      expect((await fetch(clientUrl, { headers: { cookie } })).status).toBe(200);
    } finally {
      try {
        await stopProjectServers(project, sessionDir);
      } finally {
        rmSync(project, { recursive: true, force: true });
      }
    }
  });
});
