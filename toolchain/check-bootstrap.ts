import { execFileSync } from "node:child_process";
import versions from "./versions.json";

function stableVersion(token: string | undefined) {
  if (typeof token !== "string" || !/^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/.test(token)) {
    return undefined;
  }
  return token.split(".").map(BigInt);
}

export function acceptsBootstrapVersion(
  name: "just" | "uv",
  output: string,
  minimum: string,
): boolean {
  const [tool, token] = output.split(/[\r\n]/, 1)[0].split(/\s+/, 2);
  if (tool !== name) return false;
  const actual = stableVersion(token);
  const required = stableVersion(minimum);
  if (!actual || !required) return false;
  for (const [index, component] of actual.entries()) {
    if (component !== required[index]) return component > required[index];
  }
  return true;
}

if (import.meta.main) {
  for (const name of ["just", "uv"] as const) {
    const minimum = versions[name];
    let output: string;
    try {
      output = execFileSync(name, ["--version"], { encoding: "utf8" });
    } catch {
      console.error(`${name}: expected >= ${minimum}, command failed: ${name} --version`);
      process.exit(1);
    }
    const [line] = output.split(/[\r\n]/, 1);
    if (!acceptsBootstrapVersion(name, output, minimum)) {
      console.error(`${name}: expected >= ${minimum}, observed ${JSON.stringify(line)}`);
      process.exit(1);
    }
    console.log(line);
  }
}
