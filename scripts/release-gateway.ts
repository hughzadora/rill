import { spawnSync } from "node:child_process";

export type Request = {
  method: "GET" | "POST" | "PATCH";
  path: string;
  body?: unknown;
  /**
   * Local file path for an asset upload, passed to `gh api --input`.
   */
  file?: string;
};

export type Response = { status: number; body: unknown };

export type Gateway = (request: Request) => Response;

export function ghGateway(): Gateway {
  return (request) => {
    const args = ["api", "--include", "--method", request.method, request.path];
    if (request.file)
      args.push("--header", "Content-Type: application/octet-stream", "--input", request.file);
    else if (request.body !== undefined) args.push("--input", "-");
    const result = spawnSync("gh", args, {
      encoding: "utf8",
      input: JSON.stringify(request.body),
      maxBuffer: 32 * 1024 * 1024,
    });
    if (result.error) throw result.error;
    const match = /^HTTP\/\S+ (\d{3})[^\n]*\n(?:[^\r\n]+\r?\n)*\r?\n/.exec(result.stdout);
    const status = Number(match?.[1]);
    if (!match || (result.status !== 0 && status !== 404 && status !== 422))
      throw new Error(`GitHub API request failed: ${result.stderr}`);
    return { status, body: JSON.parse(result.stdout.slice(match[0].length)) };
  };
}

export function endpoint(path: string, repository: string) {
  return `/repos/${repository}/${path}`;
}

export const REF_EXISTS = 422;
export const TAG_NOT_FOUND = 404;
