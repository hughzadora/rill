import { describe, expect, test } from "bun:test";
import network from "../plugins/rill/skills/visual-companion/scripts/network.cjs";
const { isPrivateIPv4, isRoutableIPv4, lanAddress, urlHost } = network;

describe("Visual Companion network address selection", () => {
  test("prefers a Tailscale IPv4 over private LAN addresses", () => {
    expect(
      lanAddress({
        eth0: [{ address: "192.168.1.20", family: "IPv4", internal: false }],
        tailscale0: [{ address: "100.90.0.8", family: "IPv4", internal: false }],
      }),
    ).toBe("100.90.0.8");
  });

  test("falls back to a private LAN IPv4 and ignores public or virtual interfaces", () => {
    expect(
      lanAddress({
        eth0: [{ address: "192.168.1.20", family: "IPv4", internal: false }],
      }),
    ).toBe("192.168.1.20");
    expect(() =>
      lanAddress({
        docker0: [{ address: "172.17.0.1", family: "IPv4", internal: false }],
        eth0: [{ address: "8.8.8.8", family: "IPv4", internal: false }],
      }),
    ).toThrow("No Tailscale or private LAN IPv4");
  });

  test("rejects absent, loopback, wildcard, link-local, multicast, and invalid addresses", () => {
    expect(() =>
      lanAddress({ lo: [{ address: "127.0.0.1", family: "IPv4", internal: true }] }),
    ).toThrow("No Tailscale or private LAN IPv4 address");
    for (const address of [
      "127.0.0.1",
      "0.0.0.0",
      "169.254.2.1",
      "224.0.0.1",
      "::1",
      "host.local",
    ]) {
      expect(isRoutableIPv4(address)).toBe(false);
      expect(() => urlHost(address, {})).toThrow(
        "--url-host must be a private, routable IPv4 address",
      );
    }
    expect(() => urlHost("8.8.8.8", {})).toThrow(
      "--url-host must be a private, routable IPv4 address",
    );
  });

  test("classifies private IPv4 ranges including Tailscale CGNAT", () => {
    for (const address of [
      "10.1.2.3",
      "172.16.0.1",
      "172.31.255.255",
      "192.168.1.1",
      "100.64.0.1",
      "100.127.255.254",
    ]) {
      expect(isPrivateIPv4(address)).toBe(true);
    }
    for (const address of ["8.8.8.8", "198.51.100.20", "203.0.113.10"]) {
      expect(isPrivateIPv4(address)).toBe(false);
    }
  });

  test("accepts explicit routable IPv4 overrides and selects defaults deterministically", () => {
    expect(urlHost("100.90.0.8", {})).toBe("100.90.0.8");
    expect(() => urlHost("8.8.8.8", {})).toThrow("private, routable IPv4");
    expect(
      urlHost(undefined, { eth0: [{ address: "10.0.0.2", family: "IPv4", internal: false }] }),
    ).toBe("10.0.0.2");
  });
});
