const gitTrailer =
  /^(?:Refs|Closes|Fixes|Resolves|Signed-off-by|Co-authored-by|Reviewed-by):\s*\S/i;

function hasBodySection(raw, name) {
  const lines = raw.split(/\r?\n/).slice(1);
  const paragraphStart = lines.findIndex((line) => /^\S/.test(line));
  const paragraphs = lines.slice(paragraphStart);
  const trailerStart = paragraphs.findIndex((line) => gitTrailer.test(line));
  const body = paragraphs.slice(0, trailerStart < 0 ? undefined : trailerStart);
  const index = body.findIndex((line) => line.startsWith(`${name}:`));
  if (index < 0) return false;
  const nextSection = body.findIndex(
    (line, lineIndex) => lineIndex > index && /^[A-Za-z][A-Za-z -]*:/.test(line),
  );
  const section = body.slice(index, nextSection < 0 ? undefined : nextSection);
  return section.some((line, lineIndex) => {
    const content = (lineIndex === 0 ? line.slice(name.length + 1) : line).trim();
    return content && !content.startsWith("#");
  });
}

const commitlintConfig = {
  extends: ["@commitlint/config-conventional"],
  plugins: [
    {
      rules: {
        "body-sections": (commit) => {
          const raw = commit.raw ?? "";
          const valid = hasBodySection(raw, "Why") && hasBodySection(raw, "How");
          return [valid, "commit body must contain non-empty Why: and How: sections"];
        },
      },
    },
  ],
  rules: {
    "body-sections": [2, "always"],
  },
};

export default commitlintConfig;
