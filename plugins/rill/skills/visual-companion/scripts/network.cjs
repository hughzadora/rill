const net = require("node:net");

function isRoutableIPv4(address) {
  if (!net.isIPv4(address)) return false;
  const [first, second] = address.split(".").map(Number);
  return first !== 0 && first !== 127 && first < 224 && !(first === 169 && second === 254);
}

function isPrivateIPv4(address) {
  const [first, second] = address.split(".").map(Number);
  return (
    first === 10 ||
    (first === 192 && second === 168) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 100 && second >= 64 && second <= 127)
  );
}

function lanAddress(interfaces) {
  const addresses = Object.entries(interfaces).flatMap(([name, entries]) =>
    (entries || [])
      .filter(
        (entry) =>
          entry.family === "IPv4" &&
          !entry.internal &&
          isRoutableIPv4(entry.address) &&
          isPrivateIPv4(entry.address) &&
          !/^(docker|br-|virbr|veth|cni|podman|container|zt)/.test(name.toLowerCase()),
      )
      .map((entry) => ({ name: name.toLowerCase(), address: entry.address })),
  );
  const tailscale = addresses.find(({ name }) => name.includes("tailscale"));
  if (tailscale) return tailscale.address;
  const lan = addresses.find(
    ({ name }) => !/^(docker|br-|virbr|veth|cni|podman|container|zt)/.test(name),
  );
  if (!lan) throw new Error("No Tailscale or private LAN IPv4 address is available");
  return lan.address;
}

function urlHost(override, interfaces) {
  if (!override) return lanAddress(interfaces);
  if (!isRoutableIPv4(override) || !isPrivateIPv4(override)) {
    throw new Error("--url-host must be a private, routable IPv4 address");
  }
  return override;
}

module.exports = { isPrivateIPv4, isRoutableIPv4, lanAddress, urlHost };
