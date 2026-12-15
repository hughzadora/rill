/**
 * The narrow GitHub API surface publication uses. It is an interface, not a
 * client: the reconciler and the tests substitute a scripted gateway, so the
 * failure, interruption and concurrency paths are exercised without a token and
 * without any remote write.
 */
import { execFileSync } from "node:child_process";

export type Request = {
  method: "GET" | "POST" | "PATCH";
  path: string;
  body?: unknown;
  /**
   * Raw asset bytes for an upload, passed to `gh api --input` as a file path.
   * Keeping the path rather than the bytes keeps large archives off the command
   * line and lets `gh` stream them.
   */
  file?: string;
};

export type Response = { status: number; body: unknown };

export type Gateway = (request: Request) => Response;

/**
 * The real gateway, wrapping `gh api`. It takes no repository argument because
 * the token selects the repository and the paths are already fully qualified.
 */
export function ghGateway(): Gateway {
  return (request) => {
    const args = ["api", "--method", request.method];
    if (request.file) {
      args.push("--header", "Content-Type: application/octet-stream");
    } else if (request.body !== undefined) {
      args.push("--header", "Accept: application/vnd.github+json");
      args.push("--input", "-");
    }
    args.push(request.path);
    if (request.file) args.push("--input", request.file);
    try {
      const stdout = execFileSync("gh", args, {
        encoding: "buffer",
        input: request.body !== undefined ? JSON.stringify(request.body) : undefined,
        maxBuffer: 512 * 1024 * 1024,
      }) as Buffer;
      return { status: 200, body: stdout.length ? JSON.parse(stdout.toString("utf8")) : null };
    } catch (error) {
      const failure = error as { status?: number; stdout?: Buffer };
      const status = failure.status;
      if (typeof status === "number") {
        const body = failure.stdout?.length ? safeParse(failure.stdout.toString("utf8")) : null;
        return { status, body };
      }
      throw new Error(
        `gh api ${request.method} ${request.path} failed: ${(error as Error).message}`,
      );
    }
  };
}

function safeParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function endpoint(path: string, repository: string) {
  return `/repos/${repository}/${path}`;
}

/** A git ref creation that already exists is the concurrency signal, not an error. */
export const REF_EXISTS = 422;
