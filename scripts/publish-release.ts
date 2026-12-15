/**
 * Command line entry for one reconciliation. The orchestrator lives in
 * release-publisher.ts so tests drive it without running this CLI.
 */
import { ghGateway } from "./release-gateway";
import { reconcile } from "./release-publisher";
import { VERSION, type Candidate } from "./release-sequence";

const [mode, commit, version, directory] = process.argv.slice(2);
if (
  !["plan", "run"].includes(mode ?? "") ||
  !/^[0-9a-f]{40}$/.test(commit ?? "") ||
  !VERSION.test(version ?? "") ||
  !directory
)
  throw new Error(
    "Usage: publish-release.ts <plan|run> <40-hex-commit> <0.1.N> <verified-asset-directory>",
  );
const repository = process.env.GITHUB_REPOSITORY;
if (!repository) throw new Error("GITHUB_REPOSITORY is required");
const candidate: Candidate = { version: version!, commit: commit!, tag: `v${version}` };
const outcome = reconcile(candidate, directory!, ghGateway(), repository);
console.log(JSON.stringify(outcome));
if (outcome.action === "published" && mode === "plan")
  throw new Error("A plan run must not publish; use run");
