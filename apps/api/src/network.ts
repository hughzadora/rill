import type { NetworkInterfaceInfo } from "node:os";

const VIRTUAL_INTERFACE = /^(docker|br-|virbr|veth|cni|podman|container|zt)/;

function isPrivateIPv4(address: string): boolean {
  const [first, second] = address.split(".").map(Number);
  return (
    first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168) ||
    (first === 100 && second >= 64 && second <= 127)
  );
}

export function lanAddress(interfaces: NodeJS.Dict<NetworkInterfaceInfo[] | null>): string {
  const entries = Object.entries(interfaces).flatMap(([name, addresses]) =>
    (addresses ?? [])
      .filter(
        (entry) =>
          entry.family === "IPv4" &&
          !entry.internal &&
          isPrivateIPv4(entry.address) &&
          !VIRTUAL_INTERFACE.test(name.toLowerCase()),
      )
      .map((entry) => ({ name: name.toLowerCase(), address: entry.address })),
  );
  const tailscale = entries.find(({ name }) => name.includes("tailscale"));
  if (tailscale) return tailscale.address;
  const lan = entries.find(({ name }) => !VIRTUAL_INTERFACE.test(name));
  if (lan) return lan.address;
  throw new Error("No Tailscale or private LAN IPv4 interface is available");
}
