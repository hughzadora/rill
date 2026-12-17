import { describe, expect, test } from "bun:test";
import { acceptsBootstrapVersion } from "../toolchain/check-bootstrap";

test("accepts native output at the minimum", () => {
  expect(acceptsBootstrapVersion("just", "just 1.40.0", "1.40.0")).toBe(true);
  expect(acceptsBootstrapVersion("uv", "uv 0.13.13 (x86_64-unknown-linux-gnu)", "0.13.13")).toBe(
    true,
  );
});

for (const name of ["just", "uv"] as const) {
  describe(name, () => {
    test.each([
      ["0.0.0", "0.0.0", true],
      ["1.2.4", "1.2.3", true],
      ["1.2.2", "1.2.3", false],
      ["1.9.99", "1.10.0", false],
      ["1.10.0", "1.9.99", true],
      ["2.0.0", "1.99.99", true],
      ["1.99.99", "2.0.0", false],
      ["1.0.9007199254740992", "1.0.9007199254740993", false],
    ] as const)("%s against %s", (version, minimum, expected) => {
      expect(acceptsBootstrapVersion(name, `${name} ${version}`, minimum)).toBe(expected);
    });

    test.each([
      "",
      "1.2",
      "1.2.3.4",
      "01.2.3",
      "1.02.3",
      "1.2.03",
      "1.2.3-rc.1",
      "1.2.3+build",
      "1.x.3",
    ])("rejects invalid version or minimum %j", (invalid) => {
      expect(acceptsBootstrapVersion(name, `${name} ${invalid}`, "0.0.0")).toBe(false);
      expect(acceptsBootstrapVersion(name, `${name} 9.0.0`, invalid)).toBe(false);
    });

    test.each([
      "",
      name,
      `${name === "just" ? "uv" : "just"} 1.2.3`,
      `${name}\n1.2.3`,
      `\n${name} 1.2.3`,
      `${name} 1.2.3-rc\n${name} 1.2.3`,
    ])("rejects invalid first line %j", (output) => {
      expect(acceptsBootstrapVersion(name, output, "1.2.3")).toBe(false);
    });

    test("allows whitespace and a separate suffix only in tool output", () => {
      const output = `${name}\t 1.2.3 (platform)\r\nmore information`;
      expect(acceptsBootstrapVersion(name, output, "1.2.3")).toBe(true);
      expect(acceptsBootstrapVersion(name, output, "1.2.3 (platform)")).toBe(false);
    });
  });
}
