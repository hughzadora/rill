import { join } from "node:path";
import { readdirSync } from "node:fs";
import { candidates } from "./release-stage";
import { ghGateway } from "./release-gateway";
import { reconcile } from "./release-publisher";

const [tip, root] = process.argv.slice(2);
const repository = process.env.GITHUB_REPOSITORY;
if (!root || !tip || !repository)
  throw new Error("Expected repository, main tip and staged assets");
const ready = candidates(tip);
const staged = new Set(readdirSync(root));
for (const candidate of ready) {
  const directory = `release-${candidate.version}`;
  if (!staged.has(directory)) break;
  console.log(reconcile(candidate, join(root, directory), ghGateway(), repository));
  const latest = ghGateway()({ method: "GET", path: `/repos/${repository}/releases/latest` });
  if (latest.status !== 200 || (latest.body as { tag_name: string }).tag_name !== candidate.tag)
    throw new Error("Latest release mismatch");
  staged.delete(directory);
}
if (staged.size) throw new Error("Staged versions do not match verified main history");
