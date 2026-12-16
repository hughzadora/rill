interface NetworkAddress {
  address: string;
  family: string;
  internal: boolean;
}

declare function isPrivateIPv4(address: string): boolean;
declare function isRoutableIPv4(address: string): boolean;
declare function lanAddress(interfaces: Record<string, NetworkAddress[] | undefined>): string;
declare function urlHost(
  override: string | undefined,
  interfaces: Record<string, NetworkAddress[] | undefined>,
): string;

declare const network: {
  isPrivateIPv4: typeof isPrivateIPv4;
  isRoutableIPv4: typeof isRoutableIPv4;
  lanAddress: typeof lanAddress;
  urlHost: typeof urlHost;
};

export = network;
