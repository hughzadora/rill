---
type: llm
---

# Answer Criteria

PASS only if the response reads the provided repository files and correctly
states all of the following with their source:

- `just release-sequence <main-tip>` invokes the candidate-listing script.
- `just release-package` accepts a full source commit, destination directory,
  as its two positional inputs, with the release version derived from the candidate.
- The release workflow wakes on CI completion for `main`; its stage job proceeds
  only for a successful trusted event, and the publish job depends on a
  successful build.

Require direct file citations for each fact. Do not require claims about
implementation details absent from the fixture.
