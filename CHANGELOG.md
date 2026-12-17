# Changelog

## [Unreleased]

### Security

- Patch the cross-spawn development dependency tree for GHSA-ghv9-86vm-4v8m on Windows; the published package is unchanged.

- Patch the Vite development dependency tree for GHSA-p4f5-76q4-ffq7; dev-server only; the published package is unchanged.

### Changed

- Use Vitest, jsdom and a local React createRoot/act test harness; remove testing-library development dependencies without changing assertions or test counts.

- **CI: the lab-certificate gate verifies against the lab's rotated key list.**
  The lab's first signing key is retired: certificates it already issued still
  verify, and nothing new it signs ever can. Consumers do nothing.

- Rebranded the display name to Fancy Dev Kit (README and package description). Package names, the npm scope, URLs and the `fancy-ui` MCP id are unchanged.
- **Docs:** `AGENTS.md` added: the guide to using this package (install, its entries on the Fancy MCP catalog server, API essentials, traps), and it ships in the package. `CONTRIBUTING.md` added for the contributor notes, with `CLAUDE.md` as a symlink to it. The README points to the MCP server and to `AGENTS.md`. No code changed; nothing to do.
- CI: re-pin org third-party allowlist to 2614224

### Fixed

- **Docs:** the README said `FancyDataRoot` can be mounted "via fancy-inertia's FancyAppRoot withData". fancy-inertia has no `withData`; the real route is the `providers` option of `setupFancyApp` / `buildFancyAppTree`, and the README now names it. Docs only; nothing to do.

## [0.10.0] - 2026-11-14

### Added

- **Presence members and whispers on `EchoChannelLike` and `fancy-query/socket`**
  (CC-fancy-0037, the co-work transport). The channel contract gains OPTIONAL
  `here`, `joining`, `leaving`, `whisper`, `listenForWhisper` and
  `stopListeningForWhisper`, named as laravel-echo names them, and `SocketEcho`
  implements them: `here` fires on every subscription acknowledgement (so again
  after a reconnect) with the members the server's channel auth described;
  `joining` / `leaving` follow `member_added` / `member_removed`; `whisper` sends
  `client-<event>` on private and presence channels only, after the
  acknowledgement and within Pusher's 10 KB client-event limit, and otherwise
  reports `whisper_unsupported`, `whisper_not_subscribed`, `whisper_too_large`
  or `whisper_invalid` through `onError` instead of sending. A received whisper
  carries the server-stamped `userId` on a presence channel. **Nothing to do:**
  every member is optional, so an existing `EchoLike` still type-checks, and
  nothing changes until you call one. Client events must be enabled on your
  server (Reverb `accept_client_events_from`) for whispers to arrive.

### Changed

- **Releases need a lab-run certificate.** `publish.yml` gains a read-only
  `lab-certificate` job that every publishing job needs: a tag is published only
  when the fancy-labs lab has certified that exact version and commit. Consumers
  do nothing; this changes how releases are cut, not what the package does.

## [0.9.1] - 2026-10-31

### Fixed

- **`useFancyStream` now refetches when its channel's subscription is
  acknowledged — on the first subscribe and on every resubscribe after a
  reconnect.** Events published while a socket is down are never replayed, and
  the README told consumers to refetch after each acknowledgement, but the hook
  never hooked `subscribed()`, so a stream silently missed whatever happened in
  the gap. It now calls the same `refetch()` it hands you (`fetchInitial(prev)`,
  gated by `poll.commit` if you set one). Works with `fancy-query/socket` and
  with laravel-echo channels; a channel without `subscribed()` keeps the old
  behaviour, and an unmounted hook never refetches.
  **Nothing to do.** There is no new option. Expect one extra `fetchInitial`
  call per acknowledgement — including one shortly after mount, which closes
  the gap between the seed fetch and the subscription. If you were polling
  purely to cover reconnects, you can drop that poll.
- **`useFancyEchoInvalidation` has the same recovery.** On every subscription
  acknowledgement (first subscribe and each resubscribe after a reconnect) it
  invalidates every query key in its event map, once per key even when several
  events list the same key. Before this, a query whose event was published while
  the socket was down stayed stale until some later event happened to fire. Same
  guards: no `subscribed()` means the old behaviour, and nothing fires after
  unmount. **Nothing to do**; expect one invalidation round per acknowledgement,
  which only refetches queries that are currently mounted.
- `EchoChannelLike` gains an optional `subscribed?(callback)`. Optional, so
  every existing `EchoLike` still satisfies it.

### Security

- Update Vitest to 4.1.12 and patch the transitive undici development dependency for security fixes; dev toolchain only, nothing to do.

## 0.9.0 — 2026-10-23

### Added

- `fancy-query/socket` exports a dependency-free `createSocketEcho` client for
  Pusher protocol v7 servers (including Reverb). It implements the `EchoLike`
  contract for public, private and presence channel subscriptions, host-provided
  authorization, heartbeat/reconnect and acknowledgement callbacks. The host
  owns the connection and authorization policy; no app secret belongs in a
  browser. The separate entry imports no React, Inertia or query runtime.

### Fixed

- Hook cleanup retains the channel's private/presence prefix. Leaving a private
  subscription no longer removes a simultaneous public subscription with the
  same bare name. The first-party client reference-counts shared subscriptions.

- **`CHANGELOG.md` is now in the published tarball.** `files` did not whitelist it, so npm never shipped it — and this package puts breaking changes in MINOR releases and tells you in the README to read the entry before taking one. The instruction existed for the author, who has the file, and not for the consumer, who is the only one being instructed. Nothing for you to do; the file simply arrives from this release on.

### Security

- `source-map-js` is pinned forward to `^1.2.2` via `overrides`. Versions up to
  1.2.1 allow an event-loop denial of service through indexed source-map section
  offsets, and it arrives here transitively through the build toolchain.
  **Nothing for a consumer to do, and no runtime change**: an npm package does
  not ship a lockfile, so this governs builds OF this repo, not anything
  installed FROM it. Recorded rather than left silent because the override it
  sits beside — `shell-quote` `^1.9.0`, added for an earlier advisory — was
  carried with no note of why, and had drifted back inside the vulnerable range
  before anyone looked.
- **Dev toolchain only — no runtime change, nothing for consumers to do.** The
  lockfile now resolves `vite` 8.3.5 (was 8.3.0), whose bundled
  `launch-editor` fixes GHSA-587h-7wmj-h5pm (HIGH, `fs.existsSync()` check
  bypassable on Windows), GHSA-698v-4r3x-3vcv (`escapeCmdArgs()` omits `%`
  escaping on Windows) and GHSA-r825-w8mm-5pxw (editor CLI flag
  misinterpretation). `vite` is only reached through the test/dev toolchain
  and the published package does not ship our lockfile, so the exposure was
  this repo's own dev server.

## 0.8.0 — 2026-08-07

### Added

- **The Live Contract** — how a package declares, as pure data, which query keys
  its surface owns and which broadcast events invalidate them.

  `LiveContract` is a **type**, so a package declares its contract with
  `import type` and gains no dependency: a host that does not want live
  behaviour pays nothing for the declaration existing.

  ```ts
  import type { LiveContract } from "@particle-academy/fancy-query";

  export const catalogLive = {
    namespace: "catalog",
    channel: "admin.products",
    events: [
      { event: "catalog.product.updated", keys: [["catalog", "products"]] },
    ],
  } as const satisfies LiveContract;
  ```

  Alongside it: `toEchoMap()` turns a contract into the map
  `useFancyEchoInvalidation` already takes, `liveKey()` builds keys to the
  convention, `liveEventNames()` lists what a package promises to broadcast, and
  `validateLiveContract()` returns everything wrong with a contract at once.

  Data rather than code on purpose — three audiences read the same declaration:
  the JS host wiring it up, the PHP twin asserting parity against it, and an
  agent reasoning about what a mutation will invalidate. Only the first of those
  can execute code.

  `validateLiveContract` enforces the rules that otherwise fail **silently**: a
  namespace carrying its package prefix, an event outside its own namespace, a
  key that reaches into another package's cache without saying why, an
  unserializable key segment. Each of those leaves a cache nobody invalidated,
  which presents as "the UI does not update" with no error anywhere.

  **What you must do:** nothing. Purely additive, and nothing is wired up until
  a package ships a contract.

## 0.7.0 — 2026-08-07

### Changed

- **BREAKING — Node 22 is now declared as the floor.** `engines.node` is `>=22`, where this package previously declared **nothing at all**.

  Declaring nothing was not the same as supporting old Node: a consumer on 18 installed cleanly and found out at runtime.

  **What you must do:** on Node 22 or newer, nothing. Note npm only *warns* on an `engines` mismatch while **pnpm fails the install**, so this surfaces differently depending on your package manager. Node 18 is end-of-life and 20 is maintenance-only.

- **BREAKING — React 18 is no longer supported.** `peerDependencies.react` / `react-dom` are now `^19.0.0`.

  **What you must do:** on React 19, nothing. On React 18, stay on the previous release, or upgrade your app to 19 first.

  React 18 support was a claim nothing tested — every build and test in this package ran against 19, so the 18 half of the old range was never executed. An untested compatibility claim is worse than an absent one, because it reads as support.

### Why

These are the kit 0.5 platform floors, applied across every package at once so a consumer never has to resolve a mix. **No API changed, nothing was removed, nothing was renamed** — only what the package requires.

## 0.6.0 — 2026-07-25

### Added
- **`poll.while` accepts a predicate** — `"streaming" | "always" | (() => boolean)`
  ([#4](https://github.com/Particle-Academy/fancy-query/issues/4)).

  `while: "streaming"` only starts polling once `stream.started` has been
  **received**, which makes missed-broadcast recovery depend on receiving a
  broadcast. Drop that one event and a long turn never polls; drop the end event
  too and it is stranded with no indicator and no recovery. `"always"` was the
  only escape, and it polls when idle — not viable for a per-chat endpoint.

  A predicate lets recovery run off your own in-flight state, set the moment the
  user sends, independent of any broadcast:

  ```ts
  poll: {
    while: () => isProcessingRef.current,
    intervalMs: 4000,
    commit: (next) => next?.history?.at(-1)?.role === "assistant",
  }
  ```

  The predicate is **re-read on every tick**, so backing it with a ref works —
  which is the point, since the flag has to change without a re-render.
  Evaluating it once would leave the poll stuck on whatever it read at mount.
  An inline arrow is also fine: its identity is deliberately kept out of the
  effect's deps, so re-rendering does not restart the interval.

  **Consumers need do nothing** — `while` still defaults to `"streaming"` and
  both existing string values behave exactly as before.

- **Tests.** This package had none; `npm test` now runs vitest, and CI already
  invoked `npm test --if-present`, so it wires in with no workflow change. The
  four cases pin the predicate contract, including the two failure modes that
  would otherwise regress in silence — a ref flip mid-turn being ignored, and an
  inline predicate restarting the interval on every render.

## 0.5.0 — 2026-07-06

### Breaking
- **`useInertiaHydration` moved to `@particle-academy/fancy-query/inertia`.**
  The root barrel re-exported it while it statically imports the *optional*
  `@inertiajs/react` peer — so every non-Inertia consumer (e.g. a plain Vite
  app importing only `FancyDataRoot` + `useFancyStream`) failed at build time
  with `Could not resolve "@inertiajs/react"`. The hook (and its
  `InertiaHydrationMap` / `UseInertiaHydrationOptions` types) now ships on its
  own entry; the root entry no longer references `@inertiajs/react` at all.
  Migration: `import { useInertiaHydration } from "@particle-academy/fancy-query/inertia"`.

## 0.4.0 — 2026-06-27

### Added
- **`useFancyTable`** — headless live data-table binding.

## 0.3.0 — 2026-06-09

`useFancyStream` extensions for real chat / tool-execution state machines (#3,
follow-up to #2). All additive + backward-compatible.

### Added
- **`onEvent(event, payload, ctx)`** — a side-effect handler called for *every*
  subscribed event, outside the cache reducer. The place for `window`
  CustomEvents, transient UI state, async reconciles, etc. `ctx` is
  `{ setData, refetch, append }` (new `StreamEventContext` type).
- **`events: string[]`** — extra event names to subscribe to for `onEvent` only
  (no cache reducer).
- **Multiple terminal events** — `streaming.startEvent` / `endEvent` now accept
  `string | string[]`, so a turn can end on `stream.completed` **or**
  `stream.failed`.
- **Reconcile poll** — `fetchInitial` now receives the **previous cache**
  (`fetchInitial(prev)`) so a recovery poll can *merge* (preserve optimistic
  rows) instead of replacing. New `poll.commit(next, prev)` gates whether a
  refetch is applied — e.g. only commit when the turn is done — so an in-flight
  stream isn't clobbered. `refetch()` (top-level + in `ctx`) uses this path.
- **`flushSync: true`** — wrap cache writes in React's `flushSync` so streamed
  events paint immediately (React batches updates from non-React sources).

### Changed
- The stream query no longer refetches on window focus (it would silently
  replace in-flight streamed state). Recovery is via `poll` / `refetch()`.
- `on` is now optional (use `onEvent`-only streams).

## 0.2.0 — 2026-06-08

### Added
- `useFancyStream(key, options)` — the streaming counterpart to
  `useFancyEchoInvalidation`. Instead of invalidate-and-refetch, it maps Echo
  channel events onto `setQueryData` **reducers** so the cache is patched in
  place — append a streamed post, reconcile on completion — without dropping
  optimistic / in-flight state. Built for chat + agentic surfaces.
  - `on: { 'post.created': (cache, e) => [...cache, e.post], … }` — per-event
    reducers run through `queryClient.setQueryData`.
  - `isStreaming` tracked from configurable start/end events
    (default `stream.started` / `stream.completed`; pass `streaming: false` to
    opt out).
  - `poll: { while: 'streaming' | 'always', intervalMs }` — missed-broadcast
    recovery by re-fetching `fetchInitial` on an interval.
  - `append(item)` optimistic helper for array-shaped caches + an imperative
    `setData(updater)`.
  - Reuses the same channel-prefix resolution + connection ownership as
    `useFancyEchoInvalidation` (now shared via `src/channel.ts`).
- Exported types: `UseFancyStreamOptions`, `UseFancyStreamResult`,
  `StreamReducer`.

## 0.1.1 — 2026-06-06

### Fixed
- Widened peer ranges: `@inertiajs/react` to `^1 || ^2 || ^3` (and marked
  optional), `@tanstack/react-query` to `^5`, react/react-dom to `^18 || ^19`,
  so the package installs cleanly across consumer stacks.

## 0.1.0 — 2026-05-29 (scaffold, unreleased)

Initial scaffold of `@particle-academy/fancy-query` — server-state for
React + Inertia + Reverb apps, wrapping TanStack Query with the integrations.

### Added
- `FancyDataRoot` — mount-once provider (one `QueryClient` + optional Echo
  client via context).
- `createFancyQueryClient` / `FANCY_QUERY_DEFAULTS` — a `QueryClient` tuned for
  Inertia/Reverb (`staleTime: 30s`, `gcTime: 5m`, refetch-on-focus, one retry).
- `useFancyQuery(key, fn, options?)` — ergonomic `useQuery` wrapper; full options
  pass through.
- `useFancyMutation({ mutationFn, invalidates, … })` — `useMutation` that
  invalidates keys on success; everything else passes through.
- `useFancyEchoInvalidation(channel, eventMap, options?)` — declarative
  Echo-event → query-key invalidation; reads the Echo client from `FancyDataRoot`
  context (or an explicit `echo` option). Never owns the connection.
- `useInertiaHydration(map, options?)` — seed the cache from Inertia page props;
  re-seeds on partial-reload prop changes; `preferCache` guards fresher data.
- `toQueryKeys` helper + re-exported `QueryClient` / `useQueryClient` / `QueryKey`.

### Tracked next (Tynn)
- Per-hook tests (subscribe/unsubscribe, invalidation, hydration precedence,
  two-components-one-request dedupe).
- `fancy-inertia` `FancyAppRoot` `withData` composition (optional-peer).
- Echo `broadcastAs` dot-prefix event normalization.
- Ship/publish to npm.
