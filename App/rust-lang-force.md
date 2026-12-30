# rust-lang-force — Markdown edition

This file combines the Markdown documents from the uploaded `rust-lang-force.skills` archive.

## Contents

- [Main skill](#source-rust-lang-forceskillmd)
- [Architecture](#source-rust-lang-forcereferencesarchitecturemd)
- [Performance](#source-rust-lang-forcereferencesperformancemd)
- [Startup speed and binary size](#source-rust-lang-forcereferencesstartupmd)
- [Migration recipes](#source-rust-lang-forcereferencesmigrationmd)
- [Crate catalog](#source-rust-lang-forcereferencescratesmd)
- [Learning path](#source-rust-lang-forcereferenceslearningmd)

---

## Source: `rust-lang-force/SKILL.md`

---
name: rust-lang-force
description: Rust migration, crate selection, performance architecture and startup-speed playbook. Use whenever the user wants to rewrite or port a project to Rust, start a new Rust app, pick crates, choose a Rust UI/web/backend/mobile stack, make an app faster or start faster, reduce binary size or memory, set up Cargo workspaces, profile or benchmark Rust code, or learn Rust. Trigger on "Rust'a geçir", "Rust ile yaz", "hangi crate", "performans", "açılış hızı", "Electron alternatifi", "Tauri", "tokio", "axum", "cargo", even if the user does not say "migration".
---

## rust-lang-force

Senior-Rust-engineer playbook. Goal: get a project to Rust **safely, incrementally, and measurably faster**. Reply in the user's language; keep code identifiers, crate names and commands in English.

### Operating rules (read first)

1. **Measure before and after.** No rewrite without a baseline number (startup ms, p95 latency, RSS MB, binary size). If the user has no number, the first task is to get one. A rewrite that is not measured is a hobby, not an optimization.
2. **Never big-bang.** Move one boundary at a time (endpoint, module, hot loop, CLI tool) behind an interface (HTTP/gRPC/FFI/WASM/IPC). Keep the old system running until the Rust part wins on the baseline.
3. **Rust is not always the answer.** If the bottleneck is the database, the network, a bad algorithm, or a huge bundle, Rust will not fix it. Say so plainly and fix the real cause first.
4. **Pick boring crates.** Prefer crates that are widely used, maintained recently, and have docs. Before adding any dependency, check: last release date, downloads, open issues, license, `unsafe` usage (`cargo geiger`), and transitive weight (`cargo tree`). Verify version numbers on crates.io / docs.rs — never invent them.
5. **Do not claim crate APIs from memory when unsure.** Open docs.rs for the exact version. APIs of fast-moving crates (GPUI, Dioxus, Leptos, Bevy, iced, sea-orm) change between releases.
6. **Security by default**: no `unwrap()` on external input, no `unsafe` without a `// SAFETY:` comment and a test, `cargo audit` + `cargo deny` in CI.

### Workflow

#### Step 1 — Classify the project
Ask only what is missing: language/framework now, what is slow (startup? CPU? memory? latency?), target OS, team size, deadline, must-keep parts.

| Current project | Best first move | Details |
|---|---|---|
| Web backend (Node/Python/PHP/Ruby/Go) | Extract hottest service/endpoint to Rust (axum) | references/migration.md §A |
| Desktop (Electron / WPF / Python GUI) | Tauri (keep web UI) or native Rust UI | references/migration.md §B |
| Mobile (RN / Flutter / native) | Shared Rust core via UniFFI, native UI | references/migration.md §C |
| CLI / scripts / build tools | Direct rewrite | references/migration.md §D |
| Windows system tool / driver-adjacent | Rust + `windows` crate; drivers via `windows-drivers-rs` | references/migration.md §E |
| Game / simulation | Bevy or custom wgpu | references/crates.md "Games & graphics" |
| Python/JS hot loop | Rust extension (PyO3+maturin / napi-rs / WASM) | references/migration.md §F |
| New project, no legacy | Start in Rust with the stack in references/crates.md | — |

#### Step 2 — Baseline
Capture numbers *before* touching code. See references/performance.md §1 for tools per platform.

#### Step 3 — Choose the stack
Use references/crates.md. Rules of thumb:
- Async I/O → `tokio`. CPU parallelism → `rayon`. Do not mix without `spawn_blocking`.
- Web API → `axum` + `sqlx` + `serde` + `tracing`.
- CLI → `clap` (+ `std` only, no async runtime unless needed).
- Desktop easy path → `Tauri 2`. Smaller/faster native → `egui` / `iced` / `Slint`. Max-perf custom UI → `GPUI` / `wgpu`-based (higher cost, thinner docs).
- Serialization on hot path → `postcard` / `rkyv` / `bincode`; JSON only at public boundaries (`serde_json`, `simd-json` if JSON is the bottleneck).

#### Step 4 — Architecture
Use references/architecture.md: workspace layout, hexagonal core/adapters, error strategy, config, logging, testing layout.

#### Step 5 — Performance & startup
Use references/performance.md (CPU/memory/concurrency) and references/startup.md (cold start, binary size, lazy init, linker, PGO).

#### Step 6 — Build in thin vertical slices
Each slice = one task that is concrete, testable, finishable in ≤ 1 day:
`define boundary → write contract test against old system → implement in Rust → run both → compare baseline → switch traffic/feature flag → delete old code`.

#### Step 7 — Verify and ship
- `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`, `cargo nextest run` (optional), `cargo audit`, `cargo deny check`.
- Benchmark with `criterion` or `divan`; record numbers in the PR.
- Release profile from references/startup.md §Release profile.

#### Step 8 — Learn while shipping
If the user is new to Rust, give the learning path in references/learning.md and keep each step tied to a real task in their project.

### Output format when answering

1. **Diagnosis** (what is slow/why Rust helps or doesn't)
2. **Recommended stack** (table: layer → crate → why → alternative)
3. **Migration plan** (ordered slices, each with a measurable exit criterion)
4. **First 3 concrete tasks** (copy-pasteable commands/code)
5. **Risks** (what can go wrong, what we will not do yet)

When editing existing code, show only the changed parts and where they go, unless the user asks for the whole file.

### Anti-patterns to call out

- Cloning everything to silence the borrow checker, then complaining about speed → restructure ownership first.
- `Arc<Mutex<_>>` everywhere → prefer message passing (channels) or owning tasks.
- `async` for CPU work, or blocking calls inside async tasks.
- `Box<dyn Trait>` in hot loops when generics would do (but do not generics-ify cold code; compile time matters).
- Huge dependency trees for tiny features (e.g. full ORM for 3 queries).
- Rewriting the UI layer first. The UI is usually not the part that needs Rust; the core logic is.
- Optimizing without a profiler.
- Treating `release` and `debug` timings as comparable. Always benchmark `--release`.

### Reference map (load only what you need)

- references/migration.md — per-project-type migration recipes, FFI, strangler pattern
- references/crates.md — crate catalog by use case, with picks and alternatives
- references/architecture.md — project structure, error handling, concurrency model, testing
- references/performance.md — measuring, profiling, memory, CPU, concurrency, data layout
- references/startup.md — cold-start and binary-size playbook, release profile, linkers, PGO
- references/learning.md — learning path, books, courses, communities, practice projects

---

## Source: `rust-lang-force/references/architecture.md`

## Architecture for Rust projects

### Contents
Workspace layout · Core/adapters · Error strategy · Concurrency model · Config & logging · Data modeling · FFI boundaries · Testing layout · CI

### Workspace layout (default for anything beyond a toy)
```
my-app/
├─ Cargo.toml            # [workspace], shared [workspace.dependencies], profiles
├─ rust-toolchain.toml   # pin channel (stable) + components (clippy, rustfmt)
├─ deny.toml             # cargo-deny policy
├─ crates/
│  ├─ app-core/          # pure logic, no I/O, no async → trivially testable, fast to compile
│  ├─ app-store/         # DB/files adapter (sqlx/rusqlite)
│  ├─ app-net/           # HTTP/gRPC clients
│  ├─ app-api/           # axum routes / Tauri commands / UniFFI surface
│  └─ app-cli/           # binary(ies) — thin main(), wiring only
└─ xtask/                # optional: build automation in Rust
```
Why: separate crates compile in parallel, enforce dependency direction, and keep heavy deps (tokio, sqlx) out of the pure core. Do not split into 25 crates on day one; start with 3–5 and split when compile time or coupling hurts.

### Core + adapters (hexagonal, minimal version)
- `core` defines domain types and **traits** for what it needs (`trait Store`, `trait Clock`, `trait Mailer`).
- Adapters implement the traits. `main` wires concrete types.
- Use generics (`fn run<S: Store>(s: &S)`) on hot paths; `Arc<dyn Store>` at cold wiring boundaries. Do not over-abstract: introduce a trait when you have 2 implementations or need a test fake.

### Error strategy
- Each library crate: its own `enum Error` with `thiserror`, `#[from]` for wrapped sources, no stringly errors.
- Binary/app layer: `anyhow::Result` + `.context("what we were doing")`.
- API layer: map errors → status codes in **one** place (`impl IntoResponse for AppError`). Never leak internals to clients; log the source chain with `tracing::error!(error = ?e)`.
- Panics are bugs. Set `panic = "abort"` in release only if you do not rely on `catch_unwind`, and install a panic hook that logs.

### Concurrency model
- I/O-bound: tokio tasks. CPU-bound: `rayon` pool or `tokio::task::spawn_blocking`. Never block a tokio worker (file I/O with std, heavy hashing, `std::thread::sleep`).
- Shared state: prefer **ownership by a single task + channels** (actor style). If sharing: `Arc<RwLock<_>>` for read-heavy, `ArcSwap` for rarely-changed snapshots, `DashMap` for concurrent maps.
- Bound everything: `mpsc::channel(N)` not unbounded, `Semaphore` for concurrency limits, timeouts on every network call (`tokio::time::timeout`).
- Cancellation: use `tokio_util::sync::CancellationToken`; make shutdown graceful (stop accepting, drain, flush).
- Do not hold a lock across `.await` (use `tokio::sync::Mutex` only if you must).

### Configuration & logging
- Layered config: defaults → file → env → CLI flags. One typed `Config` struct validated at startup (fail fast).
- Logging: `tracing` with spans per request/job; JSON logs in prod, pretty logs in dev; log levels via `RUST_LOG`.
- Never log secrets/tokens; wrap them with `secrecy::SecretString`.

### Data modeling idioms
- Make invalid states unrepresentable: enums for states, newtypes for IDs (`struct UserId(Uuid)`), builders for complex construction, `NonZeroU32`, `Duration` not `u64` seconds.
- Parse, don't validate: convert raw input into validated domain types at the boundary.
- Prefer borrowing in function parameters (`&str`, `&[T]`, `impl AsRef<Path>`), own in structs that must outlive callers.
- `#[non_exhaustive]` on public enums/structs in libraries.

### FFI / plugin boundaries
- Keep the surface small and coarse. Pass bytes/handles/IDs, not graphs of objects.
- Never let panics cross FFI (`catch_unwind` at the boundary) — or compile with `panic = "abort"`.
- C ABI: `#[no_mangle] extern "C"`, `cbindgen` to emit headers. Higher level: `uniffi`, `cxx`, `pyo3`, `napi-rs`.
- Plugin systems: prefer WASM (`wasmtime`, `extism`) for sandboxed plugins over dynamic libraries; `abi_stable` if you need native plugins.

### Testing layout
- Unit tests next to code (`#[cfg(test)] mod tests`), integration tests in `tests/`, doc tests for public APIs.
- Property tests (`proptest`) for parsers/serializers/state machines; snapshot tests (`insta`) for outputs.
- Contract tests against the old system during migration; keep them until the old code is deleted.
- Benchmarks in `benches/` with `criterion`/`divan`; commit baseline numbers in docs/perf.md.
- `miri` for unsafe code, `loom` for lock-free code, `cargo fuzz` for parsers.

### CI minimum
```
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo deny check
cargo audit
```
Cache with `Swatinem/rust-cache` or `sccache`; use `cargo-chef` for Docker layers.

---

## Source: `rust-lang-force/references/performance.md`

## Performance playbook

### Contents
1 Measure · 2 Profile · 3 Algorithms & data layout · 4 Memory & allocation · 5 CPU & parallelism · 6 I/O & async · 7 Serialization · 8 Common slow-Rust causes · 9 Micro-optimizations that are real

### 1. Measure first
Define the metric and a reproducible scenario. Record: p50/p95/p99 latency, throughput, peak RSS, CPU %, startup time, binary size.
| Platform | Tools |
|---|---|
| Any | `hyperfine` (CLI wall-time), `criterion`/`divan` (micro), `cargo bench` |
| Linux | `perf stat/record`, `strace -c`, `heaptrack`, `valgrind --tool=callgrind` |
| Windows | Windows Performance Recorder + Analyzer (WPA), Process Monitor, `xperf`, Superluminal (paid) |
| macOS | Instruments, `sample` |
| Web/WASM | Chrome DevTools Performance tab |
Always `--release`. Pin CPU frequency / close other apps; run ≥ 10 iterations; report median + spread.

### 2. Profile
- Flamegraph: `cargo install flamegraph` → `cargo flamegraph --release`. Enable debug symbols for profiling: `[profile.release] debug = 1` (or `profile.profiling` inheriting release).
- `samply` — cross-platform sampling profiler with Firefox Profiler UI (good on Windows/Linux/mac).
- Allocations: `dhat` (crate), `heaptrack`, `bytehound`.
- Async: `tokio-console` (+ `console-subscriber`) to find stuck/slow tasks.
- Compile-side: `cargo build --timings`, `cargo llvm-lines`, `cargo bloat`.
Rule: fix the top item in the profile, re-measure, repeat. Stop at the target.

### 3. Algorithms & data layout (biggest wins first)
1. Better algorithm / data structure (HashMap vs Vec scan, BTreeMap for ordered, binary heap, bitset, trie, Bloom filter).
2. Avoid repeated work: cache, memoize, batch, precompute at build time.
3. Cache-friendly layout: `Vec<T>` of plain structs beats `Vec<Box<T>>`; indices (`u32`) instead of pointers; **SoA** over AoS for hot loops over one field; keep hot fields together, cold fields elsewhere; use `#[repr(C)]` only when layout matters.
4. Smaller types: `u32` indices, `NonZero*` for `Option` niche, `compact_str`, enums with small variants (check `size_of` in tests).
5. Branch-light hot loops: iterators + `chunks_exact`, avoid bounds checks via slices/`get_unchecked` **only** after profiling and with SAFETY comments.

### 4. Memory & allocation
- Reuse buffers: `Vec::clear()` + reuse, `String::with_capacity`, `Vec::with_capacity`.
- Borrow instead of clone: `&str`, `&[T]`, `Cow<'_, str>`, `bytes::Bytes` (cheap shared slices).
- Small-collection optimization: `smallvec`, `arrayvec`.
- Arenas for same-lifetime batches: `bumpalo`.
- Allocator swap is a cheap experiment: `mimalloc` (good on Windows) or `jemalloc` (Linux server). Benchmark; do not assume.
- Watch peak RSS: streaming (`Read`/`BufRead`/`Stream`) instead of loading whole files; memory-map large read-only files with `memmap2` (careful with file mutation → UB).
- Avoid `Rc<RefCell<_>>` / `Arc<Mutex<_>>` graphs; use indices into a `Vec` (slotmap, `generational-arena`).

### 5. CPU & parallelism
- Data-parallel: `rayon` `par_iter()`; set chunk size so work ≥ ~10–100 µs per task; avoid tiny tasks.
- Avoid false sharing: pad hot atomics with `crossbeam_utils::CachePadded`.
- SIMD: write simple loops the compiler auto-vectorizes first; then `std::simd` (nightly) / `wide` / `portable-simd` crates; `memchr`, `simdutf8` already do it for common cases.
- Build flags: `RUSTFLAGS="-C target-cpu=native"` only for software you build and run on the same machine class (breaks portability). For distribution, target a baseline like `x86-64-v2/v3` knowingly.
- PGO/BOLT for the last 5–15%: see startup.md.

### 6. I/O & async
- Batch syscalls: `BufReader`/`BufWriter`, `read_to_end` once, vectored writes.
- Network: reuse connections (HTTP keep-alive, pool), enable HTTP/2, compress when payload is large, set timeouts, avoid N+1 calls.
- DB: connection pool sized to CPU/DB capacity, prepared statements, batch inserts, correct indexes, `EXPLAIN` — usually the real bottleneck.
- tokio: don't `.await` in tight sequential loops when work is independent → `join!`, `FuturesUnordered`, `buffer_unordered(N)`.
- Linux high-end: io_uring via `tokio-uring`/`monoio`/`glommio` — only when the profile proves syscalls dominate.

### 7. Serialization
- JSON at the edges, binary inside (`postcard`/`rkyv`/`bincode`/protobuf).
- Zero-copy deserialization: `#[serde(borrow)]` with `&str`/`Cow`, or `rkyv`.
- Avoid serializing to `serde_json::Value` then to struct; deserialize straight into typed structs.
- Large payloads: stream (`serde_json::Deserializer::from_reader().into_iter()`), compress (`zstd`, `lz4_flex`).

### 8. Common reasons "Rust is slow"
| Symptom | Cause | Fix |
|---|---|---|
| Debug-speed numbers | Ran without `--release` | Always bench release |
| Slow startup | Heavy `main`, big static init, reading config/db eagerly | startup.md |
| Excess RAM | Cloning, `Vec<String>`, caching without bounds | borrow, intern, LRU (`moka`/`quick_cache`) |
| High latency under load | Blocking in async, unbounded queues, lock contention | spawn_blocking, bounded channels, sharding |
| Slow compile | Too many generics/proc-macros/deps | `cargo build --timings`, split crates, `mold`, avoid `syn`-heavy deps |
| Big binary | Debug info, panic unwinding, monomorphization, unused features | startup.md size section |
| Slow regex/JSON/hash | Default settings for adversarial-safe hasher/regex features | `ahash`, `regex` w/ `perf` feature, `simd-json` — only if profiled |

### 9. Micro-optimizations that are real (after profiling)
`#[inline]` on small cross-crate hot functions (or LTO), `#[cold]` on error paths, `Vec::extend_from_slice` over push loops, `sort_unstable` when stability not needed, `HashMap::with_capacity`, `entry()` API to avoid double lookup, iterator fusion instead of intermediate Vecs, `chunks_exact`, `u32` instead of `usize` in big arrays, `Rc::make_mut`/`Arc::make_mut` copy-on-write, avoid `format!` in hot paths (write into a reused `String` with `write!`).

---

## Source: `rust-lang-force/references/startup.md`

## Startup speed & binary size playbook

### Contents
Measure startup · Where startup time goes · Release profile · Lazy init · Dependency diet · Linking · Dev-build speed · PGO/BOLT · Desktop/WebView specifics · WASM · Checklist

### Measure startup
- CLI: `hyperfine --warmup 3 './app --version'`. GUI: log timestamps at process start, window created, first frame painted, interactive.
- "Cold" (first run after reboot, disk cache empty) vs "warm" — measure both. Windows: Defender real-time scanning dominates cold start of unsigned/new binaries; test with signed builds and exclusions documented.
- Trace: `tracing` spans around init phases; Windows WPA "Boot/Process start" graphs; Linux `strace -tt`, `perf trace`.
- Budget it: e.g. "window visible < 150 ms, interactive < 400 ms". Treat it as a feature with a test.

### Where startup time goes (typical)
1. OS loader: DLL loading, relocations, big binary page faults.
2. Runtime init: tokio multi-thread spin-up, allocator, TLS init.
3. Eager work in `main`: reading config, opening DB, migrations, network calls, font/asset loading, regex compilation, big `static` tables.
4. UI toolkit init: WebView creation, GPU context, font enumeration, theme loading.
5. First-render work: layout of huge lists, decoding large images.

Fix order: **defer or parallelize** (4,5,3) → **shrink** (1) → **tune runtime** (2).

### Release profile (Cargo.toml)
```toml
[profile.release]
opt-level = 3          # speed; use "s"/"z" if size matters more
lto = "fat"            # or "thin" for faster builds with most of the gain
codegen-units = 1      # better optimization, slower compile
panic = "abort"        # smaller, faster; no unwinding (check you don't need catch_unwind)
strip = "symbols"      # smaller binary; keep a separate debug build for crash symbolication
debug = false

# For profiling real builds
[profile.profiling]
inherits = "release"
debug = 1
strip = "none"

# Fast iteration while still optimized
[profile.release-fast]
inherits = "release"
lto = "thin"
codegen-units = 16
incremental = true
```
Size-focused extras: `opt-level = "z"`, `cargo bloat --release --crates`, `cargo build -Z build-std=std,panic_abort -Z build-std-features=optimize_for_size` (nightly), `upx` (compresses but can trigger AV false positives and slows cold start — avoid for consumer Windows tools).

### Lazy initialization
- `std::sync::OnceLock` / `LazyLock` (stable) or `once_cell` for globals — initialize on first use, not at startup.
- Compile regexes once (`LazyLock<Regex>`), never in loops; consider `regex-lite` if size matters.
- Load assets at build time with `include_bytes!`/`include_str!` for tiny, always-needed data; lazy-load or memory-map large data.
- Open DB/network in a background task **after** first paint; show UI first, hydrate later.
- Parallelize independent init steps (`std::thread::scope`, `tokio::join!`).
- Cache expensive derived data to disk (versioned) and validate cheaply (mtime/hash).
- Compile-time registration: `inventory` / `linkme` for plugin/command registries without runtime scanning.

### Dependency diet
- `cargo tree -e features -d` (duplicates), `cargo tree -i <crate>` (who pulls it), `cargo machete`/`cargo udeps` (unused), `cargo bloat`, `cargo llvm-lines`.
- Disable default features: `reqwest = { version = "...", default-features = false, features = ["rustls-tls", "json"] }`.
- Replace heavy crates where tiny alternatives exist and you only need 5%: `ureq` vs reqwest for sync calls; `lexopt` vs clap for trivial CLIs; `miniz_oxide`; `fastrand` vs `rand`; `time` vs `chrono` (check needs).
- Avoid tokio entirely for CLIs/tools without real concurrent I/O. If needed, `tokio` with only required features (`rt`, `macros`, `net`…), and `current_thread` runtime for small tools (faster start, less memory).
- Proc-macro-heavy deps (serde derive, clap derive, sqlx macros) cost compile time not runtime — acceptable; but huge generic expansion hurts binary size.

### Linking and build speed
- Linux: `mold` (`.cargo/config.toml`: `[target.x86_64-unknown-linux-gnu] linker="clang" rustflags=["-C","link-arg=-fuse-ld=mold"]`). Windows: `lld-link` (`rust-lld`) often faster than MSVC link. macOS: default is fine.
- `sccache` for CI/local compile caching; `cargo-chef` for Docker; Cranelift backend (`-Zcodegen-backend=cranelift`, nightly) for faster debug builds.
- Static CRT on Windows (`-C target-feature=+crt-static`) removes the VC++ redistributable dependency and avoids DLL loading time.
- Linux portable: `x86_64-unknown-linux-musl` (check allocator perf; musl's default allocator is slow → use `mimalloc`).

### PGO / BOLT (last 5–15%)
1. `cargo install cargo-pgo`.
2. `cargo pgo build` → run representative workload (real user flows, not a synthetic loop) → `cargo pgo optimize`.
3. BOLT (Linux): `cargo pgo bolt build --with-pgo`. Re-measure; keep only if gain is real. Rebuild PGO data when code changes materially.

### Desktop / WebView specifics
- **Tauri**: startup cost is mostly WebView2/WebKit creation + your frontend bundle. Show a lightweight splash/skeleton immediately; code-split the frontend; defer `invoke` calls until after first paint; keep initial IPC payloads small; use `window` `visible: false` then show when ready to avoid white flash; WebView2 runtime: use Evergreen bootstrapper or fixed-version only if you need pinned behavior (size cost).
- **egui/iced/Slint**: avoid loading fonts you don't use; precompute layout-heavy lists lazily (virtualized lists); enable only needed `wgpu` backends; fallback renderer (glow/software) for weak GPUs.
- **Electron → Rust migration reality check**: biggest wins come from removing Node/Chromium startup, bundling less JS, and doing init work off the UI thread — Rust alone doesn't remove a heavy frontend.
- GPU/driver init can be the largest single chunk on old PCs; log it separately.

### WASM
`wasm-pack build --release`, `wasm-opt -O3` (or `-Oz`), `lto`, `opt-level="z"`, avoid `format!`/`std::fmt` heavy code and big deps (regex, chrono), `console_error_panic_hook` only in dev, stream-compile with `WebAssembly.instantiateStreaming`, serve with `Content-Type: application/wasm` + brotli, split into modules, lazy-load heavy ones.

### Checklist (copy into PR)
- [ ] Baseline numbers recorded (cold + warm)
- [ ] No network/DB/disk-heavy work before first paint
- [ ] Runtime is `current_thread` or absent if not needed
- [ ] Default features pruned, duplicates removed
- [ ] LTO + codegen-units=1 + panic=abort + strip in release
- [ ] Heavy statics are lazy
- [ ] Signed binary tested with AV on (Windows)
- [ ] After numbers recorded; regression test/benchmark added

---

## Source: `rust-lang-force/references/migration.md`

## Migration recipes

### Contents
- Universal method (strangler pattern)
- A Web backend · B Desktop · C Mobile · D CLI · E Windows system tools · F Hot loops in Python/JS · G Rewrite-vs-keep decision

### Universal method: strangler pattern
1. **Find the boundary.** A function/endpoint/module with clear inputs and outputs.
2. **Freeze behavior with tests.** Golden files, contract tests, or recorded requests against the old implementation.
3. **Implement in Rust behind the same interface.**
4. **Shadow-run.** Run both, compare outputs, log diffs (do not serve Rust result yet).
5. **Switch gradually** with a feature flag / percentage rollout / config switch.
6. **Delete the old code** only after the baseline win is confirmed and a rollback path existed for a while.

Exit criterion for every slice: *same behavior, measurably better number*. If not better, stop and diagnose.

### A. Web backend (Node / Python / PHP / Ruby / Go)
- Where Rust wins: CPU-heavy handlers (parsing, image/video, crypto, compression, search), high-concurrency gateways, memory-bound services.
- Where it won't: DB-bound CRUD. Check query plans/indexes first.
- Stack: `axum` + `tokio` + `sqlx` + `serde` + `tower-http` + `tracing` + `thiserror`/`anyhow`.
- Interface options: HTTP/JSON (simplest), gRPC (`tonic`), message queue (`lapin` for RabbitMQ, `rdkafka`, NATS `async-nats`), shared DB.
- Order: 1) hottest endpoint, 2) auth/rate-limit/gateway layer, 3) background workers, 4) the rest only if justified.
- Config: `figment` or `config` + env vars; secrets never in the repo.
- Observability from day one: `tracing` + `tracing-subscriber` + OpenTelemetry (`tracing-opentelemetry`), `/health` and `/metrics` (`metrics` + `metrics-exporter-prometheus`).
- Deployment: static musl build or distroless/scratch container; single binary. Check TLS: `rustls` avoids OpenSSL linking pain.

### B. Desktop apps
| Option | Use when | Trade-off |
|---|---|---|
| **Tauri 2** | Existing web UI, want small installer and low RAM vs Electron | Uses the OS WebView (WebView2 on Windows, WKWebView, WebKitGTK) → rendering differs per OS; Linux WebKitGTK can lag |
| **Tauri + sidecar** | Heavy logic in Rust, UI in React/Svelte/Solid | IPC overhead; keep payloads small, use binary/`tauri::ipc::Channel` for streams |
| **CEF-based** (`cef-rs`, `tauri-runtime-cef` experiments) | Need identical Chromium rendering everywhere | Big binary (~100–200 MB), but consistent; verify maturity before committing |
| **egui / eframe** | Tools, dashboards, internal apps, fast iteration | Immediate mode; accessibility and native look limited |
| **iced** | Declarative Elm-style apps | Smaller ecosystem; API changes |
| **Slint** | Embedded + desktop, designer-friendly markup | Licensing: check GPL/commercial/royalty-free terms for your use |
| **Dioxus** | React-like DX, desktop+web+mobile | Younger; check current maturity |
| **GPUI** | Max performance, editor-class UI | Sparse docs; study Zed source; API unstable |
| **wgpu + custom** | Games, visualizers | You build widgets yourself |

Migration from Electron: keep renderer code, replace `main` process logic and Node APIs with Tauri commands; move file/system/crypto work into Rust; remove bundled Node modules. Typical wins: installer size, RAM, startup. Verify with your own baseline.

### C. Mobile
- **Shared core**: write business logic in Rust, expose to Swift/Kotlin via **UniFFI** (Mozilla; used in Firefox mobile). Keep UI native.
- Flutter: `flutter_rust_bridge`. React Native: `uniffi-bindgen-react-native` or JSI via `cxx`/`jni` — check current status.
- Build targets: `aarch64-linux-android`, `aarch64-apple-ios`, `aarch64-apple-ios-sim`; use `cargo-ndk` for Android, XCFramework for iOS.
- Keep FFI surface narrow: coarse-grained calls, no chatty per-field calls.

### D. CLI tools / scripts
- `clap` (derive), `anyhow`, `indicatif` (progress), `console`/`owo-colors`, `walkdir`/`ignore` (fast traversal), `rayon` for parallelism.
- Skip tokio unless you do real network concurrency → faster startup, smaller binary.
- Distribute with `cargo-dist` (installers + GitHub releases) and `cross` for cross-compiling.

### E. Windows system tools (optimizers, updaters, utilities)
- `windows` crate (official Microsoft bindings) for Win32/WinRT; `windows-sys` for lean raw bindings.
- Services: `windows-service`. Registry: `winreg`. Process/system info: `sysinfo`. WMI: `wmi`.
- Elevation and signing: embed a manifest (`embed-resource`/`winres`), sign with a real code-signing cert; unsigned tools trigger SmartScreen/AV false positives.
- Kernel drivers: `windows-drivers-rs` (Microsoft) is experimental; requires WDK; test only in VMs; any driver needs signing to load on modern Windows.
- Keep dangerous operations (registry, services, drivers) behind a small audited module with dry-run and rollback support.

### F. Hot loops inside Python / JS
- Python: **PyO3 + maturin** → native module, `pip install` friendly. Release the GIL for CPU work (`py.allow_threads`).
- Node: **napi-rs**. Browser/Node: **wasm-bindgen** (+ `wasm-opt`). Measure FFI/serialization cost; tiny calls can be slower than JS.
- Data: pass bytes/arrays (Arrow, `numpy` buffer) not per-element objects.

### G. Rewrite or keep? Decision checklist
Rewrite a part in Rust if **≥ 2** are true:
- Profiler shows CPU/memory hot spot in that part.
- Needs predictable latency (no GC pauses).
- Needs a single small binary / no runtime install.
- Memory safety matters (parsers, network input, crypto).
- Part is stable and well-specified (cheap to test against old behavior).

Keep as is if: requirements still changing weekly, the team can't maintain Rust yet, or the bottleneck is I/O outside your code.

---

## Source: `rust-lang-force/references/crates.md`

## Crate catalog (verify versions on crates.io / docs.rs)

### Contents
Async & networking · Web · Data · Serialization · CLI · Errors · Concurrency · Desktop UI · Mobile · WASM · Windows/system · Crypto & security · Games & graphics · Observability · Testing & bench · Tooling

### Async & networking
| Need | Pick | Alternative / note |
|---|---|---|
| Async runtime | `tokio` | `smol`, `async-std` (less ecosystem); `glommio`/`monoio` (io_uring, Linux, thread-per-core) |
| HTTP client | `reqwest` (rustls feature) | `ureq` (sync, tiny), `hyper` direct |
| HTTP server core | `hyper` | usually via axum |
| gRPC | `tonic` + `prost` | |
| WebSocket | `tokio-tungstenite` | axum has built-in ws |
| QUIC/HTTP3 | `quinn` | |
| TLS | `rustls` | avoid OpenSSL unless required |
| Middleware | `tower`, `tower-http` | timeouts, rate limit, compression, CORS |
| DNS/Net utils | `socket2`, `mio` | low level |

### Web frameworks
- **axum** — default for new APIs (tokio/tower based).
- **actix-web** — mature, very fast, own runtime wrapper.
- **poem**, **salvo** — lighter alternatives.
- Full-stack Rust web: **Leptos** (fine-grained reactive, SSR+hydrate), **Dioxus**, **Yew**.
- Templating: `askama` (compile-time), `maud`, `minijinja`.
- Auth building blocks: `argon2` (password hashing), `jsonwebtoken`, `oauth2`, `tower-sessions`, `axum-login`.

### Data layer
| Need | Pick | Note |
|---|---|---|
| SQL, async | `sqlx` | compile-time checked queries (`query!`) need DB at build or offline `.sqlx` data |
| ORM | `diesel` (sync, strongest typing), `sea-orm` (async) | ORM only when it saves real time |
| Embedded SQL | `rusqlite` (sync), `libsql` | SQLite is excellent for desktop/local apps |
| Embedded KV | `redb` (pure Rust), `sled` (unmaintained-ish, avoid for new), `rocksdb` (heavy), `fjall` | |
| Redis | `redis`, `deadpool-redis`, `fred` | |
| Migrations | `sqlx migrate`, `refinery`, `diesel_cli` | |
| Search | `tantivy` (Lucene-like), `meilisearch` (service) | |
| Analytics | `duckdb` crate, `polars`, `arrow`, `datafusion` | |
| Pooling | `deadpool`, `bb8`, `r2d2` | |

### Serialization
- `serde` (+ `serde_json`) — universal. `simd-json` / `sonic-rs` if JSON parsing is a proven bottleneck.
- Binary: `postcard` (compact, no_std), `bincode` (note: v2 API changed), `rkyv` (zero-copy, more complex), `prost` (protobuf), `flatbuffers`, `capnp`.
- Config files: `toml`, `serde_yaml` alternatives (`serde_yml`), `ron`.
- Validation: `validator`, `garde`.

### CLI
`clap` (derive), `argh` (tiny), `indicatif`, `dialoguer`, `ratatui` (TUI) + `crossterm`, `owo-colors`, `directories` (config paths), `self_update`.

### Errors
- Libraries: `thiserror`. Apps: `anyhow` or `eyre`/`color-eyre`. Diagnostics: `miette`.
- Never `unwrap()` on external input; use `?` and typed errors at module boundaries.

### Concurrency & performance primitives
`rayon` (data parallelism), `crossbeam` (channels, epoch, scoped threads), `flume` (fast channels), `dashmap` (concurrent map), `parking_lot` (locks; std locks are now decent — measure), `arc-swap` (read-mostly shared config), `smallvec`/`arrayvec`/`tinyvec` (stack small vectors), `bumpalo` (arena), `mimalloc` / `tikv-jemallocator` (allocators), `ahash`/`rustc-hash`/`foldhash` (faster hashers for non-adversarial keys), `memchr`, `bytes`, `compact_str`, `ecow`, `once_cell`/`std::sync::OnceLock`/`LazyLock`, `bitflags`, `indexmap`, `hashbrown`.

### Desktop UI
Tauri 2, egui/eframe, iced, Slint, Dioxus Desktop, GPUI, `wgpu` + `winit` (custom), `rfd` (native dialogs), `tray-icon`, `muda` (menus), `notify` (file watching), `arboard` (clipboard), `global-hotkey`.

### Mobile
`uniffi`, `flutter_rust_bridge`, `cargo-ndk`, `jni`, `objc2`, Tauri 2 mobile (beta-level maturity: verify).

### WASM / frontend
`wasm-bindgen`, `web-sys`, `js-sys`, `wasm-pack`, `trunk`, `wasm-opt` (binaryen), `gloo`, `serde-wasm-bindgen`, Leptos, Dioxus, Yew.

### Windows / system
`windows`, `windows-sys`, `windows-service`, `winreg`, `sysinfo`, `wmi`, `ntapi`, `windows-drivers-rs` (experimental), `winres`/`embed-resource`, `libloading`, `retour` (detours; security-sensitive use only), `notify`, `trayicon`.
Linux/mac: `nix`, `libc`, `core-foundation`, `objc2`, `zbus` (D-Bus).

### Crypto & security
`ring`, `rustcrypto` family (`aes-gcm`, `chacha20poly1305`, `sha2`, `blake3`, `ed25519-dalek`, `x25519-dalek`), `argon2`, `rustls`, `zeroize` (wipe secrets), `secrecy`, `subtle` (constant time), `cargo-audit`, `cargo-deny`, `cargo-vet`.
Rule: never roll your own crypto; use high-level AEAD APIs.

### Games & graphics
`bevy` (ECS engine, fast-moving API), `wgpu`, `winit`, `glam`, `rapier` (physics), `kira`/`rodio` (audio), `macroquad` (simple), `fyrox`, `egui` for tools.

### Observability
`tracing`, `tracing-subscriber`, `tracing-appender`, `tracing-opentelemetry`, `metrics`, `sentry`, `console-subscriber` (tokio-console).

### Testing & benchmarking
`criterion` or `divan` (benchmarks), `proptest` / `quickcheck`, `insta` (snapshots), `mockall`, `wiremock`, `tokio::test`, `cargo-nextest`, `cargo-llvm-cov`, `cargo-fuzz`, `loom` (concurrency model checking), `miri` (UB detection).

### Tooling
`cargo-watch`/`bacon`, `cargo-edit` (add/rm now in cargo), `cargo-udeps`, `cargo-machete` (unused deps), `cargo-bloat`, `cargo-llvm-lines`, `cargo-geiger`, `cargo-expand`, `cargo-dist`, `cross`, `sccache`, `mold`/`lld`, `cargo-chef` (Docker caching), `just`.

---

## Source: `rust-lang-force/references/learning.md`

## Learning path, resources, practice

### Contents
Order of skills · Time plan · Free resources · Books · Video · Practice projects · Communities · Habits · Common beginner walls

### Skills in priority order
1. **Ownership, borrowing, lifetimes** — the core mental model. Draw who owns what; read compiler errors fully (they are good).
2. **Structs, enums, pattern matching, `Option`/`Result`** — Rust control flow is data-driven.
3. **Traits & generics** — static dispatch, trait objects, `impl Trait`, common std traits (`From`, `Display`, `Iterator`, `Default`, `Clone`, `Drop`).
4. **Collections & iterators** — `Vec`, `HashMap`, `BTreeMap`, iterator adapters; avoid manual index loops.
5. **Error handling** — `?`, `thiserror`, `anyhow`.
6. **Modules, crates, Cargo, workspaces, features.**
7. **Smart pointers & interior mutability** — `Box`, `Rc`, `Arc`, `RefCell`, `Mutex`, `RwLock`, atomics.
8. **Concurrency** — threads, channels, `Send`/`Sync`, then async/await + tokio.
9. **Testing, benchmarking, profiling** — `cargo test`, `criterion`, `flamegraph`/`samply`.
10. **Unsafe & FFI** — only after the above; Rustonomicon, `miri`.
11. **Macros** — `macro_rules!` basics; proc-macros later.
12. **Domain stack** — pick one: web (axum+sqlx), desktop (Tauri/egui), systems (windows crate), embedded (embassy), games (Bevy).

### Suggested time plan (part-time, ~1–2 h/day)
- Weeks 1–2: Rust Book ch. 1–10 + Rustlings (ownership, enums, traits). Build a CLI (todo/notes) with `clap`.
- Weeks 3–4: Book ch. 11–17 (tests, iterators, smart pointers, concurrency). Build a file-search or log-analyzer CLI with `rayon`.
- Weeks 5–6: async + tokio, `axum`, `sqlx`. Build a small REST API with auth + SQLite/Postgres.
- Weeks 7–8: Profile and optimize something you built; add benchmarks; try Tauri/egui app **or** migrate one hot function from your existing project (strangler slice).
Rule: every week ships something runnable. Reading without building does not stick.

### Free resources
- The Rust Programming Language ("the Book") — https://doc.rust-lang.org/book/
- Rust by Example — https://doc.rust-lang.org/rust-by-example/
- Rustlings (interactive exercises) — https://github.com/rust-lang/rustlings
- Comprehensive Rust (Google course) — https://google.github.io/comprehensive-rust/
- Standard library docs — https://doc.rust-lang.org/std/
- Cargo Book — https://doc.rust-lang.org/cargo/
- Rust API Guidelines — https://rust-lang.github.io/api-guidelines/
- The Rustonomicon (unsafe) — https://doc.rust-lang.org/nomicon/
- Rust Performance Book (Nicholas Nethercote) — https://nnethercote.github.io/perf-book/
- Async Book — https://rust-lang.github.io/async-book/
- Tokio tutorial — https://tokio.rs/tokio/tutorial
- Tauri docs — https://tauri.app/
- Too Many Lists (linked lists, deep ownership) — https://rust-unofficial.github.io/too-many-lists/
- Rust Design Patterns — https://rust-unofficial.github.io/patterns/
- Rust Cookbook — https://rust-lang-nursery.github.io/rust-cookbook/
- docs.rs, lib.rs, crates.io — always check docs and recent releases there.
- Exercism Rust track — https://exercism.org/tracks/rust

### Books
- *Rust for Rustaceans* — Jon Gjengset (intermediate bridge).
- *Zero To Production In Rust* — Luca Palmieri (backend with real CI/deploy).
- *Programming Rust* (O'Reilly, 2nd ed.) — Blandy, Orendorff, Tindall.
- *Rust Atomics and Locks* — Mara Bos (free online; concurrency internals).
- *Command-Line Rust* — Ken Youens-Clark (practical CLIs).
- *Rust in Action* — Tim McNamara (systems flavor).

### Video
- Jon Gjengset — "Crust of Rust" (deep dives), "Decrusting" series.
- Let's Get Rusty, No Boilerplate (short concept videos), Chris Biscardi (Bevy/async), Tsoding (systems/Rust sessions).
- Conferences: RustConf, RustFest, Rust Nation talks on YouTube.

### Practice projects (ordered by difficulty; each exercises something specific)
1. CLI notes/todo (`clap`, `serde`, files)
2. Parallel grep clone (`ignore`, `rayon`, `memchr`)
3. Log analyzer with streaming parsing (`BufRead`, `regex`)
4. REST API with auth and DB (`axum`, `sqlx`, `argon2`, `tracing`)
5. Desktop utility (`egui` or `Tauri`) — settings, tray, file watching
6. Windows system tool (`windows` crate: processes, services, registry read-only first)
7. Tiny interpreter/VM (enums, pattern matching, parsing — `logos`/`nom`/`chumsky`)
8. Key-value store with WAL (I/O, durability, testing with fuzz)
9. Async chat server (tokio, channels, backpressure)
10. Real migration slice from your own project, with before/after benchmarks

### Communities
- users.rust-lang.org (official forum) · r/rust · Rust Community Discord · Rust Zulip (rust-lang.zulipchat.com) · This Week in Rust (newsletter) · Turkish Rust community groups (search Discord/Telegram for "Rust Türkiye").

### Habits that speed learning
- Read compiler errors top to bottom; `rustc --explain E0XXX`.
- Run `cargo clippy` always; understand each lint.
- Read other people's small crates' source (ripgrep, fd, bat, axum examples, Zed for GPUI).
- Write tests for every bug; benchmark before optimizing.
- Keep a "Rust snippets" notes file of patterns you reuse.

### Common beginner walls and exits
| Wall | Exit |
|---|---|
| "Borrow checker hates me" | Restructure: split struct borrows, use indices, return owned data at boundaries, clone consciously in non-hot code |
| Lifetimes in structs | Prefer owning types first; add lifetimes when profiling shows allocation cost |
| Async confusion | Learn sync threads+channels first; async only for I/O concurrency |
| Trait object vs generic | Generics for hot paths, `dyn` for plugin/wiring boundaries |
| Slow compile | `mold`/`lld`, fewer deps, workspace split, `cargo check` in loop |
| Which crate? | Pick the most-downloaded maintained one; check recent commits; read its examples |
