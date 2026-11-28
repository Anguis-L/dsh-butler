import os from "node:os";

export async function network_info() {
  const ifaces = os.networkInterfaces();
  const out = [];
  for (const name of Object.keys(ifaces)) {
    const addrs = ifaces[name] || [];
    const items = addrs.filter(function (a) { return !a.internal; }).map(function (a) {
      return { address: a.address, family: a.family, mac: a.mac };
    });
    if (items.length) out.push({ name: name, addresses: items });
  }
  return { hostname: os.hostname(), interfaces: out };
}
