import { sequence } from "../src/release-sequence";

export * from "../src/release-sequence";

if (import.meta.main) {
  const [mainTip] = process.argv.slice(2);
  if (!mainTip) {
    console.error("Usage: release-sequence.ts <main-tip-sha>");
    process.exit(2);
  }
  console.log(JSON.stringify(sequence(process.cwd(), mainTip)));
}
