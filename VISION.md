# VISION.md

## Purpose

### Origin

Transmission VPN began as a Synology-specific script that connected Transmission through a
host-managed VPN. That approach was tied to one NAS environment and was not a suitable foundation
for a portable product, so the project became a purpose-built Docker image.

### Problem Statement

Running Transmission safely behind a VPN usually means a host script tied to one platform, or a
combined Transmission and VPN image with a large configuration surface and an interface that feels
more operational than approachable. `transmission-web-control` provides useful day-to-day
functionality but is deprecated, so it serves only as a functional reference.

### Target Audience

- **Self-hosters** — People who want Transmission traffic isolated behind a VPN without
  assembling and supervising several containers themselves.
- **Home-server and NAS users** — People moving beyond appliance-specific scripts who still want
  a straightforward deployment and familiar torrent-management workflow.
- **Security-conscious Transmission users** — People who value fail-closed networking and
  understandable status information more than a long list of optional features.

### Value Proposition

Transmission VPN provides one focused container for several isolated Transmission and OpenVPN or
WireGuard connections, with one modern web interface. It combines safe defaults and familiar
workflows with the operational depth experienced users expect, organizing advanced capabilities
instead of removing them for visual simplicity.

## Product Direction

### Principles

- **Familiar first** — Core navigation and torrent actions should feel immediately recognizable
  to Transmission users without copying an outdated theme or making the interface unfamiliar
  just to look different.
- **Professional depth** — The interface preserves complete torrent, session, and diagnostic
  workflows, including the functional depth users expect from `transmission-web-control`, instead
  of equating modern design with fewer capabilities.
- **Calm by default** — The main interface emphasizes torrent state, transfer progress, VPN
  health, and the most frequent actions without hiding deeper controls.
- **Advanced without disorder** — Advanced controls stay available through purposeful grouping,
  contextual help, and progressive disclosure.
- **Safety should be visible** — VPN connection and leak-protection state are understandable from
  the main experience, never only from logs.
- **Functionality before novelty** — Modernization improves presentation of useful daily
  capabilities rather than adding novelty for its own sake.
- **Reliability first** — Reliable Transmission-through-VPN operation comes before optional
  integrations.
- **Short common paths** — Common setup stays short, with safe defaults and clear validation,
  and routine settings live in persistent UI configuration rather than environment variables.

### Scope

- A portable Docker image rather than a platform-specific host script.
- One or more VPN connections at once, each with its own Transmission, OpenVPN or WireGuard
  tunnel, and fail-closed traffic path.
- s6-overlay supervision for container initialization, services, and shutdown.
- A bundled, maintained web interface with a modern but familiar visual language.
- UI-managed Transmission, provider, endpoint, and health configuration.
- PureVPN, Private Internet Access, IPVanish, NordVPN, Surfshark, IVPN, Mullvad, and custom
  provider paths, over OpenVPN or WireGuard as each provider supports.
- Persistent configuration and download storage suitable for self-hosted deployments.
- Clear combined and per-connection VPN and Transmission health reporting.
- Alerts to services such as ntfy, Telegram, Discord, and email when a VPN connection drops or
  recovers and when torrents finish or fail.
- An opt-in HTTP and SOCKS5 web proxy, behind its own usernames and passwords, that lets each
  login use a selected VPN connection under the same fail-closed rules as Transmission.
- Torrent profiles: every torrent belongs to one profile that owns its VPN connection and
  download folder and supplies labels, paused state, seeding, speed, priority, peer, and queue
  options; named profiles match torrent names, while the Default profile catches everything
  unmatched.
- Export and import of selected configuration, including bringing over an existing Transmission
  setup.
- Account security with passkeys and an authenticator app.
- Multi-architecture image publishing for common home-server platforms.

### Explicit Non-Goals

- Preserving the implementation or assumptions of the legacy Synology script, including its
  paths, services, VPN identifiers, and scheduling.
- Matching every feature exposed by larger competing Transmission and VPN images merely to
  lengthen a feature list.
- Carrying forward or forking the deprecated `transmission-web-control` codebase or visual design.
- Flattening every advanced control onto the primary torrent-management screen.
- Shipping a tunnel type before it passes the same fail-closed verification as OpenVPN.
- Adding provider-specific behavior before its lifecycle and UI can stay maintainable.

## Product Design

### Core Capabilities

The product combines per-connection Transmission daemons, VPN routing and leak protection,
supervised container services, a control API, persistent validated configuration, a maintained
first-party web interface, and alert notifications.

The interface is a full-capability client, not a visually minimal one. It covers:

- Adding torrent files and URLs, including drag and drop.
- Torrent filtering, search, saved labels, and Default and named torrent profiles.
- Batch start, stop, verify, remove, profile change, and queue operations.
- File selection and priority, peers, trackers, options, and activity details.
- Complete supported Transmission session settings, grouped and validated rather than presented
  as an unstructured property dump.
- Session statistics, speed controls, queue rules, ratios, and peer-port controls.
- Multiple blocklist sources with schedules, merge results, update status, and errors.
- VPN provider setup, endpoint pools, connection state, DNS, health, and diagnostics.
- Setting provenance and lock state, access security, and configuration export and import.

### User Experience

Common torrent actions and VPN protection state stay visible, while complete settings and
diagnostic workflows remain available through clear grouping and progressive disclosure.

- Core torrent actions, filtering, queue visibility, speed information, and transfer progress
  stay easy to locate.
- VPN state is a first-class status surface, not a separate diagnostic afterthought, and VPN
  failure, fallback routing, or degraded protection is never hidden behind logs alone.
- Not every setting belongs on the primary torrent-management screen. Advanced settings use
  grouping, sensible defaults, contextual explanation, and progressive disclosure without removing
  expert controls.
- Visual modernization improves hierarchy, readability, responsiveness, and accessibility rather
  than adding decoration.

### Domain Model

<!-- Define the durable entities, relationships, states, or concepts that shape the product. Use a diagram or table when it improves clarity. -->

## Positioning

### Alternatives

- **Combined Transmission and VPN images** — Prove the need and offer broad feature lists, at the
  cost of a large environment-variable surface.
- **Separate Transmission and VPN containers** — Flexible for people willing to assemble and
  supervise several containers themselves.
- **Host-managed VPN scripts** — Work on the platform they were written for, such as the original
  Synology script.
- **`transmission-web-control`** — Useful day-to-day torrent workflows, but deprecated.

### Differentiators

| This project                                                    | Alternatives                                                   |
|-----------------------------------------------------------------|----------------------------------------------------------------|
| Familiar, full-capability interface with deliberate hierarchy   | Minimal clients that omit advanced Transmission workflows      |
| UI-managed settings with clear live and restart behavior        | Large environment-variable surfaces reapplied on every startup |
| VPN safety and status treated as part of the user experience    | VPN state primarily communicated through container logs        |
| Provider adapters separated from the OpenVPN and firewall core  | Provider-specific scripts intertwined with container startup   |
| Portable container design without Synology-specific assumptions | Host scripts coupled to one NAS platform                       |

## Risks and Future

### Risks

<!-- Record assumptions, technical constraints, adoption risks, or product risks that could materially affect success. -->

### Open Questions

- Managed-document serialization beyond the version 1 JSON document.
- Compatibility exceptions required by specific third-party Transmission clients.
- Which additional OpenVPN or WireGuard providers ship next, how provider catalogs are
  distributed and updated over time, and the automatic provider catalog refresh cadence.
- Which automatic provider-specific forwarded-port integrations ship first.
- Container registry targets beyond Docker Hub and GitHub Container Registry.
- Which remaining interface workflows in the roadmap enter each release.
- The exact browser support range, localization strategy, and plugin or extension model.

Answers must preserve the boundaries in `PROJECT_RULES.md`.

### Roadmap

Interface workflows still to add:

- Large-list virtualization and saved compound filters.
- Alternate speed controls and direct peer-management actions beyond peer telemetry.
- Full session capability negotiation and any advanced Transmission setting not yet in the
  setting registry.
- Blocklist merge history.
- Storage capacity validation, rollback history, and guided recovery actions.
- Deeper VPN health and DNS diagnostics, endpoint-pool policy editing, and provider capability
  screens.
- Browser compatibility certification, localization, keyboard shortcuts, and extension points.

### Success Criteria

<!-- Describe the observable outcomes that would indicate the project is succeeding or failing. -->

## Marketing Copy

### Tagline

A familiar Transmission experience, secured behind a VPN.

### Elevator Pitch

Transmission VPN is a focused Docker image that runs several isolated Transmission and VPN
connections and makes their health easy to understand. It pairs leak-conscious networking with a
modern web interface that keeps familiar torrent workflows close at hand. The project chooses
clear defaults and thoughtful progressive disclosure instead of competing on the number of
switches it can expose.

### Key Features

- **Several VPN connections** — Runs one Transmission and isolated fail-closed tunnel per
  connection, with a default for **Default profile** and unmatched adds plus shared DNS.
- **Modern familiar interface** — Reimagines the useful workflows associated with
  `transmission-web-control` in a maintained, full-capability interface that still feels like
  Transmission.
- **Visible connection health** — Surfaces combined and per-connection VPN and torrent-service
  state so users can see what is protected, partial, or blocked.
- **Alerts when it matters** — Sends a notification when a VPN connection drops or comes back and
  when a torrent finishes or fails, through ntfy, Telegram, Discord, email, and other services.
- **Torrent profiles** — Gives every torrent one profile that owns its VPN connection and unique
  folder, plus reusable label, seeding, speed, priority, peer, and queue settings.
- **Private-network web proxy** — Lets each authenticated HTTP or SOCKS5 login select a VPN
  connection or follow the default.
- **Separate remote app logins** — Gives each Transmission-compatible app its own RPC username
  and password and one combined torrent view across connections.
- **UI-owned configuration** — Moves routine Transmission, VPN, and provider settings out of long
  environment-variable lists and into validated, persistent controls.
- **Portable container delivery** — Replaces host-specific scripting with a repeatable,
  multi-architecture Docker image.

### Voice

<!-- Record words, phrases, claims, or tones that product and documentation copy should use or avoid. -->

## Glossary

| Term                     | Definition                                                                                                      |
|--------------------------|-----------------------------------------------------------------------------------------------------------------|
| Familiar interface       | An interface that preserves recognizable Transmission concepts and workflows without copying an existing theme. |
| Modern theme             | The maintained React and custom-CSS visual layer bundled with the project.                                      |
| Progressive disclosure   | Presenting common actions first and revealing advanced controls only when users request them.                   |
| Fail-closed              | Preventing a Transmission's traffic from leaving through a non-VPN route when its connection is unavailable.    |
| Control plane            | The API and UI that manage Transmission, VPN configuration, health, and recovery.                               |
| Provider adapter         | A bounded integration that supplies OpenVPN or WireGuard profiles, endpoints, credentials, and capabilities.    |
| VPN connection           | One isolated tunnel, Transmission daemon, peer port, and torrent owner inside the container.                    |
| Default connection       | The connection used for **Default profile** and unmatched adds and DNS for every Transmission.                  |
| Web proxy                | The authenticated HTTP and SOCKS5 service that routes each login through its selected VPN connection.           |
| Torrent profile          | One torrent's VPN connection, unique folder, labels, limits, and library organization.                          |
| Default profile          | The fixed first profile that receives unmatched torrents and uses the default connection.                       |
| Label                    | A free-form torrent tag that can change without changing its profile, folder, or VPN connection.                |
| RPC login                | A remote app's username and generated password, accepted only by the compatible RPC route.                      |
| Notification destination | One place alerts go, such as an ntfy topic, a Telegram chat, or an email inbox, with the events it receives.    |
| Legacy project           | The Synology-oriented script this project replaced, kept only as a behavioral reference.                        |

## Additional Vision Notes

### Feature Admission

A proposed feature enters the product only when all of the following are true:

1. It solves a clear user problem within Transmission, VPN safety, or container operation.
2. Its default behavior is understandable without reading implementation details.
3. It does not weaken fail-closed networking or make protection state ambiguous.
4. It fits the primary interface cleanly or can sit behind purposeful progressive disclosure.
5. Its maintenance cost is justified by regular use rather than theoretical flexibility.
6. Its API contract, responsive states, empty and error states, authorization boundary, and
   relevant safety behavior are verified before the workflow is listed as implemented.

Advanced capabilities are added when they solve a demonstrated need and can be presented through
strong information hierarchy and progressive disclosure.
