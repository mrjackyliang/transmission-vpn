# PROJECT_RULES.md

## Project Identity

### Name and Description

- **Project name:** Transmission VPN (`transmission-vpn`)
- **Description:** Transmission with multi-VPN routing over OpenVPN and WireGuard, run from a
  modern web console.
- **Primary languages:** Go for the appliance control plane and TypeScript for the first-party
  interface, with shell for container initialization and firewall scripts.
- **Frameworks / runtimes:** Docker, s6-overlay, Transmission, OpenVPN, WireGuard, the Go
  standard HTTP stack, and a React interface compiled by Vite and served by the Go process.

### Repository URL

- **URL:** https://github.com/mrjackyliang/transmission-vpn

## Repository Structure

### Repository Layout

```text
transmission-vpn/
├── .changelog/            — Pending changelog entries for `nova utility changelog`
├── .github/               — Nova-generated workflows, issue templates, and the upstream-version workflow
├── apps/
│   ├── transmission/      — Appliance application: Go control plane and React interface
│   └── docs/              — Docusaurus documentation site
├── packages/
│   └── docker/            — Container image manifest, build stages, project rootfs, and container tests
├── assets/                — Repository images used by generated documentation
├── conventions/           — Nova-generated agent and coding conventions
├── scripts/               — Root maintenance and Nova-linking scripts
├── tests/                 — Root project-contract tests
├── Dockerfile             — Nova-generated container build
├── compose.yml            — Nova-generated Compose deployment
├── nova.config.json       — Nova project, workspace, workflow, and environment configuration
└── package.json           — Root workspace manifest
```

### Source Structure

`apps/transmission` holds the application source. The root multi-stage build copies only this
workspace and its build inputs into the image; the documentation workspace is never copied in.

- `control-api/cmd/` — One folder per appliance binary: the control API, VPN controller,
  Transmission runner, directory controller, and web proxy.
- `control-api/internal/api/` — HTTP routes, authentication, the compatible RPC facade, torrent
  ownership and moves, backup export and import, VPN connection routes, and live events.
- `control-api/internal/storage/` — SQLite store and its embedded, ordered migrations in
  `migrations/`.
- `control-api/internal/settings/` — The setting registry and the managed configuration document.
- `control-api/internal/provider/` — VPN provider adapters, catalogs, and OpenVPN and WireGuard
  validation.
- `control-api/internal/controller/` — VPN controller state, tunnel drivers, and its command
  protocol.
- `control-api/internal/notifications/` — Alert events and notification destination services.
- `control-api/internal/webproxy/`, `blocklist/`, `directorybrowser/`, `security/`,
  `capacity/`, `appstate/`, and the remaining `internal/` folders — Narrow helpers owned by the
  component of the same name.
- `src/web/` — React interface modules, with shared styles in `styles/`.
- `src/types/` — TypeScript declarations mirrored for web modules and tests.
- `tests/` — Interface unit tests.

`packages/docker` owns the container contract:

- `manifest.json` — Dockerfile stages, runtime copies, packages, s6 services, health path, and
  Compose settings.
- `stages/` — Dockerfile stage fragments pasted verbatim into the generated `Dockerfile`.
- `project/` — Hand-edited files copied into the image: initialization and firewall scripts
  under `usr/local/libexec/transmission-vpn/` and project s6 dependencies.
- `rootfs/` — Nova-generated s6-rc service definitions, the user bundle, and Nova Docker helpers,
  listed in `generated-files.json`.
- `tests/` — Shell foundation and Docker integration tests.

### Key Files

| File                                                                            | Purpose                                                                  | When to modify                                                   |
|---------------------------------------------------------------------------------|--------------------------------------------------------------------------|------------------------------------------------------------------|
| `nova.config.json`                                                              | Workspaces, workflows, environment prefixes, and versioning settings     | Workspace, workflow, or release-model changes                    |
| `packages/docker/manifest.json`                                                 | Source for the generated `Dockerfile`, `compose.yml`, and `rootfs/`      | Image contents, services, ports, volumes, or capabilities change |
| `packages/docker/stages/transmission-release.Dockerfile`                        | Sets the Transmission series the image builds                            | A tested Transmission series upgrade                             |
| `packages/docker/transmission-release.jq`                                       | Picks the newest release of the series and refuses series older than 4.1 | Release selection or minimum-series changes                      |
| `packages/docker/project/usr/local/libexec/transmission-vpn/firewall-common.sh` | Shared fail-closed firewall projection used by the firewall scripts      | Firewall backend or protected-interface rules change             |
| `apps/transmission/control-api/internal/settings/registry.go`                   | Every application setting, its validation, and its apply impact          | A setting is added, removed, or revalidated                      |
| `apps/transmission/control-api/internal/appstate/paths.go`                      | Persistent state paths under `/config`                                   | The persistent layout changes                                    |
| `tests/project.test.ts`                                                         | Root project-contract tests, including the Transmission series floor     | Repository contract changes                                      |

## Build and Tooling

### Prerequisites

| Tool                                    | Version source                                           | Purpose                                                         |
|-----------------------------------------|----------------------------------------------------------|-----------------------------------------------------------------|
| Node.js and npm                         | Root `package.json` `engines` and `packageManager`       | Nova, the interface build, and tests                            |
| Docker with Compose                     | Generated `compose.yml`                                  | Image builds, the development container, and integration checks |
| Go                                      | `apps/transmission/control-api/go.mod`                   | Control-plane binaries (built inside the image)                 |
| Base image, s6-overlay, Debian packages | `packages/docker/manifest.json` and `stages/`            | Runtime image contents                                          |
| Transmission                            | `packages/docker/stages/transmission-release.Dockerfile` | Torrent daemon built from source                                |

### Commands

Run repository-wide commands from the root.

| Command                                                              | What it does                                                                                                     |
|----------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|
| `npm run dev`                                                        | Runs every workspace's `dev` script: the development container, the Vite interface server, and the docs site     |
| `npm run prod`                                                       | Starts the production container in the background and serves the built docs site                                 |
| `npm run check`                                                      | Runs every workspace's `check` script, including the Docker integration checks in `transmission-vpn-tool-docker` |
| `npm run build`                                                      | Builds the interface, the docs site, and the Compose image                                                       |
| `npm run deploy:container`                                           | Builds and starts the Compose service in the background                                                          |
| `npm run clean`                                                      | Removes build output and stops the development container                                                         |
| `npm run changelog`                                                  | Runs `nova utility changelog`                                                                                    |
| `npm run recipes`                                                    | Runs the enabled Nova recipes                                                                                    |
| `npm run mock --workspace transmission-vpn-app-transmission`         | Runs the interface against the mock API                                                                          |
| `npm run check:openvpn --workspace transmission-vpn-tool-docker`     | Focused OpenVPN integration check                                                                                |
| `npm run check:wireguard --workspace transmission-vpn-tool-docker`   | Focused WireGuard integration check                                                                              |
| `npm run check:multi-vpn --workspace transmission-vpn-tool-docker`   | Focused two-connection integration check                                                                         |
| `npm run check:integration --workspace transmission-vpn-tool-docker` | Focused fail-closed integration check                                                                            |
| `npm run check:foundation --workspace transmission-vpn-tool-docker`  | Focused container foundation check                                                                               |

### Environment Variables

| Variable                                                   | Required | Sensitive | Purpose                                                              |
|------------------------------------------------------------|----------|-----------|----------------------------------------------------------------------|
| `PUID`                                                     | No       | No        | Service user ID; defaults to `1000` in `compose.yml`                 |
| `PGID`                                                     | No       | No        | Service group ID; defaults to `1000` in `compose.yml`                |
| `TZ`                                                       | No       | No        | Container timezone; defaults to `UTC` in `compose.yml`               |
| `NOVA_STATE_DIRECTORY`, `TRANSMISSION_VPN_STATE_DIRECTORY` | No       | No        | State root, written by Nova's container init; defaults to `/config`  |
| `NOVA_DATABASE_DIRECTORY`                                  | No       | No        | SQLite directory, written by Nova's container init                   |
| `NOVA_INSTALLATION_KEY_FILE`                               | No       | No        | Installation key path, written by Nova's container init              |
| `*_CATALOG_TEST_PATH`, `TVPN_RUNNER_FAKE_*`                | No       | No        | Test-only fixtures for provider catalogs and the Transmission runner |

Routine application and VPN settings have no environment-variable aliases. Credentials are never
passed through the environment.

## Workspace Rules

### Workspace Inventory

| Workspace           | Name                                | Role    | Policy    | Responsibility                                                     |
|---------------------|-------------------------------------|---------|-----------|--------------------------------------------------------------------|
| `./`                | `transmission-vpn-project`          | project | freezable | Root orchestration, project-contract tests, and Nova configuration |
| `apps/transmission` | `transmission-vpn-app-transmission` | app     | trackable | Control plane and first-party interface                            |
| `apps/docs`         | `transmission-vpn-docs`             | docs    | freezable | User documentation site                                            |
| `packages/docker`   | `transmission-vpn-tool-docker`      | tool    | freezable | Container manifest, stages, project rootfs, and container tests    |

### Versioning and Release Model

`nova.config.json` sets `versionStrategy` to `semver` and enables `lockStepVersioning`. The
`transmission-vpn-app-transmission` workspace is the tracked release; the other workspaces are
freezable. Changelog workspace order is set under `settings.changelog.workspaceOrder`.

### Manifest and Configuration Rules

- `Dockerfile`, `compose.yml`, and `packages/docker/rootfs/` are generated by
  `nova recipe docker sync-image`. Change image stages in `packages/docker/stages/`, Compose
  settings in the `compose` section of `packages/docker/manifest.json`, and hand-owned image
  files in `packages/docker/project/`.
- `.gitignore` and `.dockerignore` are generated from the `ignoreFiles` entries in
  `nova.config.json`.
- The setting registry is the only place a setting key, its validation, and its apply impact are
  defined. The API and the managed configuration document both validate through it.

### Naming Conventions

<!-- Record repository-specific naming rules that are not already owned by conventions/*.md. Write a user-approved departure as "Exception to conventions/<file>.md:" followed by the rule and the reason. -->

### Do / Don't

**Do:**
- Keep routine Transmission, VPN, endpoint, and health configuration in the UI, so deployments
  stay small.
- Show each setting's source, lock state, validation status, and restart impact.
- Validate configuration changes transactionally and keep a last-known-good state.
- Treat responsive behavior and accessibility as implementation requirements.

**Don't:**
- Recreate a one-to-one environment variable for a UI setting.
- Accept unrestricted OpenVPN directives, WireGuard command hooks such as `PostUp`, or executable
  provider hooks.
- Expose the native Transmission RPC listener outside the container.
- Let the web proxy use a route outside a login's verified connection, reach container-internal
  or private-network services, or accept a client without its username and password.
- Put provider-specific behavior in the networking core.
- Finalize a deferred technical choice listed in `VISION.md` Open Questions during incidental
  maintenance work.
- Present a deferred provider, client, registry, or interface decision as released behavior
  until it is implemented and verified.

## Architecture and Data

### Architecture

One container delivers Transmission, OpenVPN and WireGuard tunnels, leak protection, and the
control plane. s6-overlay is PID 1 and supervises initialization, long-running services,
shutdown, and logs. Each Transmission stays fail-closed before its tunnel starts, while its
connection reconnects, and while the container stops.

#### Accepted Decisions

| Area                  | Decision                                                                                                                                                    |
|-----------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Packaging             | One purpose-built container owns Transmission, VPN, API, and web UI.                                                                                        |
| Container OS          | The release- and digest-pinned Debian base image declared in `packages/docker/stages/debian-base.Dockerfile`.                                               |
| Transmission delivery | Build the newest release of the configured series (4.1 or newer) from its checksummed source archive.                                                       |
| Process supervision   | s6-overlay and native s6-rc service definitions manage the process tree.                                                                                    |
| VPN protocols         | OpenVPN and WireGuard share one driver contract and safety path; each connection owns a slot-specific interface.                                            |
| VPN connections       | One or more connections may run at once; each owns a slot, tunnel, Transmission daemon, peer port, and status.                                              |
| Default connection    | One connection handles torrents in the Default profile, unmatched or unresolved remote adds, and DNS for every Transmission; nullable selections follow it. |
| Per-slot routing      | Slot `n` uses `198.18.<n>.1`, its own policy table and unreachable fallback, and SNAT at its tunnel boundary.                                               |
| Providers             | Built-in catalogs and custom uploads use one adapter contract.                                                                                              |
| Management surface    | A first-party control API and web UI manage the complete appliance.                                                                                         |
| Application state     | SQLite stores versioned application settings and bounded history.                                                                                           |
| Control API runtime   | Go (version from its module) and the standard HTTP stack, shipped as static appliance binaries.                                                             |
| SQLite implementation | Pure-Go `modernc.org/sqlite` with embedded, ordered SQL migrations.                                                                                         |
| Managed configuration | One declarative document may seed or lock individual settings.                                                                                              |
| Access model          | The administrator uses sessions and scoped API tokens, remote apps use RPC logins, and proxy clients use proxy logins.                                      |
| Transmission RPC      | Every connection's native RPC stays on a container-loopback port and is reached through the control plane.                                                  |
| Compatible RPC        | An optional authenticated facade combines all daemons and exposes only fixed method and session-setting allowlists.                                         |
| Firewall backend      | An iptables compatibility layer that prefers legacy tables on older NAS kernels, then nft.                                                                  |
| Web proxy             | Opt-in HTTP and SOCKS5 proxy on `22605`; each login selects a connection or follows the default and remains fail-closed.                                    |
| UI implementation     | React and TypeScript (versions from the workspace manifest) compiled by Vite.                                                                               |
| Published ports       | UI, `/api/v1`, and events use `22602`; compatible RPC uses `9091`; the web proxy uses `22605`.                                                              |

#### System Context

```mermaid
flowchart LR
  browser["Browser"]
  client["Transmission-compatible client"]
  proxyClient["Private-network proxy client"]

  subgraph container["Transmission VPN container"]
    s6["s6-overlay PID 1"]
    init["Configuration initialization"]
    api["Go control API and static UI host"]
    state[("Versioned SQLite application state")]
    secrets[("Encrypted secrets")]
    rpc["Merged Transmission RPC facade"]
    runner["Transmission runner"]
    transmission["Per-connection Transmission daemons"]
    webProxy["HTTP and SOCKS5 web proxy"]
    directories["Directory controller"]
    data[("/data storage")]
    controller["Multi-connection VPN controller"]
    firewall["Fail-closed firewall"]
    tunnel["Per-connection VPN tunnels"]
    dns["Default-connection DNS"]

    s6 -. supervises .-> api
    s6 -. supervises .-> directories
    s6 -. supervises .-> runner
    s6 -. supervises .-> webProxy
    s6 -. supervises .-> controller
    s6 --> init
    init --> firewall
    api --> state
    api --> rpc
    rpc -->|"per-slot loopback RPC"| transmission
    api -->|"restricted Unix socket"| directories
    api -->|"restricted Unix socket"| controller
    directories --> data
    runner --> transmission
    transmission --> data
    controller --> secrets
    controller --> tunnel
    controller --> dns
    transmission -.-> dns
    transmission --> firewall
    webProxy --> firewall
    firewall --> tunnel
  end

  browser -->|"UI, /api/v1, and SSE on :22602"| api
  client -->|"optional /transmission/rpc on :9091"| api
  proxyClient -->|"optional HTTP or SOCKS5 on :22605"| webProxy
  tunnel --> internet["Internet"]
```

The control plane stays reachable on its published port when every VPN connection is down. Each
data-plane slot stays blocked until its connection is verified. Native Transmission listeners
never bind to a published port.

#### s6-overlay

s6-overlay owns PID 1 behavior, signal handling, child reaping, service dependencies, restart
policy, and reverse-order shutdown. Services use native s6-rc definitions, never the legacy
`/etc/services.d` path. The user bundle is generated in
`packages/docker/rootfs/etc/s6-overlay/user-bundles.d/user/contents.d`.

s6-overlay starts through `/init` as root so initialization can establish the firewall,
tunnel, users, and runtime directories. This is an intentional container-specific
exception; service processes receive only the identity and privileges they need.

s6 does not decide whether the VPN is safe; it supervises the processes that calculate and
enforce that state.

#### s6 Service Graph

```text
base
`-- nova-container-init (oneshot)
    `-- config-init (oneshot)
        |-- directory-controller (longrun)
        |   `-- control-api (longrun)
        `-- firewall-init (oneshot)
            |-- vpn-controller (longrun)
            |-- transmission (longrun)
            `-- web-proxy (longrun)
```

First-run setup stays available when VPN configuration is missing or invalid. Protected services
cannot start until the firewall boundary exists. Tunnel readiness is runtime state, not an s6
dependency.

#### Configuration Initialization

The initialization one-shot validates persistent storage, applies schema migrations, creates
runtime directories, and checks that `/data` is writable by the configured PUID and PGID.
Deployments may override PUID, PGID, and timezone without changing application state.
Initialization never recursively changes ownership across the download volume.

#### Firewall Boundary

The firewall one-shot installs the deny-first policy before any tunnel or Transmission daemon
starts. It creates owner chains for the Transmission and web proxy accounts, then projects
per-connection accept rules that require the slot's fixed source address and verified interface.
A source-address backstop ahead of the owner chains drops `198.18.0.0/18` traffic that does not
match its protected interface. Provider addresses use per-interface SNAT, so duplicate provider
addresses stay isolated.

The selected backend and protected interface projections are recorded as runtime state so health
checks and teardown use the same ruleset. The firewall stays active until every Transmission
daemon, the web proxy, and the VPN controller have stopped. A firewall setup failure prevents
protected services from starting.

#### VPN Controller

The VPN controller is the only long-running component allowed to perform privileged network
operations. It owns independent state and operation gates per connection, resolves provider
profiles, selects endpoints, starts and stops slot-specific tunnels, verifies them, rotates failed
endpoints, and publishes one normalized status per connection.

The control API sends versioned, validated `status`, `connect`, `restore`, `disconnect`, and
`set-default` commands through a permission-restricted Unix socket. Each connection command
carries its identifier and slot; connect and restore also carry the default flag and normalized
connection. The protocol cannot execute arbitrary commands or accept raw firewall arguments.

#### Transmission Runner and Daemons

Each connection runs one Transmission daemon, which is the source of truth for that connection's
torrents, session statistics, peer state, and RPC-supported settings. All daemons run as the
configured unprivileged PUID and PGID.

The unprivileged runner reads the daemon list published by the control API. Slot `n` uses
`/config/transmission/<connection-id>/`, native RPC on `127.0.0.1:9092+n`, and source address
`198.18.<n>.1`. The runner writes one state document per connection, publishes the default
daemon's readiness only after an RPC handshake, and publishes a healthy `no-connections` marker
when the list is empty.

Confirmed restarts republish every native configuration and restart the daemons without
reconnecting tunnels. A daemon may keep running while its VPN reconnects so local management stays
available, but its external traffic fails locally until protection returns. Pending restart keys
are kept only while at least one daemon is running; with none running, saved settings apply at the
next start without a restart notice.

#### Blocklists

The runner owns the multi-source blocklist merger.

- It downloads only while the default connection is `protected`, resolves names through that
  connection's DNS, and binds every HTTPS socket to the default slot's address.
- Sources and up to five redirects must be credential-free HTTPS.
- Per source: 30 seconds to connect, five minutes overall, 64 MiB downloaded, 512 MiB unpacked,
  128 MiB normalized, and 2,000,000 accepted ranges. Zip sources are limited to 1,000 entries and
  an 8 MiB central directory.
- Across all sources the normalized set is limited to 256 MiB and 3,000,000 ranges.
- Plain, gzip, and zip lists may contain Transmission P2P, DAT, or CIDR ranges for IPv4 or IPv6.
- A source failure keeps its last-good copy. An interrupted update returns to `waiting-for-vpn`
  without recording an attempt; a failed installation backs off for 15 minutes or the configured
  interval, whichever is sooner.
- Daemon starts install cached copies without downloading; only the scheduled loop updates.

For every prepared daemon, the runner opens `blocklists/` without following links, atomically
writes one `tvpn-<source-hash>.txt` per usable source relative to that folder descriptor, and
removes only stale regular files. It never creates a daemon's config directory. Before any SIGHUP
it merges the daemon's live `session-get` state over the current `settings.json`, reapplies
runner-owned bind, peer-port, RPC, and blocklist keys, and writes the result. A child becomes
signalable only after its RPC socket answers; a replacement completed while it starts is reloaded
once after readiness. The API publishes desired state in `transmission-config/blocklists.json`;
the runner publishes scheduling, per-source results, retained-copy timestamps, and the in-use
range total in `transmission-state/blocklists.json`.

#### Web Proxy

The web proxy is disabled by default and runs as its own unprivileged `webproxy` user. HTTP and
SOCKS5 share published port `22605`, and every client must supply a proxy login. Clients must
originate on private networks, and destinations must be public IPv4 addresses. Each login names a
connection or follows the default. The proxy resolves names with that connection's DNS servers,
binds destination sockets to its slot address, and refuses the request unless that connection is
`protected`.

#### Directory Controller

The directory controller runs as the same unprivileged PUID and PGID as Transmission. It lists
immediate folders, creates one direct child, and deletes exactly one empty folder at a time beneath
`/data`. It cannot read file contents, rename paths, recurse, or choose another root. The control
API reaches it through a permission-restricted Unix socket. Every request is checked against the
fixed `/data` boundary, and traversal paths, files, and symbolic links are rejected. New folders
receive Transmission-compatible ownership without giving the control API access to download data
or Transmission access to control-plane secrets.

#### Control API

The control API is the container's only published control-plane service. It serves the compiled
web application; authenticates the administrator, scoped API tokens, and RPC logins; manages
settings and VPN connections; combines daemon torrents and statistics; and routes mutations to the
owning connection. It runs unprivileged and never reads secrets back to clients.

- State changes use the versioned `/api/v1` routes.
- `/api/v1/events` is an authenticated server-sent event stream of replaceable appliance, VPN,
  statistics, and torrent snapshots. One shared two-second refresh loop serves every browser.
- Settings are validated as a complete transaction before persistent state changes, and every
  accepted change reports whether it applies live or needs a controlled restart.
- Every list is encoded as an array, never `null`, in replies, events, RPC results, and
  notification payloads.
- Node.js is not present in the runtime image. Browser navigation uses an SPA fallback, while
  `/api/` and `/transmission/` paths never fall back to HTML.

#### Compatible RPC Facade

The facade is disabled by default and served at `/transmission/rpc` on port `9091`. It preserves
native Transmission request and response semantics, including the `409` session-identifier
handshake, and presents the merged daemons as one Transmission.

- It merges `torrent-get`, sums session statistics, routes torrent mutations by facade identity,
  sends unmatched adds to the default connection, and fans accepted session settings to every
  daemon.
- `session-set` canonicalizes key spelling, permits only its allowlist, refuses scripts and port
  controls, and keeps every folder inside `/data`, never `/data` itself.
- `session-close`, `torrent-set-location`, and unknown methods are refused. Unknown torrent
  identifiers are not forwarded.
- `blocklist-update` is handled by the application merger: it publishes an update request, waits
  up to 60 seconds, and returns the merged `blocklist-size` or a Transmission result error.

#### VPN Connection Routes

- `GET` and `POST /api/v1/vpn/connections` list and create connections; the list carries detected
  capacity and current usage.
- `GET` and `PUT /api/v1/vpn/connections/{id}` read and update one connection. Name and
  peer-port-only updates skip a tunnel reconnect; other updates test before commit.
- `POST /api/v1/vpn/connections/{id}/reconnect` and `/disconnect` operate on one slot.
- `DELETE /api/v1/vpn/connections/{id}` refuses the default and reports current torrent, profile,
  and proxy-login use. Its optional `moveTo` target moves those references and torrents before the
  source is disconnected and deleted.
- `PUT /api/v1/vpn/default` changes the default, republishes DNS, daemons, and proxy
  configuration, and moves the Default profile's torrents to the new default. When any would move,
  it answers `409 torrents_must_move` until the request sends `moveTorrents: true`.

Connection capacity is the smaller of memory and CPU capacity: reserve 256 MiB, allow one
connection per remaining 160 MiB, allow two connections per available CPU, and clamp the result
from 1 through 64. Memory detection reads cgroup v2, cgroup v1, then `/proc/meminfo`; CPU detection
reads the cgroup v2 quota before the Go runtime count. A complete memory-detection failure uses a
capacity of two.

#### Provider Contract

Each provider adapter supplies:

- Stable identity, display metadata, and capability flags.
- The tunnels it offers (OpenVPN, WireGuard, or both), each with its own credential fields,
  validation, and catalog source.
- Normalized endpoint metadata such as country, city, transport, and protocol.
- OpenVPN profile and WireGuard configuration validation and normalization.
- Reserved capability metadata for forwarded ports.
- Actionable error messages and health context.

The maintained adapters live in `control-api/internal/provider/`; the Custom adapter accepts a
user-supplied OpenVPN profile bundle with its certificate files, or a complete WireGuard file with
its own private key. Provider material comes from a built-in catalog or an authenticated upload;
every source passes the same adapter validation and becomes data. Adapters cannot weaken the
firewall policy or add executable hooks, and the UI renders provider forms from capabilities
instead of provider-specific branches.

- A PureVPN catalog refresh runs only on an authenticated administrator request, downloads the
  fixed official recommended OpenVPN ZIP, validates and encrypts every profile, and atomically
  replaces the previous catalog.
- The IPVanish and NordVPN catalogs keep only profiles supported by the OpenVPN version pinned
  in the image.
- WireGuard catalog entries are templates without a private key. The user's key, and the tunnel
  address when the provider assigns one per key, are merged in at connect time and never stored in
  a catalog.
- A new provider enters through the same contract once its profile lifecycle and maintenance
  source are understood.

The UI exposes safe OpenVPN controls for common needs. An expert editor accepts only validated
directives, and custom profiles are parsed and normalized before use. Directives that execute
programs or weaken the firewall and routing policy are rejected.

WireGuard files are rewritten to one canonical form: exactly one peer, `AllowedIPs` fixed to
`0.0.0.0/0`, `PersistentKeepalive` fixed to 25 seconds, and IPv4 only. `PreUp`, `PostUp`,
`PreDown`, `PostDown`, `Table`, and `FwMark` are rejected, and IPv6 addresses, DNS servers, and
routes are removed.

#### Tunnel Drivers

The controller keeps every safety step for both tunnel types: the fixed source route and
unreachable fallback, blocking the slot, verifying the tunnel, opening the firewall for the
source-interface pair, and guarding reconnects against stale attempts. Only the default connection
owns the container resolver projection.

- **OpenVPN** runs one child per active connection on `tun<slot>`; the child's exit ends that
  connection's session.
- **WireGuard** creates `wg<slot>` with the kernel module, or a slot-specific `wireguard-go`
  process when the kernel has none, and configures it with `wg` only; `wg-quick` is never used.
  Traffic uses the slot's protected table only after the server answers a handshake. The driver's
  routes keep the endpoint and private LAN ranges outside the tunnel. A dead server is detected
  from handshake age and repeated TCP checks. Kernel WireGuard marks its encrypted UDP packets,
  which the owner chains accept; unprivileged services cannot set that mark.

#### Endpoint Pools

The application stores endpoint identifiers, not a comma-separated string. Users search and filter
endpoints, choose eligible locations, order preferences, and select sticky-until-failure, ordered,
or randomized strategies. The controller records failures and the active endpoint without deleting
the user's pool. Catalog updates are validated and applied atomically.

#### Notifications

Alerts for the events defined in `control-api/internal/notifications/events.go` go to
administrator-configured destinations from the services in that folder. Sends run in the
background with a 10-second limit per send and no retries.

### Data Flow and Ownership

#### Protection State Model

| Overall state | UI available | Meaning |
|---------------|:------------:|---------|
| `setup-required` | Yes | No usable default connection is committed, or setup is incomplete. |
| `protected` | Yes | Every enabled connection is protected. |
| `partial` | Yes | At least one enabled connection is protected and at least one is not. |
| `blocked` | Yes | Connections exist, but no enabled connection is protected. |
| `error` | Yes | The firewall boundary cannot be confirmed. |

Each connection independently reports `setup-required`, `connecting`, `protected`,
`reconnecting`, `disconnected`, `blocked`, or `error`, plus its daemon's `starting`, `ready`,
`exited`, or missing state. Only a `protected` connection may carry its slot's Transmission or
proxy traffic. No user-selectable state lets Transmission use an unprotected interface;
disconnecting a connection blocks its networking rather than bypassing it, and proxy logins have
no bypass.

#### Runtime Lifecycle

- **First boot:** initialization validates persistent paths and schema versions, installs the
  fail-closed firewall, and starts the control API in `setup-required` mode. The runner publishes
  `no-connections`. The first-run UI claims the installation, creates a connection, and tests its
  tunnel before committing it.
- **Normal startup:** state and secret references are validated, the firewall is installed before
  protected processes start, the runner starts one daemon per connection bound to its slot
  address, and the controller restores each enabled connection. Each tunnel interface, source
  route, DNS behavior, and protected egress are verified before per-connection and combined states
  are published.
- **VPN failure:** a tunnel, route, DNS, or egress failure blocks that connection. Its source
  route fails locally and the firewall backstop keeps dropping wrong-interface traffic without
  waiting for API or process coordination. Other protected connections keep carrying their
  traffic. The UI reports the failed connection, endpoint, and recovery step while the controller
  retries; traffic resumes only after the complete protection check succeeds.
- **Shutdown:** the API publishes `stopping` and refuses configuration mutations, every daemon and
  the web proxy stop while the firewall stays installed, the controller stops all tunnels, and
  routes, generated files, and firewall rules are removed only after protected processes are gone.

#### Configuration Classes and Precedence

| Class                 | Examples                                                   | Owner             |
|-----------------------|------------------------------------------------------------|-------------------|
| Host deployment       | Volumes, published ports, capabilities, TUN device         | Docker or Compose |
| Runtime identity      | PUID, PGID, timezone                                       | Deployment        |
| Application settings  | Incomplete storage, queue, global peer, ports, blocklists  | Control API       |
| Torrent profiles      | Folders, VPN choices, labels, seeding, speed, peers, queue | Control API       |
| VPN connections       | Name, slot, default, peer port, provider, pool, DNS, retry | Control API       |
| Secrets               | Provider credentials, setup claim, API credentials         | VPN/control layer |
| Derived runtime state | Tunnel config, routes, firewall rules, active endpoint     | Runtime only      |

An optional versioned managed document at `/config/managed.json` marks each listed setting as a
seed or a lock. It holds settings only, never secrets, and an invalid document stops startup.

1. Host deployment constraints and runtime safety invariants cannot be overridden.
2. A locked field overrides persisted UI state and appears read-only.
3. Persisted UI state overrides defaults and any consumed seed.
4. A seed initializes an unset field once and never overwrites a later UI change.
5. Product defaults apply when nothing else supplies a value.

Every setting exposes its effective value, source, lock state, validation status, and apply
impact.

#### Storage Folders

- UI-selectable paths are limited to folders inside `/data`, never `/data` itself. Profile
  folders, the incomplete folder, adds, profile changes, and remote-app requests refuse the mount
  root; browsing and folder creation start there. Arbitrary host paths are not accepted.
- Every profile has one unique download folder. The Default profile's folder is the live
  `transmission.downloadDirectory` setting, which cannot be empty and defaults to
  `/data/downloads`; every add names its profile's folder.
- The incomplete folder holds unfinished downloads only and is identified by its setting, not its
  name. No download folder may be it or sit inside it, and it may not contain a profile's folder.
- The Default folder, the incomplete folder while enabled, and each profile's folder are created
  when missing, owned by `PUID:PGID`. A failure is logged and never blocks startup or a save.
- The folder picker lists only real folders, creates one folder at a time, and deletes one empty,
  unassigned folder at a time. Assigned folders (a profile's folder, the incomplete folder, or a
  folder where a torrent is saved) and folders inside the incomplete folder cannot be deleted.

#### Torrent Ownership, Moves, and Removal

Every torrent belongs to the Default profile or one named profile. The interface lists the
editable Default profile first and named profiles alphabetically; profiles have no saved order.

- Adds use the profile's folder and effective connection; an unmatched add uses the Default
  profile.
- A remote add with several name-pattern matches and no folder or label decision is paused in the
  Default folder and connection and records its candidates until a profile is chosen.
- An add whose info hash already lives on another connection returns that torrent. A link add
  goes in paused and starts only after that check.
- Moves happen after **Save and move** changes a profile's folder or connection, when a torrent
  changes profile, when connection removal supplies `moveTo`, when a named profile with torrents
  is deleted, and when another connection becomes the default.
- Deleting a named profile with torrents needs `moveTorrents: true` (otherwise
  `409 torrents_must_move`). Its torrents join the Default profile and folder, and torrents on
  another connection move to the default connection. Labels and per-torrent settings stay
  unchanged, and a torrent whose move fails stays where it is.

A move snapshots metainfo or magnet data, location, labels, wanted files, file priorities, renamed
paths, bandwidth group, per-torrent speed, seeding and peer limits, and running state. It adds the
target paused, restores those values, removes the source without deleting data, verifies the
target, and restarts it when the source was active. The source is untouched when the target add
fails. Uploaded totals and ratio counters restart from zero on the target daemon. Failures stop
connection removal; post-transfer verification or restart failures are returned as warnings.

#### Persistent State and Transactions

SQLite at `/config/database/state.sqlite3` owns application settings, VPN connections and slots,
source and lock metadata, schema migrations, authentication data, bounded configuration history,
saved labels, torrent profiles and their connection selections, the profile assigned to each
torrent, backup import jobs, and encrypted secrets. Transmission remains the source of truth for
each daemon's torrent and session state; the API keeps the merged identity-to-connection view
needed to route operations.

- Migrations are applied atomically in WAL mode with foreign-key enforcement and a bounded busy
  timeout.
- Every write goes through one connection with full synchronous commits. Reads outside a write use
  a small pool of read-only connections, and last-activity times for sessions, API tokens, and RPC
  logins are saved in the background, so a slow disk delays only writes.
- Configuration mutations are committed as transactions. A required restart is explained and waits
  for administrator confirmation.
- VPN connection changes stage, activate, verify, and commit. A candidate replaces only its slot,
  and the connection's last-known-good snapshot is restored when verification fails.
- UI changes persist across restarts and are never overwritten by bootstrap values.

#### Export and Import

Export writes the sections the administrator selects to a versioned JSON file after an identity
re-check. Selected secret-bearing sections contain plaintext secrets; RPC passwords and API tokens
stay as digests. Import accepts an export file or another Transmission's configuration, previews
every change, and applies it through the same validated paths as UI changes. Managed locks still
apply.

#### Persistent Layout

```text
/config/
├── database/              — SQLite application state
├── keys/                  — Installation key
├── managed.json           — Optional managed configuration document
└── transmission/
    └── <connection-id>/   — One daemon's home and daemon-owned state
/data/                     — Download and incomplete folders
/run/transmission-vpn/
├── controller.sock        — Versioned VPN controller protocol
├── openvpn/<slot>/        — Slot-specific OpenVPN runtime files
├── wireguard/<slot>/      — Slot-specific WireGuard runtime files
├── vpn.status.d/          — One normalized VPN status file per connection
├── vpn.status             — Copy of the default connection status
├── transmission-config/   — Published daemon list, settings base, and blocklist desired state
├── transmission-state/    — Per-connection runner state and merged blocklist status
├── firewall.interfaces    — Protected interface, local address, and provider address rows
└── services/              — Readiness markers, including no-connections
```

### Error Strategy

- **Liveness** (`/api/v1/health/live`) confirms the control store answers and the configuration
  and firewall boundary are ready. The generated Docker health check also requires every
  supervised service to be up.
- **Readiness** confirms the default connection is protected and its Transmission is ready; it
  stays unavailable through setup and blocked reconnects while the control plane stays live.
- **Protection** aggregates enabled connections as `protected`, `partial`, or `blocked`; the
  status view also reports every connection and daemon.

The UI shows all three and the last transition reason. Health probing covers tunnel presence,
protected routing, DNS resolution, and external egress; advanced overrides may change probe
targets and timing but never reduce the checks to a single successful host.

Each connection selects validated provider or custom resolvers. Only the default connection
projects container DNS, and every Transmission lookup uses its fixed source address and tunnel, so
lookups fail while the default connection is down. Proxy logins use their connection's DNS.

## Project Guardrails

### Security, Privacy, and Secrets

#### Network and Security Invariants

- Root-only s6 initialization (see `conventions/docker.md`) also establishes the firewall and
  tunnel before any service starts; service-specific privilege separation remains required.
- Request only the capabilities and devices required for VPN networking, such as `NET_ADMIN` and
  `/dev/net/tun`; never require Docker privileged mode.
- Network initialization requires elevated permissions, but long-running application
  processes are separated by responsibility. Transmission and the control API run
  unprivileged; among application services, only the VPN controller retains the required
  network authority.
- s6 and the VPN controller retain only the privileges required for process and network
  control.
- Slot `n` gives Transmission fixed address `198.18.<n>.1`, a source rule to table `1000+n`, and
  a permanent unreachable default. Its traffic leaves only through that slot's verified tunnel;
  while the tunnel is down, traffic fails locally.
- Owner chains accept a slot address only on its matching verified interface, and the earlier
  source-address backstop drops a protected address on any other route. Provider-facing SNAT is
  scoped to the interface and slot address.
- A tunnel may use the container interface only for its selected VPN endpoint and the minimum
  bootstrap DNS needed to reach it.
- Every Transmission DNS request uses the default connection's fixed address, resolvers, and
  tunnel, and cannot reach a host or container resolver while that connection is down.
- IPv6 is blocked. A tunnel implementation must prove the same fail-closed guarantees before IPv6
  traffic can be enabled.
- The published control port and its established responses stay reachable without giving
  Transmission general access to the container interface.
- Every native Transmission RPC listener binds to its slot's loopback port.
- Web proxy traffic binds to the login's connection address and leaves only through that verified
  interface, except replies to its own private-network clients; it never reaches loopback or
  container-internal services.
- Remote provider data is configuration data, never executable code.
- Transmission is the one exception to fully pinned image inputs: the image declares its series,
  and each build compiles that series' newest release, checked against the SHA-256 digest GitHub
  publishes for its source archive.

#### Secrets and Access

- Provider credentials enter only through the authenticated UI. They are encrypted at rest with
  the installation key and never appear in image layers, committed files, environment variables,
  read APIs, or logs. Reads list which credential fields are saved; an update keeps a field left
  empty unless its provider or tunnel changes.
- The installation key is loaded from `/config/keys/installation.key` and generated there when
  missing. A key file that belongs to another database stops startup. When the key is lost, secrets
  sealed with it are removed, recorded, and shown in the interface, and affected notification
  destinations stay paused until their secrets are entered again.
- Notification secrets (tokens, passwords, webhook URLs) are encrypted with the same key and never
  returned after saving.
- An unclaimed installation logs a one-time claim code that expires after thirty minutes, or
  accepts a mounted claim secret at `/run/secrets/transmission-vpn-claim`. Claiming creates the
  single local administrator and invalidates the setup credential.
- The administrator signs in with a password and may add passkeys and an authenticator app.
  Export and import require a fresh identity check.
- Browser access uses CSRF-protected sessions. Automation uses revocable, scoped API tokens whose
  plaintext value is shown once.
- Each remote app uses its own RPC login with a generated password shown once and stored as a
  digest. RPC logins work only on the RPC route, and API tokens never work there.
- At least one VPN connection is required before creating an RPC or web proxy login or enabling
  either service. A service may be enabled with no logins, which refuses every sign-in. Failed
  sign-ins are limited per client.
- Authentication headers, browser cookies, and CSRF headers are removed before native RPC payloads
  reach the facade and the owning loopback daemon.
- Web proxy logins are stored as password hashes.

### Platform and Domain Rules

#### Interface

- The interface is one responsive React and TypeScript application with a custom CSS design
  system, served with the control API on port `22602`. The control API is its only backend;
  components never contact native Transmission RPC.
- Primary workspaces are Torrents, VPN, Remote Apps, Settings, and Notifications, with
  **Sign-in and security** in the account menu. VPN protection and diagnostics stay in the VPN
  workspace, and setup warnings never appear in unrelated workspaces.
- Below 1020 pixels, bottom navigation shows **Torrents**, **VPN**, **Apps**, and **More**. The
  Torrents **Filters** button opens the **Status**, **Profiles**, and **Labels** sheet, and
  **More** lists **Settings** and **Notifications**.
- Update the workflow inventory below when a workflow is added, changed, or removed, and record
  workflows still to add in `VISION.md` Roadmap.

#### Interface Workflows

| Area                 | Included behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| First-run access     | One-time claim, local administrator creation, login, logout, and CSRF-protected sessions.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Sign-in and security | Password changes, passkeys, authenticator-app codes, and API tokens.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Torrent overview     | Dense sortable desktop table, responsive mobile layout, persistent organization sidebar ordered as Status, Profiles, and Labels with counts and actions, the editable Default profile first and named profiles alphabetically, connection tags, saved zero-count labels, search, removable active-filter pills at every width, queue position, rates, ratio, ETA, peer flow, progress, merged session statistics, pagination, range selection, and context actions.                                                                                                                                |
| Torrent actions      | Add magnets, URLs, or `.torrent` files with per-item profiles, profile-owned folders and connection routing, automatic name matching with a required choice for several matches, editable labels and paused state, read-only folder and VPN fields, result rows, and free-space feedback; a sandboxed `/data` profile-folder tree with folder creation and one empty, unassigned folder deletion at a time; multi-select; start; start-now; pause; verify; reannounce; queue reorder; Change profile; and remove with optional data deletion.                                                      |
| Torrent details      | Live overview with a piece map, read-only owning connection and location, magnet copy, metadata-aware root rename, per-file wanted state and priority, peers, trackers, a Profile field that reports and performs file and cross-connection moves plus optional label and limit application, editable labels, and per-torrent bandwidth, seeding, peer, and speed options.                                                                                                                                                                                                                         |
| VPN safety           | Combined protected, partial, or blocked state plus each connection's tunnel, WireGuard engine, endpoint, last handshake, transition time, Transmission readiness, and actionable errors.                                                                                                                                                                                                                                                                                                                                                                                                           |
| VPN configuration    | Capacity-aware connection list; connection details and status; default selection; per-connection name, peer port, provider, tunnel, endpoints, DNS, retry, credentials, connect, reconnect, and disconnect; metadata-only save; and removal that moves torrents, profiles, and proxy logins to a selected connection. Endpoints show the provider's P2P server note.                                                                                                                                                                                                                               |
| Settings             | One list of global incomplete-folder, queue, peer, randomized-port, and blocklist controls with source and lock visibility, apply impact, draft review, transactional save, and a pending **Restart Transmission** notice and action. The Default profile editor owns its editable name, live **Download folder** setting, read-only default connection, labels, and per-torrent defaults. Peer ports and VPN settings stay on each connection page, and the RPC facade switch stays on Remote apps.                                                                                               |
| Backup               | **Backup** at the end of Settings: section-selectable export, and an import wizard for an export file or another Transmission configuration with folder, profile, and settings steps, a review, and progress.                                                                                                                                                                                                                                                                                                                                                                                      |
| Live state           | Authenticated server-sent snapshots for combined protection, every VPN connection and daemon, merged transfer statistics, and torrents, including partial protection and automatic reconnection.                                                                                                                                                                                                                                                                                                                                                                                                   |
| Remote apps          | Opt-in Transmission-compatible facade that merges every daemon, assigns adds by matching a profile folder, then labels, then name patterns, uses the Default profile when none match, and pauses a several-pattern tie in the Default folder and connection until the user chooses a profile; it forces the chosen profile's folder and connection, refuses `torrent-set-location`, and uses separate generated-password RPC logins. Scoped API tokens and an opt-in fail-closed HTTP and SOCKS5 web proxy whose separate logins select a connection or follow the default complete the workspace. |
| Notifications        | Alerts for every event in `notifications/events.go`, sent to the destination services in that folder, with a test send per destination and secret fields sealed with the installation key. Every event is selected for a new destination.                                                                                                                                                                                                                                                                                                                                                          |
| Responsive behavior  | Desktop and tablet sidebars plus the below-1020-pixel tab bar. Every page has its own address, active filters stay as removable pills under **Search**, and the account menu stays **Appearance**, **Sign-in and security**, and **Sign out** at every width.                                                                                                                                                                                                                                                                                                                                      |
| Appearance           | Persisted System, Light, and Dark themes with a shared Transmission-red brand accent; System follows the operating-system preference as it changes.                                                                                                                                                                                                                                                                                                                                                                                                                                                |

### Compatibility

- The compatible RPC facade follows the
  [Transmission RPC specification](https://github.com/transmission/transmission/blob/main/docs/rpc-spec.md)
  for the methods it allows.
- Published images target `linux/amd64` and `linux/arm64` (built by `nova-publish-project.yml`).

#### Transmission Series

- Set only the Transmission series, such as `4.1`, in
  `packages/docker/stages/transmission-release.Dockerfile`. Each build compiles that series'
  newest stable release and checks its source archive against the SHA-256 digest GitHub
  publishes for it.
- Move to a newer series only in a tested repository upgrade, because minor and major
  Transmission releases can change behavior the appliance depends on.
  `transmission-upstream-version.yml` fails weekly when a newer series is out.
- Never set a series older than `4.1`. Trackers ban Transmission 4.0.6 for its bugs and ask for
  4.1.0 or newer, so `transmission-release.jq` and `tests/project.test.ts` refuse older series.

## Testing and Verification

### Test Strategy

- Go packages under `control-api/` test control-plane behavior, state migrations, configuration
  transactions, provider adapters, backup import, and notifications; the image's
  `control-api-test` stage runs them.
- `apps/transmission/tests/` covers interface modules, and root `tests/` covers the project
  contract.
- `packages/docker/tests/` verifies fail-closed networking, privilege separation, and service
  ordering in real containers.

Automated tests must show that neither Transmission nor the web proxy can use an unprotected route
during:

- Initial startup before the tunnel is ready.
- Provider authentication or profile failure.
- Tunnel, route, or DNS failure.
- OpenVPN process crashes, stale WireGuard handshakes, and endpoint rotation.
- Container network changes and IPv6 availability.
- Configuration changes and failed rollback.
- Normal container shutdown and forced process termination.

The OpenVPN integration check must verify slot source binding, policy routing, SNAT, fail-closed
peer loss, and recovery. The multi-VPN check must run two isolated tunnels and daemons and verify
per-slot routing and firewall projections, combined RPC, per-login proxy routes, profile-driven
torrent moves, removal with a move target, and duplicate WireGuard provider addresses.

Regression coverage is also required for setup-claim invalidation, session and token scopes,
config-source precedence, encrypted secret handling, export and import, and restart confirmation.

### Required Verification

Changes must pass every check applicable to the affected workspaces, including the Docker
integration checks for any change to networking, the firewall, tunnels, or service privileges.

## Documentation and Ownership

### Documentation Structure

- `apps/docs/` is the Docusaurus user documentation site (`docs/` for guides and reference,
  `blog/` for announcements), published to GitHub Pages.
- `VISION.md` owns product purpose, audience, positioning, and experience principles.
- `PROJECT_RULES.md` owns implementation boundaries, runtime components, state, configuration
  ownership, and security invariants.

### Ownership and Maintenance

- Nova-generated: `Dockerfile`, `compose.yml`, and `packages/docker/rootfs/` (from
  `packages/docker/manifest.json`, `stages/`, and `project/` via `nova recipe docker sync-image`);
  `README.md` files, `.env.sample`, `.gitignore`, `.dockerignore`, the `nova-*.yml` workflows,
  `LICENSE`, and `conventions/`.
- Edited directly: application source, `packages/docker/manifest.json`, `stages/`, `project/`,
  `transmission-release.jq`, container tests, `transmission-upstream-version.yml`, and the docs
  site.
- When a setting, route, workflow, or protection rule changes, update this file, the affected docs
  pages, and the interface workflow inventory.

## Publishing and Deployment

### Release Process

<!-- Describe only the release steps unique to this repository, without embedding a release number or a mutable tool version. The general release flow lives in conventions/nova.md; commit, tag, push, publish, and deployment remain user decisions. -->

### CI/CD Workflows

| Workflow file                                                         | Trigger                    | What it does                                                                                                    |
|-----------------------------------------------------------------------|----------------------------|-----------------------------------------------------------------------------------------------------------------|
| `.github/workflows/nova-publish-project.yml`                          | Release, or manual         | Builds the docs, publishes them to GitHub Pages, and publishes the amd64 and arm64 image to Docker Hub and GHCR |
| `.github/workflows/transmission-upstream-version.yml`                 | Weekly schedule, or manual | Fails when Transmission's latest release starts a newer series than the image builds                            |
| `.github/workflows/nova-check-sponsor-gated-issues-sponsor-check.yml` | Issues and issue comments  | Applies the sponsor gate to issues                                                                              |
| `.github/workflows/nova-lock-inactive-issues-lock-inactive.yml`       | Weekly schedule            | Locks inactive issues                                                                                           |

### Environments

| Environment               | URL / Identifier                                 | Purpose                |
|---------------------------|--------------------------------------------------|------------------------|
| GitHub Pages              | https://mrjackyliang.github.io/transmission-vpn/ | Documentation site     |
| Docker Hub                | `mrjackyliang/transmission-vpn`                  | Public container image |
| GitHub Container Registry | `ghcr.io/mrjackyliang/transmission-vpn`          | Public container image |

## Additional Project Rules

### Deployment Contract

The deployment surface is host-owned Docker settings (volumes at `/config` and `/data`, published
ports, `NET_ADMIN`, and `/dev/net/tun`) plus optional PUID, PGID, and timezone overrides.
Automated deployments may add the managed configuration document and the setup-claim secret file.
None of these expand into one environment variable per application setting.

The normal deployment does not select a web theme, pass provider credentials, or restate
Docker's default bridge network.

### Shared Console Foundation

The console's shell, navigation, primitives, dialogs, sign-in and security views (including
passkeys and TOTP), API tokens, notifications, formatting, toasts, theme, and shared stylesheets
are copies shared by cbnventures/outpost, mrjackyliang/pfsense-actions,
mrjackyliang/transmission-vpn, and mrjackyliang/discord-stonker-bot. Change shared behavior in
all four repositories together.
