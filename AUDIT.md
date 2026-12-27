# Voxatelier — Deep Code Audit

**App:** KV6 & VXL Voxel Studio (React 19 + Three.js 0.187 + Vite 8 + Tailwind 4)
**Date:** 2026-12-26
**Method:** Structure mapped first (42 files, ~13,165 lines; `index.html` in the bundle is a ~1.4 MB built artifact, content omitted), then split into 48 subagent tasks in 3 waves of 16: (1) per-subsystem audit, (2) cross-cutting audit (tests, build, disposal, rerenders, settings drift, a11y, scaling…), (3) adversarial verification of the big claims + concrete redesign plans. Wave 1 alone produced ~250 raw findings; this report deduplicates them. Several headline claims were recomputed/traced by later waves; refuted or overstated claims are listed in §9 so you don't chase ghosts.
**Limitations:** Static audit + arithmetic + small logic reproductions by subagents. No runtime profiling on real hardware, no `node_modules`, so Three.js-internal behaviour (multisampled depth-texture resolve, bloom internals) and exact GPU memory are estimates. Anything marked "profile to confirm" needs a real device pass.

---

## Executive summary

The core is better than the surface. The mesher's greedy/AO logic, the DDA raycast basics, demand-driven render loop, worker transferables, and parser bounds-checking mostly hold up under adversarial re-checking (§9). The problems cluster in five places:

1. **No budgets anywhere.** Export, file intake, meshing, lights, players, and post-processing all scale until the tab dies. A square-ish 16K export asks for a 900 MiB canvas; a 1.5 MiB crafted VXL asks for ~33M quads / multi-GB; a 4.2 MiB KV6 header makes the mesher scan ~25.8B cells. These are the only true P0s, and they are all the same bug: no cap, no preflight, no cancel.
2. **You pay for post-processing and shadows even when they're off or invisible.** Hardware GL always runs the EffectComposer (so canvas MSAA never reaches the scene — edges alias), always allocates both composer targets + depth textures + bloom/god-ray targets (~190–310 MiB at DPR 2), and maintains a 4096² shadow map that the four live shader materials never sample. In default VXL view that shadow map is rebuilt for essentially no visible consumer.
3. **Fragment cost is brute-force.** Every model fragment fetches every voxel light (512 lights ≈ 1–2B fetches/frame), up to 4 shadow lights run a voxel DDA per fragment, volumetric clouds do 160 hashes/fragment, god-ray composite is a full-res 25-tap pass. None of it is tiered by GPU, DPR, or screen coverage.
4. **Slider ticks fan out to everything.** No `memo` anywhere; one settings tick re-renders the whole tree (up to ~5,300 list elements with 512 lights/64 players open), re-runs full `syncSettings` (traversing up to 448 player meshes), double-sorts and re-uploads all lights, and — for team colour — remeshes 5–6 player parts including the hidden corpse, then rebuilds the shadow map for a colour change.
5. **Several controls lie.** Metalness does nothing (its only consumer is a dead PBR material). 4 of 40 settings (`fogMode`, `heightFog`, `showPedestal`, `orthographic`) have no UI at all. Flashlights are per-player in the UI but only the first enabled one renders. Post-FX controls stay enabled on software GL where no composer exists. "Reset render settings" also deletes all lights and players. Loading a KV6 overwrites your custom sky with black and poisons the next VXL. And nothing persists: no undo, no autosave, no scene file — reload, drop-miss, or context-loss reload destroys the whole session (typical scene state is ~4.6 KB of JSON).

None of this needs a rewrite. §10 sequences it into phases; Phase 0 is mostly small, high-certainty fixes.

### Top findings at a glance

| Sev | Finding | Where |
|---|---|---|
| P0 | 16K export: long-edge cap only, no area cap → 15360² = 235.9 MP = 900 MiB canvas | `exportResolution.ts:1,17-42`, `VoxelViewport.tsx:2484` |
| P0 | Crafted/valid VXL checkerboard → ~33M quads, multi-GB mesher alloc, no quad budget | `mesher.ts:124-147,540-542` |
| P0 | Sparse KV6 huge volume → generic mesher scans 6× volume (~25.8B probes), worker hang | `mesher.ts:448-491`, `kv6Parser.ts:197-212` |
| P1 | No file-size cap; whole file read before validation; no progress/cancel/timeout | `App.tsx:278-314`, `worker.ts` |
| P1 | Composer always on (HW GL): MSAA lost, ~190–310 MiB RTs, studio pass never disabled | `VoxelViewport.tsx:320-328,1251-1290,1479` |
| P1 | 4096² shadow map, no live consumer in default VXL; slice mode rebuilds it every settings tick | `VoxelViewport.tsx:448-453,2220-2224`, `shaders.ts:1327-1345` |
| P1 | 512-light loop per fragment, no spatial culling, dead lights included | `shaders.ts:817-856`, `voxelLightTexture.ts:16-32` |
| P1 | 4 shadow lights × ≤218-step DDA per fragment; casters chosen by raw intensity only | `shaders.ts:775-856`, `voxelLightTexture.ts:4-6` |
| P1 | Clouds 160 hashes/fragment; god-ray composite full-res 25 taps + 50 exp/px | `shaders.ts:385-438,1543-1572` |
| P1 | Whole-tree rerender per slider tick; 512/64 lists unmemoized | `App.tsx:134,613-893`, `ControlSidebar.tsx:594,741` |
| P1 | Team-colour tick remeshes 5–6 parts incl. hidden corpse + shadow rebuild | `playerModel.ts:172-225`, `VoxelViewport.tsx:847,974` |
| P1 | Flashlight singleton: only first enabled renders; no occlusion (leaks through walls) | `VoxelViewport.tsx:1386`, `shaders.ts:872-893` |
| P1 | Slice picking fails through contiguous solid (the normal case); no cut cap (hollow ghost) | `gridRaycast.ts:149-179`, mesher/materials |
| P1 | Water detection: 1 border voxel invents/tints ocean, no Off switch | `vxlParser.ts:374-416` |
| P1 | KV6 load overwrites custom sky black, sticks to next VXL | `App.tsx:350-357` |
| P1 | Turntable tab blank + autoRotate stranded on VXL load | `ControlSidebar.tsx:352,372-375,456` |
| P1 | Reset silently deletes ≤512 lights + ≤64 players; no undo/persistence anywhere | `App.tsx:857-861` |
| P1 | Drop outside canvas navigates tab away, session lost | `VoxelViewport.tsx:2874-2892` (handlers only there) |
| P1 | No WebGL2 → blank app; software-GL silently disables ~10 features, controls stay live | `VoxelViewport.tsx:301-323,1251` |
| P1 | Metalness no-op; roughness dead in 2/4 modes; 4/40 settings unreachable | `shaders.ts:938-1080,1120,1194,1262`, `types.ts:69-86` |
| P1 | KV6 hover raycasts every triangle per pointermove (no BVH/throttle) | `VoxelViewport.tsx:1106` |
| P1 | Player picking ignores occlusion/slice/invisible parts; no `pointercancel` (stuck drag/orbit) | `VoxelViewport.tsx:1764-1770,1852-1861` |
| P1 | Mobile: sidebar covers ~84% of 360px screen incl. TopBar; canvas not keyboard/SR operable; 4px slider hit area | `App.tsx:97`, `VoxelViewport.tsx:2894`, `index.css:35,54` |
| P1 | Shader checker inverted (multi-letter identifiers never checked); nothing compiles GLSL | `scripts/check-shaders.py:118`, `dump-shaders.ts:49` |
| P1 | Inline-build validator passes JS/CSS-internal refs, then deletes `assets/` | `scripts/inline-build.mjs:36-49` |
| P1 | Tests: 49 tests, 58% of prod LOC in files no test imports; slice test masks the P1 above | test files, `gridRaycast.test.ts:55` |

---

## 1. Crash / OOM / hang — the missing-budgets problem

### 1.1 Export has no area budget [P0]
`computeUpscaledDimensions` caps only the long edge at 15360. Square viewport → 15360×15360 = 235.9 MP = **900 MiB RGBA canvas**, plus a second full-size canvas if pixelate is on. 15360×8640 is still 506 MiB. No browser-clamp check, no warning; failure mode varies (tab OOM, clamped/blank PNG). Verified by recomputation in waves 2–3.
Related export issues, all confirmed:
- **Nothing is locked during export** (`VoxelViewport.tsx:2499-2535,2709-2738`): orbit/settings/resize/file-load mid-tile corrupt tiles; toggling orthographic mid-export leaks tile `viewOffset` onto the old camera permanently (restore clears the new camera).
- **Tiled export silently drops post**: bloom/chromatic/tilt-shift absent, vignette approximated with wrong formula/order, pixelate block unscaled (at 8× upscale the effect nearly vanishes). TopBar's "~16MP approximate" note understates when this happens (also any upscale on software GL).
- **Single-pass eligibility checks wrong axes** (`exportResolution.ts:65-71`): width never vs `MAX_RENDERBUFFER_SIZE`, height never vs `MAX_TEXTURE_SIZE`, no `MAX_VIEWPORT_DIMS`. A 16.7 MP composer resize is a ~0.5 GB GPU transient (estimate) with context-loss risk and no tiled fallback.
- **GIF has no re-entrancy guard** (`:2573`); PNG guard returns a resolved promise when busy, so TopBar closes the menu as "success" with no file. Overlapping PNG+GIF corrupts tiles and can double-schedule the tick loop.
- **No progress/cancel**; HQ god-rays at export (full-res, 128 steps) make even native PNG explode in cost. Context loss/unmount mid-export produces silent blank files; `toBlob` can wedge export forever; unmount mid-export resurrects the render loop on a disposed renderer (`:2562-68`).
- GIF renders at full display resolution then downscales, quantizes 48 frames on the main thread, height uncapped, ignores free-cam (rotates around stale orbit target, `controls.update()` destroys free look on restore). Tile seams: MSAA fringe, god-ray dither resets per tile, composite filter clamps at tile edges. Restore logic: setup outside `try`, `finally` can mask errors and skip loop resume. Single-pass/tiled paths bypass `drawFrame`, so flashlight/beam/damping state can be stale in the export.

**Fix:** area cap (e.g. ≤64 MP default with explicit override warning), lock input during export (or snapshot all state incl. camera identity), propagate success/failure to TopBar, re-entrancy guard for both formats, progress + cancel, halo-tiled post parity or honest UI labelling. See §10 Phase 0/3.

### 1.2 Mesher has no quad/byte budget [P0/P1]
Valid compact geometry with many exposed differently-coloured/AO faces expands unboundedly. Wave-2 simulation: 1.5 MiB VXL checkerboard columns → ~33.8M quads (dirt colours never merge vertically); at ~184 B/quad retained that's ~5.8 GiB, with doubling growth reaching 67M-quad capacity. No controlled "model too complex" result — just allocation failure masked as "invalid file".
Also: VXL always preallocates 131,072-quad capacity (~23 MiB) even for tiny maps; growth zero-fills + copies five arrays; final `slice()` copies again while oversized buffers are live (~3× retained peak). Vertex format is 40 B/vertex (Float32 pos+normal+colour+AO); normals are axis-aligned, colours are bytes, AO has 4 levels — packing could roughly halve vertex payload (needs shader sRGB decode care + player-pivot constraints).

### 1.3 Sparse KV6 meshing scans volume, not voxels [P0/P1]
Generic path (`mesher.ts:448-491`) queries every cell in the bounding volume for all six face directions. A ~4.2 MiB KV6 header declaring 2048×1024×2047 with ~0 voxels passes the ~2³² volume check and causes ~25.8B hash probes. Wave 3 corrected "hours" to ~2–9 min desktop estimate — still a hang with no progress/cancel. Same shape, smaller: full-map VXL meshing scans slice areas regardless of face density (~100M slice-cell visits at 512×512×64 when slices contain faces; no exposed-face list / slice bbox).
**Fix:** occupied-iteration meshing for KV6 (one `forEachSolid` pass → exposed-face records → per-slice greedy merge), which deletes the volume cap's reason to exist. Interim: work budget + preflight.

### 1.4 Intake: no gates, no escape hatch [P1]
- `file.arrayBuffer()` before any size/header validation (`App.tsx:298`); extension-only format trust; trailing garbage ignored by both parsers; concurrent drops stack full buffers; old model retained during load.
- Worker per load, no progress (protocol resolves on first message, so progress would be mistaken for the result), no cancel UI (cancel plumbing exists internally), no timeout/watchdog, no `onmessageerror`, no main-thread fallback if inline/blob workers are blocked. Hung/OOM-killed worker = permanent spinner; loading overlay is `pointer-events-none`, Escape does nothing.
- Superseding a load is ordered wrong: previous worker not cancelled until replacement file is fully read; dropping an unsupported file doesn't supersede the in-flight load, so a stale error and a surprise model swap coexist. Multi-file drop is silent.
- Allocation amplification: thin dense KV6 12 KB → ~42 MB (dense chosen by volume ≤8,388,608 regardless of `numvoxs`; crafted 2048×2×2048 ≈ 32 MiB from ~16 KB); sparse path ~16–32 B/voxel with no absolute cap and a known-hash linear-probe DoS; VXL duplicate spans retain unbounded surface storage (only first 255/column reachable, retained for session).

### 1.5 GL failure modes [P1]
- **No WebGL2 = blank app.** Probe returning null/throwing is misread as "software GL" (`VoxelViewport.tsx:301-323`), then `new WebGLRenderer` throws uncaught in the init effect; no ErrorBoundary anywhere, bare root in `main.tsx:5`.
- **Software-GL detection is brittle** (throwaway WebGL2 context + renderer-string regex; masked `WEBGL_debug_renderer_info` → misclassified either way) and **silent**: AA, DPR, shadows, damping, RectArea lights, voxel-shadow atlas (warning actively cleared), flashlight beam, and the entire composer turn off, the flag never leaves the effect, and every sidebar control stays enabled. Even when detected, PMREM/RoomEnvironment generation still runs.
- **Context loss is cosmetic.** Overlay says "Reload or wait" with no button; loop/export/load not gated; export during loss downloads a blank canvas as success; restore only requests shadow rebuild + one render, with no explicit invalidation of composer/bloom/god-ray targets, PMREM, data textures, or fence/query state. Software-GL fence poll (`:1533-1547`) has no timeout/catch/context-loss exit — if it never signals, `isLoopRunning` latches and the viewport freezes until reload. Single `frameId` slot can lose scheduled callbacks when continuous loop starts over a pending one-shot.
- Render/tick/shader failures are console-only (per-frame logging, loop stops silently, no shader-error hook): frozen/black stage with "successful" blank exports.

---

## 2. GPU performance

### 2.1 Composer tax + lost MSAA [P1]
Non-software GL always renders through `EffectComposer`. Bloom disables at low strength and god-rays can disable, but `StudioPostShader` and `OutputPass` never disable — including when vignette/chromatic/pixelate/tilt-shift are all zero. Defaults (bloom 0.03, vignette 0.14) mean post is never identity by default, and bloom 0.03 still pays UnrealBloom's ~13 fullscreen draws for a near-invisible effect. Both composer targets get full-res `DepthTexture`s although god-rays are the apparent consumer (RT2 depth is never sampled). Estimates: ~190 MiB RT pair at 3840×2160, ~248–310 MiB total post+shadow at 1080p×DPR2 depending on container size (wave 3: fullscreen-container worst case; ~229 MiB at 1440×900 CSS×DPR2). Separately, `antialias:true` only multisamples the default framebuffer; composer target `samples` is 0, so **scene edges get no MSAA in normal mode** despite DPR up to 2. Single-pass, tiled, and software exports all disagree on AA.
**Fix:** tiered post (direct / composer-lite / full), lazy bloom/god-rays/depth, deliberate MSAA samples or SMAA/FXAA, bloom default 0 or CSS vignette so bypass can engage. Note: direct rendering needs the output transform in bank shaders or colours diverge between tiers.

### 2.2 Shadow map with no consumer [P1]
`min(4096, maxTextureSize)` on every non-software device regardless of GPU tier, viewport, or model (~64 MiB). The four live materials are custom `ShaderMaterial`s with no shadow-map sampling chunks, so `receiveShadow` on voxel/player meshes has no visual effect; in VXL mode the pedestal is hidden and god-rays (the other consumer) are off by default. Default VXL view can redraw the map plus ~384 player-part casters into 4096² for no visible result. Worse, `syncSettings` sets `shadowMap.needsUpdate` whenever slice is active (`:2220-2224`) — **any** slider tick while slicing rebuilds it. Player-drag shadow throttle has no trailing rebuild, so a held drag leaves stale shadow. Colour-only player changes also trigger rebuilds (§3.3).
**Fix:** gate directional shadows on actual consumers (KV6 pedestal / god-rays / future PBR), size by footprint/device, guard slice rebuild to slice-relevant fields, trailing-edge rebuild after throttle.

### 2.3 Voxel lights: brute force per fragment [P1]
Loop runs to `uVoxelLightCount` with a texture fetch per iteration before the range test (`shaders.ts:817-856`); no spatial culling, sorting by intensity gives no cutoff, intensity-0 lights are counted and fetched. 512 lights ≈ 512M first-texel fetches/frame at ~1M covered pixels; ~2.12B iterations/frame at 1080p×DPR2 50% coverage (≤4.25B incl. colour fetch). 512 lights turned "off" cost the same. Export multiplies this by output pixels with no warning.
Shadow casters: first 4 by raw intensity, each up to ≤218 DDA steps (range cap 120; default range 28 ⇒ ≤57; "384 steps" in an early report was refuted) ⇒ worst ~872 iterations/fragment before the other 508 lights. Caster selection ignores distance/range/screen contribution, so a distant range-4 intensity-100 light shadows while a nearby fifth light leaks through walls; intensity dragging swaps casters mid-drag (popping). UI wording implies lights generally cast shadows.
**Fix:** compact out dead lights immediately (small); then tiered/clustered design (§10): compile-time tiers or cell grid with per-cell cap, caster scoring + hysteresis, stable-slot incremental texture/marker updates. Estimated fetch reduction: 16 lights ~2×, 64 ~8–16×, 512 ~32–85×.

### 2.4 Clouds, god-rays, studio, sky, ocean [P1/P2]
- **Volumetric clouds:** 10 steps × 2-octave noise × 8 hashes = 160 `hash31` + 10 `exp` per affected fragment (~664M hashes/frame at 50% 1080p×DPR2 coverage), no transmittance early-exit, no tier scaling, fixed steps alias over spans up to 1200 units, and they pin the rAF loop on. Step/octave tiering ⇒ ~−70%.
- **God-rays:** raymarch is half-res/48 steps (verified), but composite is full-res 25-tap + 50 `exp`/px (~207M fetches + 415M exp/frame at 3840×2160 buffer); export HQ is full-res/128 steps (2048² tile ≈ 537M iterations). No adaptive resolution or early exit. Volume extends beyond shadow-camera coverage (512 map: ray pads ~101 XZ vs shadow ~25), so samples outside shadow frustum read as unlit and shafts stop abruptly. Brightness depends on absolute camera distance (factor ~0.70 at 100 units, ~0.09 at 670) and ignores `lightIntensity`/sun below horizon. Fixed 48 steps = 10–15-unit steps on large VXL, missing narrow shafts; per-pixel random axis + IGN shimmers in orbit; ocean/pedestal don't occlude; transparent helpers/beam get rays from opaque depth behind them.
- **Studio post:** always-on fullscreen pass; tilt-shift × chromatic multiplies to 27 fetches/px; pixelate/tilt sizes are device-pixel based so relative scale changes with DPR/export.
- **Sky** shades every pixel before occluders (`renderOrder=-10`, `depthWrite:false`, 3× `pow`). **Ocean** runs `waveHeight` 3× (9 trig terms) even at zero wave strength, for max normal tilt ~2° — expensive and barely visible. Ocean horizon fade ignores fog opacity (0 still fades 0.94) and can expose the finite 8800-unit plane edge. Ocean ignores slice clipping and voxel lights (flashlight only), so coloured lights don't affect water and sliced maps keep full ocean.
- Fog itself is cheap but pays dead-branch tax; atmospheric/height fog compiled but unreachable (§4.5); fog camera compensation is origin/depth based, so panning/flying/ortho changes fog inconsistently.
- DPR capped at 2 with no pixel budget: 2560×1440 CSS × DPR2 ≈ 650 MiB post+shadow (estimate). Resize reallocates full RT set per event, uncoalesced. No capability fallback if HalfFloat RTs unavailable. `toneMapped:false` helpers are still tonemapped by `OutputPass`.

### 2.5 Draw calls at caps [P2]
64 players ≈ 384 visible part draw calls, ×2 with shadow pass, no instancing; ~45% of retained player geometry is the hidden corpse. Vertex load is trivial — it's draw-call/memory bound. Distinct colours: ~21.4 MB CPU + ~10.4 MB GPU (tactical, wave-3 corrected). Geometry cache retains 192 entries (~10.6 MB CPU + ~5.2 MB GPU tactical) after deleting all players; prune is a no-op ≤192 and data cache evicts active entries while geometry cache has no insert cap.

---

## 3. CPU / React performance

### 3.1 Every tick re-renders everything [P1]
All state in `App`; zero `memo` in `src`; ~17 `useCallback`s buy nothing for children (they do protect some App effects — wave-3 nuance) and inline closures (TopBar 7, sidebar 5, viewport 3, panels 1–2) would defeat naive memo. One settings tick re-renders sidebar (active tab + lists; both sections open ≈ 5,300–5,900 elements), TopBar, viewport shell, panels, then fires prop-sync effects. Collapsed sidebar still fully renders including lists. No-op patches (wheel at fly-speed clamp, unchanged values) always allocate new objects and storm the same path. Free-cam wheel, 20 Hz player-drag commits, and native colour inputs all ride this path uncoalesced.
Viewport side is no better: `syncSettings` (2161-2313) runs full pipeline per field — traversing up to 448 player meshes to reassign materials, refitting shadow camera, ~11–13 colour parses, `new Vector3` in `syncSharedUniforms` — for e.g. a vignette drag. `syncPlayers` rescans all 64 players with 128 signature strings + 2 Sets + 448 material writes per player tick, including flashlight-only changes that `drawFrame` reads from ref anyway. Pitch tick allocates ~15-object pose graph and rescans corpse positions though only head/arms move. Light tick: double sort (`VoxelViewport:666` + `voxelLightTexture:16`), 1024 hex `Color.set` parses, full 16 KiB texture + ~38 KiB instance buffers re-uploaded for a 1-light change (~54 KiB/tick; GPU bytes trivial, React/CPU is the cost).
**Checked OK:** `drawFrame`/`advanceFrame` are allocation-clean (scratch vectors, demand rendering). GC risk is slider fan-out at caps, not the render loop. No setState per frame/pointermove; drag commits ≤20 Hz; anchors write DOM directly.

### 3.2 Mesher/parser hot paths [P2]
- `getColorAtSolid` linear-scans the column surface list per exposed-face lookup; same voxel looked up for multiple directions. Adversarial checkerboard extrapolation ~0.25 s lookup work before meshing; real cave/building columns pay repeatedly. Binary search / rank index fixes most.
- Shadow atlas: full-bounds, always built (512×64×512 = 2 MiB even if occupied height ≪64 or no light ever added), no crop/downsample fallback — on 1024-max-texture devices it throws and disables voxel-light shadows entirely although cropping unused Y would fit. Build layout/copy ~27–45 ms vs ~1 ms interleaved in synthetic benchmark. Eagerly built in worker even for software GL / no lights.
- Hydration double-scans geometry bounds on main thread (2×18M floats at ceiling); grid/mesh/shadow transfer vs clone has double copies; worker spawned fresh per load (spin-up/JIT each time).
- Per-voxel interior fill loops instead of range masks; water histograms retain up to one Map entry per distinct exposed-bottom colour; encode paths repeat callback/exposure work (and are production dead code, §8).

### 3.3 Player colour/geometry [P1]
Each distinct team colour recolors/remeshes/rehydrates 5 builds classic / 6 tactical-zombie (wave-3 corrected from 6–7), including invisible corpse (~45% of retained CPU); block colour rebuilds only the tool but still allocates 754 KB mesher scratch. Per tick ~3.77 MB classic / 4.52 MB tactical scratch churn; visible GPU upload 69 KB classic / 163 KB tactical. Cache thrashes after ~32 distinct colours (192 cap). Every colour change sets `geometryOrTransformChanged` → shadow rebuild despite unchanged silhouette. Corpse transform builds a duplicate RAW corpse mesh just to scan minY, rescanned per pitch tick even for living players.
**Fix (designed, §10):** shader tint — sentinel faces are pure black and greedy-merge only with sentinel; add `uPlayerTint`, replace exact-black vertex colour; map material uses black tint so program is shared. Colour tick becomes O(1) uniform, no remesh, no shadow rebuild. Interim: debounce/rAF-coalesce colour input, lazy corpse geometry, split colour from geometry signature.

### 3.4 Interaction hot paths [P1/P2]
KV6 hover: `raycaster.intersectObject(voxelMesh)` every pointermove, no BVH/throttle/same-pixel dedupe — full triangle traversal + hit allocation + sorting. KV6 grid and geometry share centering, so grid DDA should be usable. VXL DDA is bounded and fine. Pointermove path allocates hit objects/tuples per event. Floating-anchor sync allocates strings and writes styles every frame with no change check; panel measurement does `offsetWidth/Height` layout reads on every 50 ms drag commit and its deps omit `player.style` (stale height on gear-style change). God-rays sync allocates params object + re-parses sun colour per frame.

---

## 4. Correctness — features that don't work as intended

### 4.1 Flashlight [P1]
- **Singleton:** panel enables per player (≤64), viewport `find(p => p.flashlight.enabled)` renders one; others show "On" with dead sliders, no indicator; deleting #1 suddenly lights #2. If #1 has reach/intensity 0, later valid flashlights never considered. Duplicate copies an enabled (shared-object) flashlight into the trap.
- **No occlusion:** `flashlightContribution` never calls the existing voxel-shadow DDA — light leaks through walls to reach 60+, while the depth-tested beam cone stops at the wall. (Adding DDA occlusion is the expensive part; budget it.)
- **Origin/aim:** fixed `y+1.55/1.6` for all stances vs corpse anchor 0.35 / crouched 1.1 — corpse beam floats ~1.2 above body; corpse pitch hidden in panel yet drives beam. Origin inside holder → self-glow.
- **Cone mismatch:** cone 0–7 identical illumination (~2.56° min half-angle from cos clamp) but beam radius →0; cone ≥236 beam capped 82.8° while illumination →89.65°. UI raw "90" = 63.3° full cone; no softness control. Beam opacity is squared vs linear light (intensity 32 → light 1.0, beam α≈0.0012 under discard: light without beam). Beam unfogged, unclipped by slice; software GL beam off / light on.
- **Dead flicker:** `uFlashlightTime/Id` uploaded per frame, never read in GLSL, no continuous loop to animate. No validation: NaN propagates into GLSL and poisons lit surfaces. Flashlight/markers not gated to VXL — beam/markers persist on KV6/no-map with stale grid offset.

### 4.2 Slice [P1]
- **Picking through cut fails for contiguous solid:** DDA only reports air→solid transitions; first slice-clipped solid sets `prevSolid`, suppressing kept voxels behind it in the same mass. Returns null / picks behind the cut. Breaks light-pick, player place/move/drag on the cut face — the exact case slice creates. Existing test uses separated voxels and masks it. Fix is ~5 lines (`prevVisibleSolid`) + contiguous test.
- **No cut cap + FrontSide shell:** looking into the cut from the removed side, solid model is a hollow see-through ghost (far faces backface-culled).
- Centre-point visibility ≠ clipped geometry: ±0.5-voxel pick/hover mismatch; hit point can float in clipped space. Unclipped scope incoherent: ocean/underlay/pedestal/contact-shadow/markers/hover/rings/beam unclipped; lights in removed half still illuminate/cast (ghost lights). Ghost player picking: clipped-away players clickable/draggable through model. Cut % is of occupied-geometry bbox, not grid (terrain y∈[0,30] in 64-grid: Y65% cuts at 19.5, not 41.6), persists and rebases silently across loads; 1% step = 5.12 voxels on 512 map, no voxel snap/flip. Triple slice-state encoding can drift; uniform path unclamped; dead helpers.

### 4.3 Water / backdrop [P1]
- **One exposed gy=0 voxel invents an ocean** (dry floor/lava/single border pit → 8800² sea), no Off switch; gy=1 water conversely missed. **Border histogram beats interior at any size:** 1 border column outweighs 100k interior water columns; exact-RGB mode, no quantisation/averaging → sand/grass/arbitrary tint. Verified executed: 1 border red vs 64 interior blue → red water.
- Interior "water" is mostly not the ocean shader: ocean discards inside map, underlay at y=0.94 hidden under gy=0 top face y=1.0, underlay wave strength forced 0/never synced — waves/reflection exterior-only, seam at map edge, wave slider does nothing to lakes but forces continuous rAF. Underlay fills every pit/cave mouth with water.
- **KV6 load destroys custom sky** (`App.tsx:350-357`): unconditionally backdrop=custom black/black, never restored; next VXL gets black sky/fog/ocean + beige pedestal (custom `isLight=true`); user custom colours lost. Existing graphite Pitch Black preset bypassed. Custom theme is only 2 colours: ground bounce forced to horizon, ground remains alpine green-grey, fog density alpine-derived, always sky-dome (black KV6 backdrop retains sun halo/disc unlike graphite). `bgHex` largely overwritten by fog colour. Backdrop switching overwrites intentional sun/fog if hex equals any theme default (2/5 sun swatches collide), even re-clicking active backdrop. FogSyncSky toggle-off resurrects stale stored fog colour (jump real; one prior repro refuted — healing paths exist). Fog opacity saturates at 1.35/2.5 (46% dead travel), opacity 0 doesn't disable valley/horizon fade, `fogRange` 320 actually fogs camOffset+77→+496.

### 4.4 UI state bugs [P1/P2]
- **Turntable:** `activeTab='turntable'` persists after VXL/no-model load; tab disappears, body blank, no selected tab; `autoRotate` stranded ON (22°/s, perpetual rAF) with escapes only via destructive Reset/free-cam/KV6 reload. Sixth tab wraps hard-coded 5-column grid.
- **Reset** titled "Reset all render settings" also clears lights+players, no confirm/undo; scope both over- and under-broad.
- **Keyboard:** no ctrl/meta/alt/repeat guard — Ctrl/Cmd+F toggles free-cam while opening Find, Ctrl+H toggles sidebar, holding F/H flip-flops at repeat rate; Escape dead from focused inputs (panel can't be dismissed after adjusting it) yet fans out to close export menu + deselect simultaneously.
- **Mode state machine:** selecting light/player from sidebar doesn't clear placing/moving/picking; banners/panels coexist, next click does armed action. Click detection uses net displacement + no pointerId/primary tracking: orbit-and-return or multi-touch can pick/place/deselect. No `pointercancel` anywhere: browser/OS cancel leaves `draggingPlayerId`/`isFreeDragging`, shadows disabled, `controls.enabled=false` stuck.
- **Colour picker:** HSL conversions use implicit colour spaces (`THREE.Color.getHSL/setHSL` defaults) — displayed hue/lightness are linear-space values; mid-grey far below 50%; no saturation control; grey/black/white hue drag forcibly boosts saturation and resets lightness to 50%, irreversibly changing colour; rounded integer values fed back cause quantization/snap-back; hex input locks after Enter/Escape without blur (typing invisible), invalid silently reverts, 3-digit hex rejected. Wave-3 quantified no-op slider movement potentially shifting e.g. `#808080`→~`#373737` if defaults differ as expected — verify against Three r187 and add round-trip tests.
- Duplicate/snap: duplicate copies source Y (floats/sinks on slopes), edge candidates clamp to same point/exact overlap, shared flashlight object, mirrored direction math; snap scans from y+1 so buried player "snaps" still-buried, column solid only above teleports to roof. Zombie toggle permanently destroys chosen weapon. `createSpawnedPlayer` ignores `overrides.flashlight` despite type; patch can rewrite `id`; NaN/unclamped pass through. Hex: empty = RAW black sentinel, invalid = blue, 3/8-digit unsupported.
- Floating panels overlap sidebar/clip on small viewports (clamp to viewport not usable rect, no max-height, negative left possible, side-flip no hysteresis, sidebar transition ignored).

### 4.5 Dead / lying controls [P1]
Verified field-by-field (40 settings): **`fogMode`, `heightFog`, `showPedestal`, `orthographic` have no UI patch site** — atmospheric fog, height fog, pedestal toggle, and the whole ortho camera + `uIsOrtho` GLSL are unreachable (machinery near-complete; wiring is ~70 lines UI vs deleting). **Metalness complete no-op** (uniform declared `shaders.ts:1120`, never read; only consumer dead PBR `938-1080`, 143 lines, 1 repo reference, absent from material bank). Roughness works in atmospheric/cinema only. If PBR were wired it snapshots roughness/metalness at creation, never syncs, lacks clipping setup. Sun intensity applied ~quadratically in 3 modes (inner term × outer multiply; default 1.3 → 1.69× sun, max 2.4 → 5.76×) but linearly in voxlap/ocean — Intensity changes contrast and behaves differently per mode. Second fixed lighting rig (PMREM + hemi + rim + 2 RectArea) lights only the pedestal, barely synced — pedestal won't match model lighting. Range/unit drift bundle: documented vs slider ranges disagree in several places; defaults duplicated in ≥5 places, no test pinning them. `Partial<>` patches validate nothing (NaN/Infinity/invalid hex/non-unit normals flow to shaders).

### 4.6 Parsers / mesher correctness [P1 conditional / P2]
- **VXL zero-bottom span loses solid interior** (`vxlParser.ts:267-292,355-356`): pending-bottom flush gated on `lenBottom>0`; span top z=10, lenBottom=0, next A=20, final top 25 yields 40 voxels instead of 49. Repo encoder never emits this; severity hinges on whether AoS/voxlap encoders omit bottom colours when underside hidden. Fix: track `hasPending` separately. Effort S.
- KV6 column-table inconsistencies silently truncate: `xoffset` never validated, final cursor never checked vs `numvoxs`, `zRaw>=zsiz` silently skipped, duplicates overwrite — corrupt file loads as plausible incomplete model. NaN/Inf/huge pivot accepted. Hydration trusts serialized shape completely (dims, lengths, sparseMask, exclusivity) — inconsistent worker data can crash/wrong-lookup. Encode validation incomplete (uint16 wrap, NaN coords dropped on reparse) — but encoders are test-only (§8).
- VXL encode loses border/bottom-only exposed colours; non-monotonic/overlapping spans silently first-colour-wins; signed dirt/water vs unsigned surface colours; fractional-coordinate inconsistencies in `isSolid/getColor`. Generic shadow `forEachSolid` coordinates can write into neighbouring bytes. Invalid `maxTextureSize`/hydrate dims unvalidated.
- DDA edge cases: ties hit edge/corner-touching voxels (exact diagonals common in ortho/preset views → wrong normal/placement voxel); origin exactly on face/boundary suppresses solid ahead; inside-solid semantics undocumented (skips containing mass, hits behind). NaN light intensity/range/normal poisons fragments (GLSL NaN comparisons fail open). `>MAX_VOXEL_LIGHTS` throws RangeError instead of truncating brightest-512, leaving stale texture/markers.
- Camera presets ignore FOV/aspect (portrait/low-FOV crops heavily), top preset near up-vector singularity; ortho zoom preserved across persp switches causing framing jumps, ortho zoom unbounded. Player drag snaps centre to cursor (no grab offset), wall hits fall back to horizontal plane that tunnels.

### 4.7 Error / empty states [P2]
Single-slot toast: stale/overlapping, discards real non-parse errors, misdiagnoses allocation failures as invalid file. Shadow-atlas warning buried in default-closed panel, suppressed on software GL. 0-voxel model loads as unqualified success (blank stage, export enabled, light-picking un-completable). No-model gating inconsistent; export-menu numbers stale on resize/reopen. Intake edge cases silent (multi-file, non-file drag). Checked OK: bad file preserves prior model/lights/players; stale-load request-id/worker-cancel logic sound; parser messages specific; lights/players empty/cap states exemplary.

---

## 5. Accessibility / mobile / touch [P1/P2]

- **Mobile first-run occlusion:** sidebar defaults open, 304px = 84% of 360px phone (92.5% at 320px); TopBar offsets only at `sm:` so Import/Export/toggle render underneath (pointer-unreachable, keyboard-reachable with occluded focus — worse). Empty-state card buried.
- **Canvas not keyboard/SR operable:** mount div no tabIndex/role/label; no orbit keys in default mode; light-pick/player place/move pointer-only, no numeric alternative. Headings=0, landmarks thin.
- **Multi-touch corruption:** `pointerId` used for capture/release but never stored/compared; second finger mid-drag leaves `controls.enabled=false`; either finger lifting ≤6px mid-pinch commits pick/place/deselect. No `pointercancel`/`lostpointercapture` handling.
- **Touch targets:** sliders 4px-tall hit box + 13px thumb (~25 sliders), swatches 16px, colour inputs 20px, icon buttons 22px, toggles ~20px (WCAG AA min 24, platform 44/48).
- Focus invisible (`focus-visible`=0 codebase-wide, slider `outline:none`, `.focus(`=0 in src); focus lost to body on dialog/menu/sidebar close, no return-focus; panels `visibility:hidden` while focused. Selected state colour/ring-only in several groups; tab/menu ARIA incomplete; `aria-valuetext`=0 (SR hears raw vs %/× display); white-on-`#E05A2B` = 3.71:1 fails AA (muted greys pass); 9–11px text; `prefers-reduced-motion`=0; `title=` (×32) carries disabled reasons; free-cam touch look-only with keyboard-only help hidden when sidebar collapsed; nowrap banners overflow <360px; `100vh`, no safe-area/dvh. Fix plan exists in detail: ~5 PRs, 3.5–5 dev-days.

---

## 6. Persistence / undo / work loss [P1]

Zero `localStorage`/IndexedDB/`beforeunload` anywhere. Reload, tab discard, context-loss reload, drop-miss navigation, Reset, and every successful load (unconfirmed scene wipe `App.tsx:381-383`) destroy 40 settings + ≤512 lights + ≤64 players + model + camera. No undo/redo for any edit including bulk clear/remove/place. Camera framing un-saveable (viewport handle exposes no camera state). No scene save/load, user presets, share link, or export sidecar — despite test-only encoders existing and typical scene state being ~4.6 KB JSON (max ~86.5 KB). Enabler: all App mutators are immutable, so snapshot undo = 3 references/entry (≤~460 KB at 100 entries), coalesce slider/colour bursts by key+600ms — no command architecture needed.
**Sequencing warning:** land KV6-backdrop fix + restore validator *before* settings persistence, else persistence cements black-sky/stranded-autoRotate across reloads and opens unvalidated-restore hole (NaN etc. from §4.5).

---

## 7. Build / bundle / tooling / tests

### 7.1 Build [P1/P2]
- **Inline validator false confidence** (`inline-build.mjs:36-49`): strips script/style bodies, checks only double-quoted markup `src/href` — dynamic `import()`, CSS `url()`, worker refs, single-quoted/`srcset` all pass, then `dist/assets` is deleted. First lazy-load refactor silently breaks shipped artifact; conversely favicon/anchor hrefs false-fail, CDN script crashes inliner. Must become consumed-files assertion before any lazy-loading.
- ~1.4 MB built `index.html` committed at root, overwritten non-atomically after destructive `rmSync`, no freshness/CI gate/build stamp; Tailwind auto-scan may ingest previous artifact (no `@source`).
- `build` never typechecks/tests/shader-lints; `gifenc.d.ts` bare `declare module` = `any` (sole any-hole; GIF calls unchecked). Broken code bakes into deployable artifact.
- Single chunk, zero lazy: three+8 addons est. ~650–750 KB, player base64 147K chars, shaders 61 KB GLSL, gifenc static though export-only; lucide minor (26 icons tree-shaken). Sidebar imports all of three for HSL helpers (removing saves 0 B today — viewport already pulls three; wave-3 refuted gain). No hashed-asset caching. Worker `?worker&inline` correct for `file://` but duplicates parser/mesher at +33% base64, three excluded only by fragile tree-shaking (one top-level `THREE` ref ≈ doubles artifact, no budget), requires `unsafe-inline`+`worker-src blob:` CSP (undocumented).
- "Standalone" still depends on Google Fonts: 3 families, unused italics/700s (only 400/500/600 used), render-blocking. No lockfile/`packageManager`/`engines` in provided tree, all caret ranges, bun-vs-npm undecided, unused autoprefixer/esbuild. Dev redirect misses `/?query` → serves stale built artifact in dev. Player assets deflate-pack: 147,068→33,544 chars (−113.5 KB single-file; gzip-hosted saving only ~13.4 KB — wave-3 corrected), async inflate ripple is real cost. Decide hosted vs single-file explicitly as two build modes; `file://` forbids relative chunks/fetch.

### 7.2 Shader tooling [P1]
- **Undeclared-identifier check inverted** (`check-shaders.py:118`): only `[A-Za-z_]\d*` names ever checked — `missingVar + uTypo` exits 0; 12/26 single letters exempt as swizzles; ~110-entry whitelists dead code. Reproduced empirically.
- `godrays-composite` dump duplicates raymarch shader; composite fragment never linted; "20 files" log overstates. Nothing compiles GLSL: type errors, syntax garbage, duplicate decls, array OOB, varying mismatch, empty file all exit 0; no JS↔GLSL uniform-binding check (131 decls/72 names). Dump ≠ shipped program (no three prefix, clipping forced to 1, dead `MAX_VOXEL_LIGHTS→512` substitution would mask missing define). `declared_names` auto-declares any `name(`/`name.`, scope-blind. Smoothstep check literal-only: 8/23 sites, ~32/54 expanded instances unchecked. PBR `onBeforeCompile` (7 fragile replaces) unlinted. `lint:shaders` wired into neither test/lint/build nor in-tree CI. No line numbers, wrong problem count, stale `/tmp` files.

### 7.3 Tests [P1]
49 tests / 1,050 LOC vs 11,363 prod LOC; 58.4% of prod LOC in files no test imports (direct-import arithmetic, not coverage — nuance noted). Zero coverage: VoxelViewport/App/ControlSidebar/panels/worker/god-rays (6,638 LOC) incl. actual PNG/GIF export. Parser fuzz theatre: 300 random buffers ≤128B, ~0 reach past KV6 magic; only 4 throw asserts vs ~12 untested corrupt branches; round-trips circular via test-only encoders. Mesher AO/greedy/winding/sRGB essentially unasserted (uniform slab `quadCount=6` + attribute existence; 512² test only `quadCount>1000`). Shader tests 23/29 string-matching. Slice test masks P1 (§4.2); dead-copy slice encoding guarded instead of live. Test script hard-codes files, excludes lint/shader/build, no coverage ratchet. Settings contract untested (40 fields drift silently). gridRaycast only axis-aligned rays. Assertion quality bimodal: over-exact trivia beside vague existence.

---

## 8. Code health [P2/P3]

God files: VoxelViewport 2,924 + shaders 1,656 + ControlSidebar 1,413 ≈ 46% of code — bug surface concentrates there (export, interaction, players, post, loop all in one effect closure). tsconfig `strict` but no `noUnusedLocals/Parameters`/`noUncheckedIndexedAccess` — dead exports, unused imports, dead CSS, 431 unchecked indexed accesses pass lint. 141 exports → 101 prod-used / 24 internal-only / 13 test-only / 3 truly dead; encoders 216 test-only lines in shipped modules. Slider triplicated (30 call sites), swatch+colour-input ×5, two hex/HSL implementations. Worker boundary asserted not validated; format dispatch non-exhaustive. Cast/non-null clusters encode invariants types don't. Domain types stringly/numberly where unions already used elsewhere. GPU disposal mostly OK on load-switch, but: no `forceContextLoss`, shadow/LTC/PMREM not explicitly disposed (remount/HMR accumulates contexts), split geometry ownership (App owns, viewport disposes; `syncMesh(null)` retains GPU geometry), RT2 cloned depth overwritten undisposed, init-failure leaks canvas/listeners, export canvases never zeroed. Checked OK: shared-material/texture double-dispose idempotent, software-GL allocates no post chain, zero `any`/`as any`/`ts-ignore`/TODO in src, discriminated worker/grid unions, no XSS sinks (`innerHTML`/`eval` = 0), object URLs paired with revoke.

---

## 9. Checked OK / refuted — don't chase these

- Mesher AO y31/32 cross-boundary: **correct** (early suspicion refuted by trace).
- Shared-uniform spread `{...shared}`: correct by reference; updates propagate.
- Tonemapping not doubled: scene renders linear into RT, `OutputPass` applies ACES/sRGB once. Pass order Render→GodRays→Bloom→Studio→Output and `needsSwap` parity OK; no feedback loop; sky far-depth for god-ray march OK.
- `drawFrame`/`advanceFrame` allocation-clean; demand rendering works; loop gating good.
- Light/flashlight/beam colours converted to linear once; vertex colours pre-linearized in mesher. Beam normal-space fix sound. PBR double `opaque_fragment` replace sequential/intentional (material still dead).
- Parser bounds: KV6 magic/dims/numvoxs/column bounds, VXL span bounds, shadow 16 MiB pre-alloc cap + graceful degrade, worker terminate/transfer — sound. No zip/eval/innerHTML surface. Local viewer: tab DoS only, no RCE.
- Slice plane sign, per-fragment clipping in all 4 modes, `clipShadows`, off-clearing, export consistency — OK.
- Bad file preserves prior scene; stale-load request-id logic sound (except unsupported-file supersede, §1.4).
- Overstated earlier: sparse-KV6 "hours" → minutes; composer exact MiB depends on container/driver (order correct); player colour scratch/GPU ~15–30% lower than first estimate; sidebar-THREE removal saves 0 B today; fog-sync one repro refuted; `bgHex` "dead" partially refuted; god-ray "384-step DDA" refuted (≤218); clouds not fullscreen (sky excluded); flashlight cheap (occlusion fix is the expensive part).

---

## 10. Implementation plan

Ordered by certainty × impact ÷ effort. Each phase independently shippable.

### Phase 0 — Stop the bleeding (days, mostly S)
1. Export area cap + warning; lock input during export; GIF/PNG re-entrancy + honest success/failure to TopBar. (§1.1)
2. Intake gates: file-size cap + 32B head-sniff/KV6 header preflight before `arrayBuffer()`; unsupported drop supersedes in-flight load. (§1.4)
3. Window-level drop `preventDefault` (drop-miss navigation). (~10 lines, §6)
4. Slice `prevVisibleSolid` fix + contiguous-column regression test. (§4.2)
5. Reset split (settings only) or confirm-by-count; turntable effective-tab + clear autoRotate on VXL; KV6 graphite preset + save/restore sky instead of black overwrite. (§4.3/4.4)
6. Keyboard modifier/repeat guard; Escape layering. `pointercancel`/`lostpointercapture` cleanup + pointerId tracking. (§4.4/5)
7. Compact dead voxel lights out of count; single sort; no-op patch bailouts in updaters. (§2.3/3.1)
8. Guard slice shadow rebuild to slice-relevant fields; colour-only player change skips shadow rebuild. (§2.2/3.3)
9. Water Off toggle (before threshold heuristic); flashlight single-enforcement warning/disable-others (before N-flashlight support). (§4.1/4.3)
10. No-WebGL2 fallback UI + ErrorBoundary; software-GL capability flag to sidebar (disable/label post-FX). (§1.5)
11. Mobile: collapse sidebar by default <640px, TopBar offset/z, banner/panel caps, tab-grid fix, focus-visible ring. (§5)
12. Build gate: typecheck+test+shader-lint in `build`; lockfile; inline validator → consumed-files assertion. (§7)

### Phase 1 — Perf quick wins (1–2 weeks)
13. Post tiers: bypass composer when identity, lazy bloom/god-rays/depth, bloom default 0, deliberate MSAA. Gain: −~165 MiB retained + −~250 MiB/frame traffic at 2880×1800 (Tier0 vs default, est.), edges get AA back. (§2.1)
14. Shadow gating by consumer + footprint/device sizing. Gain: −48 MiB, kills per-tick rebuilds. (§2.2)
15. React: stabilize callbacks → memo TopBar/panels/LightRow/PlayerRow (primitive isSelected props), unmount collapsed sidebar body, rAF-coalesce colour inputs, guard `syncSettings` by changed field groups, identity-skip unchanged players in `syncPlayers`. Gain: list tick −~98%, settings tick ~150–260 → ~40–70 elements. Do **not** memo VoxelViewport with data-ignoring comparator (stale refs) and do not rewrite to a store first. (§3.1)
16. Player shader-tint (§3.3) or interim debounce+lazy corpse. Colour tick O(remesh)→O(1).
17. KV6 hover via grid DDA; pointermove coalescing. (§3.4)
18. Clouds step/octave tier + transmittance early-break (−~70% cloud cost); god-ray composite cheaper (fewer taps/exp, adaptive res); studio bypass-if-zero, decouple chromatic (27→11 fetches/px). (§2.4)
19. Mesher buffer right-sizing (estimate from exposed faces), avoid final slice copy where transfer allows; `getColorAtSolid` binary search; shadow atlas crop-to-occupied + lazy build on first light. (§3.2)

### Phase 2 — Budgets & load pipeline (1–2 weeks)
20. `LoadBudget` (file 96 MiB, quads 1.5M default / 750k low-mem / 4M ceiling-override, grid/mask/shadow bytes) enforced on actual quads in `growBuffers`, structured TooLarge + Load-anyway retry from retained `File`. Exposed-face estimate as warning only (over-rejects solid models as gate). (§1.2/1.4)
21. Occupied-iteration KV6 mesher with parity tests. Sparse huge-volume: 25.8B probes → ms. (§1.3)
22. Worker protocol v2: typed progress (determinate parse/mesh, ≥50ms throttle), cancel button (terminate), 30s stall watchdog (not total), error kinds parse/too-large/alloc/internal. Single-flight read with cap/abort. Worker-computed bbox; upload phase until first frame; empty-model gate preserving lights/players. Pool-of-one reuse only after measuring spin-up; main-thread fallback only on construction failure for ≤8 MiB, never on timeout/OOM. (§1.4)

### Phase 3 — Feature correctness (2–3 weeks)
23. Lights redesign: tier defines (0/16-uniform/cell-grid), caster scoring+hysteresis, stable-slot incremental rows/markers. (§2.3)
24. Flashlight: N-flashlight support or honest singleton, DDA occlusion budgeted, stance-aware origin, cone/beam/illumination unification, validation/clamping at patch boundary (also fixes NaN poisoning generally). (§4.1)
25. Slice: cut cap (voxel cap grid / stencil), unified clipping scope, ghost-pick fix, centre-vs-plane pick, grid-relative position + voxel snap/flip. (§4.2)
26. Water: pooled histogram with border weighting + threshold + hue quantisation, interior water shader parity, underlay only where water actually is. Backdrop: complete custom theme, provenance flags instead of value-guessing, fog unit cleanup. (§4.3)
27. Dead controls decision: wire fogMode/heightFog/pedestal/ortho (~70 lines UI, defaults unchanged) or delete; delete PBR + metalness or implement tint; roughness in all modes or label; sun-intensity single application; HSL picker explicit sRGB + saturation + round-trip tests. (§4.5)
28. Export parity: halo-tiled post or honest labelling, progress/cancel, GIF height cap + worker/offthread quantize, free-cam GIF. (§1.1)
29. Parser hardening: zero-bottom span fix, KV6 column-sum/cursor validation, pivot finiteness, hydrate validation, dense-by-occupancy. (§4.6)

### Phase 4 — Persistence, a11y, bundle (parallelizable)
30. Snapshot undo (coalesced), settings persistence with validator (after Phase 0 sky fix), scene save/load + autosave (IndexedDB), camera state in handle. (§6)
31. A11y/mobile PRs: gesture state machine, keyboard/SR canvas (focusable labelled mount, orbit keys, Enter centre-raycast commit, live region), touch targets 28px slider hit area, aria-valuetext/pressed sweep, contrast, reduced motion. (§5)
32. Bundle: dual build modes (singlefile vs hosted), player deflate-pack, gifenc dynamic import (hosted), pure-data/THREE module split + worker-size budget, font trim/self-host subset, measure first with instrumented build. (§7.1)

### Phase 5 — Tests & tooling gates (start early, finish here)
33. Regression tests for top bugs first: export area cap, checkerboard quad budget (scaled fixture, never OOM CI), sparse KV6 preflight, slice contiguous pick, KV6 black-sky, drop-outside, worker timeout/race, export reentrancy/restore, turntable blank, reset scope, flashlight singleton, water histogram, settings contract (40-field patch coverage), checker/dump. (§7.3)
34. Shader compile harness: three-in-Chromium variant matrix {clipping 0/1}×{tonemap}, uniform-binding + declared-but-unread tests; fix checker inversion + composite dump; wire into verify chain. Viewport/export browser tests ≤10 Playwright specs, SwiftShader caveat, no 16K in CI. Coverage ratchet, no arbitrary target. (§7.2)
35. tsconfig `noUnusedLocals/Parameters` (+ staged `noUncheckedIndexedAccess`), gifenc typings, delete dead exports/encoders from prod or move to test utils. (§8)

### Explicitly not recommended
- Store rewrite (Redux/Zustand) before memo/transient-slider work — measured problem is identity fan-out, not state location.
- Lazy-loading anything before inline validator fix — chunks will be silently deleted.
- Persistence before sky-fix + validator — cements poisoned state.
- Volume cap as sparse-KV6 fix — wrong variable once meshing is occupied-iteration; exposed-face preflight as hard reject — over-rejects solid models.
- Worker reuse / main-thread fallback on timeout — easy to get wrong, measure first.

---

## 11. Needs runtime profiling to confirm

- Actual frame time split (lights vs clouds vs god-rays vs post) on integrated GPU + software GL at DPR 1/2, model coverage 25/50/90%.
- Three r187 multisampled RT + depth texture resolve behaviour; HalfFloat RT availability fallback need.
- Composer/bloom exact retained MiB per container size; export transient peak and context-loss threshold.
- Slider-tick ms before/after memo work (static element counts only so far); colour-tick ms on low-end.
- Worker spin-up cost (reuse decision); mesher ms on real 512 maps (not just checkerboard); shadow atlas build ms.
- Touch: slider drag vs sidebar scroll on device; OrbitControls r187 touch defaults; pinch/drag/cancel matrix.
- HSL picker round-trip against actual Three r187 defaults; canvas clamp behaviour per browser at >100 MP.

---

## Appendix A — Per-file risk map

| File | Lines | Risk | Headline issues |
|---|---:|---|---|
| `src/renderer/VoxelViewport.tsx` | 2,924 | **Highest** | Composer/MSAA/shadow, export, picking, pointercancel, context loss, sync fan-out |
| `src/renderer/shaders.ts` | 1,656 | **Highest** | 512-light loop, shadow DDA, clouds, dead PBR/metalness, sun², fog dead branches |
| `src/components/ControlSidebar.tsx` | 1,413 | High | Rerenders/lists, turntable blank, HSL picker, dead controls, backdrop overwrite |
| `src/App.tsx` | 896 | High | Load pipeline, reset/KV6-sky, keyboard, whole-tree state, no persistence |
| `src/voxel/mesher.ts` | 723 | High | No quad budget, volume scan, buffer peaks, unpacked attributes |
| `src/voxel/playerModel.ts` | 574 | Medium | Colour remesh, cache retention, snap/duplicate/zombie, validation |
| `src/components/PlayerModelPanel.tsx` | 559 | Medium | Flashlight singleton UI, colour tick, stale panel height |
| `src/voxel/vxlParser.ts` | 548 | Medium | Water histogram, zero-bottom span, duplicate-span retention |
| `src/voxel/kv6Parser.ts` | 430 | Medium | Dense amplification, sparse cap/hash, silent truncation, hydrate trust |
| `src/components/TopBar.tsx` | 333 | Medium | Export busy/failure honesty, stale resolution state |
| `src/renderer/gridRaycast.ts` | 209 | Medium | Slice prevSolid, DDA ties/boundary |
| `src/components/VoxelLightPanel.tsx` | 211 | Low-Med | Light tick fan-out |
| `src/voxel/types.ts` | 166 | Medium | 40-field drift, comment-only ranges, MAX enforcement |
| `src/voxel/playerModelAssets.ts` | 132 (~149KB) | Low-Med | Base64 bundle, always parsed |
| `src/voxel/worker.ts` | 108 | Medium | No progress/cancel/timeout protocol |
| `src/renderer/voxelShadows.ts` | 79 | Low-Med | Full-bounds always-built atlas, no crop fallback |
| `src/renderer/slice.ts` / `voxelLightTexture.ts` | 50 / 34 | Medium | Slice encoding drift; dead-light count, double sort, throw >512 |
| `scripts/inline-build.mjs` / `check-shaders.py` / `dump-shaders.ts` | — | High (tooling) | Validator blind spot; checker inverted; composite never linted |
| Tests (5 files) | ~1,050 | High (gap) | 58% prod LOC unimported, string-matching shaders, masking slice test |

## Appendix B — Audit coverage

Wave 1 (per-subsystem): viewport core / players+lights / interaction+camera / export / shaders core / shaders materials / post+godrays / mesher / VXL+shadows / KV6+types / worker+load / App state / sidebar / panels+TopBar / player model / raycast+slice+light-texture.
Wave 2 (cross-cutting): tests / build+bundle / shader tooling / untrusted files / GPU disposal / React rerenders / settings drift / flashlight E2E / a11y+mobile / types+dead code / colour+lighting / hot allocations / error states / scaling limits / slice E2E / water+backdrop.
Wave 3 (verification + design): export/load verification / dead-feature verification / viewport cost model / shader cost model / parser+mesher correctness / UI state bugs / player colour fix / light redesign / post redesign / load redesign / React plan / bundle plan / test plan / a11y plan / persistence+undo / missed-P0 hunt (no new P0 found; new: software-GL fence latch, single frameId slot, unsupported-drop supersede, export finally masking, ocean receives no voxel light).

*End of audit.*
