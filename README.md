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

<!-- clear-use-guide -->
## Clear use guide

### Install

Use Node.js 22 or newer, clone this repository, and install its dependencies:

```bash
git clone https://github.com/nandurpm/lan-map.git
cd lan-map
pnpm install
```

### Open it locally

Start the local web/report server:

```bash
pnpm start
```

Then open the URL printed by the terminal. The production report hosts use http://localhost:4080 unless a different PORT value is set. To choose another port, use PORT=5050 pnpm start on Linux/macOS or set PORT=5050 && pnpm start in Windows Command Prompt.


### Use the hosted version

**Live URL:** [https://lan-map.onrender.com](https://lan-map.onrender.com)

The hosted version is a browser-friendly report or application view. It runs on Render’s free tier, so the first request after inactivity can take longer while the instance starts.

### Windows and Linux

The same Node.js commands work in Windows PowerShell, Windows Command Prompt, and a Linux terminal. Use the platform-specific port command above only when you need a non-default local port.

### Important scope

This project follows its existing local-first and read-only boundaries. Demo/report content is generated or supplied through the documented local workflow; a hosted page does not provide hidden access to your device, private files, hardware, accounts, or network.

## Project structure

| Path | Responsibility |
|---|---|
| [`fixtures/`](fixtures/README.md) | Contains deterministic synthetic input used by LAN Map's demonstrations and tests. |
| [`scripts/`](scripts/README.md) | Contains maintained helper entry points used to start or prepare LAN Map consistently across local environments. |
| [`src/`](src/README.md) | Contains the production implementation of LAN Map: command handling, domain rules, storage, reports, and local serving as applicable. |
| [`tests/`](tests/README.md) | Contains automated regression tests for LAN Map's public behavior and important safety constraints. |

Important root files include `package.json` for supported commands, `run-local.sh` and `run-local.cmd` where present for platform launchers, and this README as the primary developer entry point.

## Documentation map

- [`fixtures/README.md`](fixtures/README.md) — Contains deterministic synthetic input used by LAN Map's demonstrations and tests.
- [`scripts/README.md`](scripts/README.md) — Contains maintained helper entry points used to start or prepare LAN Map consistently across local environments.
- [`src/README.md`](src/README.md) — Contains the production implementation of LAN Map: command handling, domain rules, storage, reports, and local serving as applicable.
- [`tests/README.md`](tests/README.md) — Contains automated regression tests for LAN Map's public behavior and important safety constraints.

