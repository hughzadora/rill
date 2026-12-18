import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

type ActionPin = {
  version: string;
  sha: string;
  runtime: "node24" | "composite" | "docker";
  metadata: string;
};

type CheckState = {
  registry: Record<string, ActionPin>;
  used: Set<string>;
  errors: string[];
};

function validatePin(
  name: string,
  sha: string,
  comment: string,
  file: string,
  line: number,
  pin: ActionPin,
  errors: string[],
) {
  if (sha !== pin.sha)
    errors.push(`${file}:${line}: ${name} SHA ${sha} differs from registry ${pin.sha}`);
  if (!comment.includes(pin.version))
    errors.push(`${file}:${line}: ${name} must retain version comment ${pin.version}`);
  if (
    !pin.metadata.includes(pin.sha) ||
    !pin.metadata.startsWith("https://raw.githubusercontent.com/")
  )
    errors.push(`${name}: metadata URL must resolve to the pinned upstream commit`);
  if (pin.runtime === "node24" && name.includes("artifact") && !/Node 24/i.test(comment))
    errors.push(`${file}:${line}: artifact action must state its verified Node 24 runtime`);
}

function inspectUseLine(line: string, index: number, file: string, state: CheckState) {
  const match = line.match(/^\s*uses:\s*([^\s#]+)\s*(?:#\s*(.*))?$/);
  if (!match) return;
  const reference = match[1];
  if (reference.startsWith("./")) return;
  const separator = reference.lastIndexOf("@");
  if (separator <= 0) {
    state.errors.push(
      `${file}:${index + 1}: action must be pinned to a full commit SHA: ${reference}`,
    );
    return;
  }
  const name = reference.slice(0, separator);
  const sha = reference.slice(separator + 1);
  if (!/^[a-f0-9]{40}$/.test(sha)) {
    state.errors.push(`${file}:${index + 1}: action ref is not a full immutable SHA: ${reference}`);
    return;
  }
  const pin = state.registry[name];
  if (!pin) {
    state.errors.push(
      `${file}:${index + 1}: action is missing from toolchain/actions.json: ${name}`,
    );
    return;
  }
  state.used.add(name);
  validatePin(name, sha, match[2] ?? "", file, index + 1, pin, state.errors);
}

export function checkActionPins(root = process.cwd()) {
  const registryPath = resolve(root, "toolchain/actions.json");
  const registry = JSON.parse(readFileSync(registryPath, "utf8")) as Record<string, ActionPin>;
  const workflowRoot = resolve(root, ".github/workflows");
  const files = readdirSync(workflowRoot)
    .filter((name) => /\.ya?ml$/i.test(name))
    .sort();
  const state: CheckState = { registry, used: new Set(), errors: [] };

  for (const file of files) {
    const path = join(workflowRoot, file);
    const lines = readFileSync(path, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => inspectUseLine(line, index, file, state));
  }
  for (const name of Object.keys(registry)) {
    if (!state.used.has(name))
      state.errors.push(`${name}: registry entry is not referenced by a workflow`);
  }
  if (state.errors.length)
    throw new Error(`GitHub Actions pin validation failed:\n${state.errors.join("\n")}`);
  return { workflows: files.length, actions: state.used.size };
}

if (import.meta.main) {
  try {
    const result = checkActionPins();
    console.log(
      `Validated ${result.actions} immutable GitHub Actions pins across ${result.workflows} workflows.`,
    );
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  }
}
