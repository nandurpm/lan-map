# LAN Map

**LAN Map** is a defensive local-network viewer for devices observed in an explicitly selected private IPv4 subnet. It reads the computer’s existing cached neighbor table only; it does not send discovery probes, perform port scans, test credentials, use stealth techniques, or interact with other devices.

> **Authorization required:** Run this tool only on a local/private network that you own or are authorized to administer. The collector rejects public CIDRs and only accepts a selected RFC1918 IPv4 subnet.

| Capability | Safety boundary |
|---|---|
| Cached local discovery | Reads ARP/neighbor cache entries rather than active scanning. |
| Device history | Stores first/last seen records in a local SQLite database. |
| Topology report | Generates a self-contained interactive local HTML report with clickable device detail, filtering, manufacturer grouping, and color legend. |
| Metadata | Shows fields only when the cache or demo record exposes them; no latency/reachability probe is performed. |

## Local Linux and Windows use

Install **Node.js 22+** and pnpm. This is a portable local app, not a hosted service or native installer, and has no Manus domain.

| Task | Linux / macOS shell | Windows PowerShell or Command Prompt |
|---|---|---|
| Explore simulated data | `./run-local.sh collect --demo --subnet 192.168.1.0/24 --db data/demo.sqlite --out reports/demo` | `run-local.cmd collect --demo --subnet 192.168.1.0/24 --db data\demo.sqlite --out reports\demo` |
| Read cached neighbors on an authorized subnet | `./run-local.sh collect --subnet 192.168.1.0/24 --db data/lan.sqlite --out reports/lan` | `run-local.cmd collect --subnet 192.168.1.0/24 --db data\lan.sqlite --out reports\lan` |
| Serve a finished report locally | `./run-local.sh serve reports/lan --port=4045` | `run-local.cmd serve reports\lan --port=4045` |

The report server binds only to `127.0.0.1`; open the printed localhost URL on the same laptop. It serves a completed report only and does not provide a remote discovery API.

## Manufacturer colors and live report refresh

Manufacturer labels are resolved **offline** from a small built-in MAC-prefix list. No MAC address is sent to an external lookup service. Unknown prefixes remain **Unknown manufacturer**; locally administered or randomized MAC addresses are labeled accordingly rather than attributed to a company.

The report’s **Refresh this local report while open** control is optional and operates only while that browser tab remains open. Choose 15 seconds, 30 seconds, 1 minute, or 5 minutes. It reloads the completed `lan-map-report.json` file from the same localhost report directory, so it can display an updated report after you intentionally run another authorized `collect` command. It **does not** collect neighbors, scan the network, or start a background process.

## Validation

```bash
pnpm install
pnpm test
pnpm check
pnpm demo
```

Tests cover private-subnet restriction, subnet membership, normalization, cached-neighbor parsing, graph generation, and safe invalid-input handling. Demo data is explicitly simulated.

## License

MIT. See [LICENSE](LICENSE).

## Live Render Demo

A responsive, synthetic/demo report is available at [https://lan-map.onrender.com](https://lan-map.onrender.com). The hosted view is read-only and preserves the repository's documented local-first boundaries.

<!-- render-live-url:https://lan-map.onrender.com -->
