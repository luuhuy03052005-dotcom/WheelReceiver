# Project Guidelines: LAN Racing Wheel

## Website planning and agent execution contract

The website plan was approved on 2026-12-09. Approval covers the plan, not implementation: the current instruction is to save planning documents only. Do not scaffold, install dependencies, build the website, or deploy it until the user explicitly requests implementation. A later implementation request authorizes the agreed scope without re-asking for plan approval.

Before any website work, read these files in order:

1. [docs/website/PLAN.md](docs/website/PLAN.md) — approved scope, architecture, WEB-* business rules, deferred decisions.
2. [docs/website/TASKS.md](docs/website/TASKS.md) — ordered work packages W01–W07 and completion evidence.
3. [docs/website/ACCEPTANCE.md](docs/website/ACCEPTANCE.md) — test cases AC-01–AC-20 and reporting requirements.

These files are the repository execution reference for the website. The older `docs/WheelReceiver_Website_Design_Kit/` is reference material only; do not inherit conflicting marketing copy or old download assumptions. Existing Receiver invariants below remain mandatory. If requirements conflict in a way that changes behavior, explain the conflict and resolve it before dependent work; do not silently rewrite the rules. Update affected planning documents when the user changes scope.

- First release: React + Tailwind landing page (strict 3-color palette: Warm White `#FAF9F6/#FFFFFF`, Obsidian `#0E1015`, Mint `#00B86B`), Node.js read-only public API + `POST /api/guide-chat` (optional Gemini API via server `GEMINI_API_KEY` with local verified guide fallback), storytelling showcase, and expanded 9-chapter Setup Guide & FAQ + floating per-game Chatbot assistant. No account, database, payment, licensing, or real driving connection.
- No 3D WebGL / Three.js runtime simulation (removed per user scope update on 2026-12-09). Guide library parameters, driver instructions, and tips must reflect verified codebase behavior only — never invent latency numbers, game compatibility guarantees, or unverified claims.
- Trial/monthly/year cards must say “Sắp ra mắt”; do not invent prices, trial durations, benefits, testimonials, latency claims, or compatibility evidence.
- Keep direct downloads disabled until approved release metadata and the actual installer are verified. Updater metadata alone is not website approval; stale snapshots or API errors must not enable a download.
- Isolate the proposed `apps/website/` from the LAN Gateway, Receiver, bridge, protocol, and existing controller deployment. Do not expose pairing or control APIs publicly, or replace the root PWA routing for the landing page.
- Inspect current source and git status before editing; preserve unrelated user changes. Implement tasks in dependency order once authorized. Resolve routine implementation details independently within scope.
- Check off tasks only with evidence from the mapped acceptance criteria. Report pass/fail/not run, browser/device, commands, logs, and screenshots. A successful build does not prove correct UI or interactions; emulation does not prove physical game/hardware compatibility.
- Do not create paid infrastructure without authorization. Preserve the distinction between preview, production, verified download, and unverified release.

## Invariants
- Allow at most one active controller session per Receiver (`BR-CON-01`).
- Start every new or reconnected session at neutral state (`BR-CON-04`).
- Neutralize steering, triggers, and buttons within 150 ms of missing valid input (`BR-SAFE-01`).
- Enforce the watchdog inside the C# bridge even if Node also has one (`BR-SAFE-03`).
- Treat analog data as latest-state-wins and button taps as latched edge events (`BR-STATE-01`, `BR-STATE-02`).
- Clamp steering to `[-32768, 32767]` and triggers to `[0, 255]` (`BR-STR-02`, `BR-PED-01`).
- Reject unsupported versions and packets whose length is not exactly 8 bytes (`BR-SEC-05`).
- Use explicit little-endian reads and writes for multi-byte fields.
- Protocol v1 state remains `0x11`; exact 8-byte extension types `0x12`/`0x13` stage clutch and auxiliary controls for the matching state sequence. IPC-only `0x14`/`0x15` configure bindings/output, and `0x1f` resets the session. Never accept IPC configuration from a controller binary frame. See `docs/PROTOCOL.md`.
- Release clutch and shift state on MT → AT transition (`BR-MODE-03`).
- Keep pairing mandatory and prevent silent takeover by a second device (`BR-SEC-01`, `BR-SEC-03`).

---

## Project Architecture & Memory (`v1.0.3`)

### 1. Monorepo Structure
- **Phone Controller Web / PWA (`apps/controller-web/public/`)**: Touch wheel, pedals, AT/MT/MTC/H-shifter, customizable HUD layout (`src/app.js`, `src/layout-editor.js`, `src/settings.js`), streams 8-byte binary frames over WebSocket (`/ws`). Also deployable as static files via `vercel.json`.
- **Shared Packages (`packages/*`)**:
  - `packages/protocol/src/index.js`: 8-byte binary frame encoders/decoders (`0x11`–`0x15`, `0x1f`), `BUTTONS`, `GEAR_MODES`, `compareSequence`, `validInputFrame`, `configFrames`.
  - `packages/control-math/src/index.js`: `normalizeSteering`, `normalizePedal`, `AutoCenterSpring`, `TransmissionController`.
  - `packages/profiles/src/index.js` & `input-state.js`: 64 semantic `ACTIONS`, 7 `GAMES` (`generic`, `forza`, `beamng`, `ets2`, `ats`, `assetto`, `dirt`), `DEFAULT_KEYS`, `resolveVJoyButton`, `resolveActionRoute`, `supportsAction`, `detectGame`, `InputState` (multi-source hold + 60ms/50ms pulse state machine).
- **Node.js Gateway & CLI (`apps/gateway/src/`, `apps/receiver/src/index.js`)**:
  - `index.js` (`createGatewayServer`): Express API (`/api/status`, `/api/layout`, `/api/pairing/generate`), WebSocket `/ws`, frame coherence, neutral gate, focus-loss pause, `140ms` watchdog neutralization + `5s` timeout pause, layout/profile sync (`layouts.json` atomic writes).
  - `pairing.js` (`PairingManager`): 6-digit single-use nonce (`120s` TTL) -> 64-hex token stored as SHA-256 hash in `devices.json`.
  - `runtime.js` (`RuntimeManager`) + `discover.ps1`: 1s process/foreground scanner (extracts UWP child PID under `ApplicationFrameHost`), switches auto-profile after 2 stable observations (`stable >= 2`), attaches same-game focus quietly via lightweight `0x15 byte[2]=1`, persists `profiles.json` atomically, ranks USB tethering adapters first.
  - `pipe-client.js` (`PipeClient`): Named Pipe `\\.\pipe\lan_racing_wheel_ipc`, bounded backpressure queue (`MAX_QUEUE_ITEMS=16`, `MAX_QUEUE_BYTES=4096`, `MAX_AGE_MS=100`), preserves 50ms pulse release gaps, coalesces continuous state.
- **Electron Desktop App (`apps/desktop/`)**:
  - `main.js`, `preload.cjs`, `renderer/index.html`, `renderer/app.js`.
  - `port-manager.js`: Fixed port `32178` (`RECEIVER_PORT`); only cleans up stale Wheel Receiver processes (`isManagedReceiverProcess`), never kills unrelated processes.
  - `driver-manager.js` & `installer.nsh`: Detects/installs `ViGEmBus` & `vJoy` (Device 1: axes `X, Y, Z, Rx`, `70` buttons via `vJoyConfig.exe`), runs NSIS driver setup page (skipped on silent `/S` auto-updates via `${IfNot} ${Silent}`).
  - `wifi-manager.js`: Manages Windows WLAN interfaces/profiles via `netsh wlan`.
  - `update-manager.js` & `update-config.json` & `electron-builder.json`: Generic `electron-updater` feed on Cloudflare R2 (`https://pub-956c9c9becda4816a06b655b111ccf21.r2.dev`) with `manifest.json` + Forced Update Gate (`mandatoryByDefault: true`, silent `quitAndInstall(true, true)`).
- **C# .NET 9 Windows Bridge (`apps/bridge/Bridge/`)**:
  - `Program.cs`, `Protocol/ControllerState.cs`, `Protocol/FrameAssembler.cs`.
  - `Watchdog/WatchdogTimer.cs`: Independent `Stopwatch`-based timer (`DefaultTimeoutMs = 150`, deadline `136ms`, polled every `4ms`).
  - `Ipc/NamedPipeServer.cs`: Handles `0x1f`, `0x15` (`byte[2]==1` PID-only update without reset; `byte[2]==0` backend configure), `0x14` (64 bindings, resets watchdog only on index `0` or active watchdog), and staged `0x12`/`0x13`+`0x11` snapshots.
  - `Adapters/RoutedGamepadAdapter.cs`: Owns single active analog backend (`ViGEmGamepadAdapter` or `VJoyGamepadAdapter`) + foreground-PID-gated `WindowsKeyboardSender` (`SendInput` scan codes) + `WindowsForegroundProvider` (supports UWP `ApplicationFrameHost` child PIDs). Strips keyboard-bound actions (`_keys[i] != 0`) from virtual gamepad/vJoy output to prevent double triggers (`BR-OUT-01`).
  - `Adapters/NativeVJoyController.cs` & `VJoyGamepadAdapter.cs`: Dynamically loads PC's `C:\Program Files\vJoy\<arch>\vJoyInterface.dll` first via `NativeLibrary.TryLoad` before bundled fallback; pushes 4 axes + up to 128 buttons atomically via `UpdateVJD` (`JOYSTICK_POSITION_V2`) with `250ms` keepalive refresh.

### 2. Wire Protocol Quick Reference
- **`0x11` (State, WS & IPC)**: `[0]=0x11`, `[1]=seq`, `[2..3]=buttons (uint16 LE)`, `[4..5]=steering (int16 LE)`, `[6]=brake`, `[7]=throttle`.
- **`0x12` (`EXT_A`, WS & IPC)**: `[0]=0x12`, `[1]=seq`, `[2]=clutch (0..255)`, `[3]=gearMode (1=AT,2=MT,3=MTC,4=H)`, `[4..7]=ext bits 0..31 (uint32 LE)`.
- **`0x13` (`EXT_B`, WS & IPC)**: `[0]=0x13`, `[1]=seq`, `[2..5]=ext bits 32..63 (uint32 LE)`, `[6..7]=0x0000`.
- **`0x14` / `0x15` / `0x1f` (Local Named Pipe IPC ONLY)**: Rejected if received from WebSocket. `0x14` binds 64 actions (`byte[1]=0..63`, `byte[2]=VK`), `0x15` sets backend (`1=xinput, 2=vjoy`) & `TargetPid` (`bytes 4..7`), `0x1f` resets session.
- **Primary `BUTTONS` masks**: `DPAD_UP=0x0001` (Park), `DPAD_DOWN=0x0002` (Reverse), `DPAD_LEFT=0x0004` (Neutral), `DPAD_RIGHT=0x0008` (Drive), `CLUTCH/LB=0x0100`, `CAMERA/RB=0x0200`, `HANDBRAKE/A=0x1000`, `SHIFT_UP/B=0x2000`, `SHIFT_DOWN/X=0x4000`, `NITRO/Y=0x8000`.

### 3. Build, Test & Release Commands
- **JS tests (`147` tests)**: `npm test`
- **C# Bridge tests (`30` tests)**: `dotnet test apps/bridge/Bridge.Tests/Bridge.Tests.csproj`
- **Publish Bridge (`win-x64`)**: `npm run build:bridge` (`apps/bridge/publish/`)
- **Bundle Electron main**: `npm run build:bundle` (`--external:electron --external:electron-updater`)
- **Build Windows NSIS installer**: `npm run build:desktop` (or `npx electron-builder --win nsis --config apps/desktop/electron-builder.json --publish never`)
- **Prepare R2 upload files (`dist/release-upload/`)**: `npm run release:prepare -- --mandatory --note "..."` (upload all 4 files to root of Cloudflare R2 bucket `wheel-receiver-updates`; set `Cache-Control: no-cache` on `latest.yml` and `manifest.json`).

### 4. Critical Engineering Gotchas (Do Not Regress)
1. **vJoy DLL ABI mismatch**: `CoreDX.vJoy.Wrapper`'s bundled `v2.1.8` DLL silently fails writes against `vJoy 2.2.x` kernel drivers; keep `NativeVJoyController` loading the host's `vJoyInterface.dll` first, use 32-bit `ref int` for `GetVJDAxisMax`, and use atomic `UpdateVJD` + `250ms` keepalive so newly launched games don't see default 50% (`32767`) pedals.
2. **Smooth low-jitter signal path**: Never broadcast `status` at high frequency or write `localStorage` during active driving; cache `_interfacesSignature` before running WMI network queries; keep `loop()` and rescue `heartbeatTimer` on the same `performance.now()` clock; ignore `<24px` viewport `resize` events on mobile; do not call `ResetToNeutral()` 64 times across `0x14` batches when watchdog is inactive.
3. **Portable layouts & Wi-Fi roaming**: Strip `receiverHost` from `layouts.json` payloads so switching Wi-Fi/USB adapters never restores a stale IP, and guard `customized: true` layouts against default overwrites.
4. **IEEE-754 spring boundary**: Compare `progress >= 1 - 1e-9` in `AutoCenterSpring.update()` so center return reaches exact `0°`.
