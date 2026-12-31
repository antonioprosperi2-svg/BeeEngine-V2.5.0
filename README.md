🇮🇹 [Leggi in italiano](README.it.md)

# 🐝 BeeEngine 2D Game Engine (v2.16.0 Professional)
[![types](https://img.shields.io/npm/types/beeengine)](https://www.npmjs.com/package/beeengine)
[![npm](https://img.shields.io/npm/v/beeengine)](https://www.npmjs.com/package/beeengine)
[![download](https://img.shields.io/npm/dm/beeengine)](https://www.npmjs.com/package/beeengine)
[![](https://data.jsdelivr.com/v1/package/npm/beeengine/badge)](https://www.jsdelivr.com/package/npm/beeengine)
[![license](https://img.shields.io/npm/l/beeengine)](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0/blob/main/LICENSE)
[![Socket Badge](https://badge.socket.dev/npm/package/beeengine)](https://socket.dev/npm/package/beeengine)
[![size](https://img.shields.io/bundlephobia/minzip/beeengine)](https://bundlephobia.com/package/beeengine)
[![Snyk](https://snyk.io/test/npm/beeengine/badge.svg)](https://security.snyk.io/package/npm/beeengine)

🐝 Part of the [Bee Ecosystem](#-the-bee-ecosystem): BeeSchool · BeeEngine JS · BeeLadybug
BeeEngine is a lightweight, modular, highly optimized 2D game engine written in modern JavaScript (ES Modules) for HTML5 Canvas.
## Plugins

BeeEngine has official plugins (Dialogue, Quest, Post, Transition, Inventory, Locale…).

- 🗺️ [Plugin roadmap](src/plugins/ROADMAP.md): what is done, what is next, open issues
- 📜 [Plugin contract](src/plugins/PLUGIN_CONTRACT.md): the rules every plugin follows

<p align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/12/beeengine-npm2.gif" alt="BeeEngine Logo" width="900" />
</p>


## 🆕 What's new

* **2.16.0** — Platform collision fixes in `resolvePlatformCollision`: a flush landing stays grounded, and jumping into a ledge corner no longer pushes the player under the platform. New `contactTolerance` (default `0.5`). No game-side workaround needed.
* **2.15.0** — `BeeLadybug` console is a Shadow DOM panel: dark HUD, severity levels, FPS sparkline, F2 / F3 / F4 / P / F8, and an HTML session report. Hitboxes stay on the canvas. The public API is unchanged.
* **2.14.0** — `BeeTransition`, a new plugin: fade out, `scenes.change`, fade in. `to`, `isBusy`, `draw`, `onDone`. Timing on `onTick` with `unscaledDt` (the fade still runs while paused). No core changes. Demo: `examples/transition.html`.
* **2.13.2** — docs and comments in English. The Italian README stays as [`README.it.md`](README.it.md). No code changes.
* **2.13.1** — `BeePhysicsWorld`: `query`, `queryPoint`, and `queryRadius` see active bodies even before the first `step`, and they filter the real AABB (not the whole cell). `onEndOverlap` also fires when a body leaves the world with an overlap still open.
* **2.13.0** — `BeePost`, a new presentation plugin: `fadeTo`, `flash`, `shake`, palette. No tick: `update` in `scene.update`, `applyShake` in `scene.drawWorld`, `draw` in `scene.draw`. The palette swaps exact `#rgb` and `#rrggbb` colors only (antialiased edges stay). Demo: `examples/post.html`.
* **2.12.2** — `BeeCollisionSystem`: overlap on the same group fires once per pair; `run` does not drop contacts when a callback queries the hash; empty names, a non-array `setGroup`, and a missing callback throw immediately; `solid` and `overlap` rules that are already registered are not duplicated.
* **2.12.1** — `BeeBullet`: off-screen follows the view (camera or canvas) with a 200px margin, not the canvas corner. `draw` without a context returns; the texture comes from `assets.getImage`. Demo: `examples/bullet.html`.
* **2.12.0** — `BeeQuest`, a new plugin for quests and goals: `manual`, `flag`, and `count` goals (plus your own types with `defineGoalType`), game flags, `item` and `flag` rewards granted once, save. It does not draw and it has no tick. Demo: `examples/quest.html`.
* **2.11.4** — `BeeVirtualDPad`: the finger stays on the pad until it lifts (the dead zone and the area outside the circle no longer drop it), only one finger drives it, `destroy`, constructor checks, one code path for the cross. Demo: `examples/virtualdpad.html`.
* **2.11.3** — `BeeTouchControls.setButtonKeys(name, keys)` changes a button's keys (it releases the active ones first) and `draw` without a context returns silently.
* **2.11.2** — `BeeInput.addTouchBlocker`: a touch on a `BeeTouchControls` button is no longer a mouse click, so a `BeeButton` or a `BeeMenuScene` under the button does not fire. Demo: `examples/touchcontrols.html` ("clicks" counter).

Full history, newest first: [CHANGELOG.md](CHANGELOG.md).

## 📦 Modules

Modules that need a contract explained have their own section below. A demo of `—` means there isn't a dedicated one yet.

### Core

| Module | What it does | Demo |
| --- | --- | --- |
| `BeeEngine` | the engine core: loop, system coordination, plugin registry | `index.html` |
| `BeeTime` | one clock: simulation `dt` and real `unscaledDt`, pause, `timeScale` | `index.html` |
| `BeeTimer` | cooldowns and events on the engine clock (`after` / `every`) | — |
| `BeeEntity` | entity base: update, draw, animator/sprite | — |
| `BeeSceneManager` | scene change by replace, not a stack | — |
| `BeeAssetManager` | centralized asset loading | — |
| `BeeSave` | persistence of saved data (DTO) | — |
| `BeeGrid` | cell grid (columns, rows, cell size) | — |
| `BeePathfinder` | A* and flow field | — |
| `BeePrefab` | entity factory from data | — |
| `BeeTween` / `BeeTimeline` | property interpolation with easing, sequences | — |
| `BeePool` | reuse of bullets and particles (spawn/release) | — |
| `BeeTransform` | transforms in the scene graph | — |
| `BeeLadybug` | Shadow DOM debug console and canvas hitboxes (**F2**) | `index.html` |

### Gameplay

| Module | What it does | Demo |
| --- | --- | --- |
| `BeePlayer` | player in platformer or free mode | `examples/player.html` |
| `BeeEnemy` | enemy with patrol on `worldX` | `examples/platform.html` |
| `BeeEnemyShooter` | shooting enemy, with clamped bounce | `examples/platform.html` |
| `BeePlatform` | platform with a sprite | `examples/platform.html` |
| `BeeCollectible` | pickup collected with `collect()` | `examples/inventory.html` |
| `BeeMenuScene` | configurable menu that starts the chosen scene | — |

### Graphics

| Module | What it does | Demo |
| --- | --- | --- |
| `BeeAnimator` | state graph that picks which clip, and when | `examples/anim.html` |
| `BeeAnimatedSprite` | plays one clip from the sheet | `examples/anim.html` |
| `BeeSprite` | simple sheet player, in frames per second | `examples/sprite.html` |
| `BeeSpriteSheet` | crops one frame from a sprite sheet | `examples/sprite.html` |
| `BeeCamera` | camera with `dt`, follow, bounds, frustum culling | `index.html` |
| `BeeLayer` | layered draw pipeline | — |
| `BeeTilemap` | tile map with collision | `examples/tilemap.html` |
| `BeeTilemapLoader` | loads Tiled maps | `examples/tiled.html` |
| `BeeText` | labels and HUD (score, lives) | `examples/text.html` |
| `BeeParticleSystem` | particles | — |

### Input

| Module | What it does | Demo |
| --- | --- | --- |
| `BeeInput` | keyboard, mouse, and `setKey`; `wasPressed` on the press frame | every demo |
| `BeeButton` | on-screen button that reads `input.mouse` | `examples/button.html` |
| `BeeJoystick` | on-screen analog stick (touch and mouse) | `examples/joystick.html` |
| `BeeTouchControls` | on-screen D-pad and action button, via `enableTouchControls()` (not `enableJoystick()`, which creates `BeeJoystick`) | `examples/touchcontrols.html` |
| `BeeVirtualDPad` | 4-way or 8-way D-pad | `examples/virtualdpad.html` |
| `BeeTouchButton` | round touch button with a label | `examples/touchbutton.html` |

### Physics

| Module | What it does | Demo |
| --- | --- | --- |
| `BeeCollisionSystem` | logical groups, `solid` and `overlap` collisions | `examples/platform.html` |
| `BeeRigidBody` / `BeePhysicsWorld` | body and physics world at a fixed step | — |
| `BeeSpatialHash` | query for who is near an AABB | — |
| `BeeRectCollider` | rectangle collider | `examples/platform.html` |
| `BeeBullet` | 2D bullet with velocity and lifetime | `examples/bullet.html` |

### UI

| Module | What it does | Demo |
| --- | --- | --- |
| `BeeUI` | controls (panel, stack, label, button, nine-slice), anchor and focus | `index.html` |

### Audio

| Module | What it does | Demo |
| --- | --- | --- |
| `BeeAudioMixer` | master/music/sfx/ui/voice buses, fade, ducking, 2D pan | — |

### Plugins

| Module | What it does | Demo |
| --- | --- | --- |
| `BeeLocale` | per-language strings with fallback: `t(key)` | `examples/inventory.html` |
| `BeeInventory` | item stacks, use, equipment, slot save | `examples/inventory.html` |
| `BeeDialogue` | dialogue trees with choices and save | `examples/dialogue.html` |
| `BeeQuest` | quests, goals, game flags, and rewards, with save | `examples/quest.html` |
| `BeePost` | fade, flash, shake, and exact-color palette | `examples/post.html` |
| `BeeTransition` | fade out, change scene, fade in | `examples/transition.html` |





---



<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/bee-engine-logo-animated.gif" alt="BeeEngine Official Logo" width="500" />
  <p><i>Official BeeEngine logo</i></p>
</div>

## 📁 Project layout

```text
BeeEngine-V2.11.0/
├── index.html                  # HTML entry point and canvas setup
├── index.js                    # ESM barrel (re-exports BeeEngine.js)
├── main.js                     # Visual demo (BeeUI: anchor, stack, focus, HUD)
├── BeeEngine.js                # The engine core (core loop and system coordinator)
├── README.md                   # Official docs and technical spec
├── package.json                # Package manifest for the npm publish
├── tsconfig.json               # TypeScript config for IDE checks
├── index.d.ts                  # Public type definitions for IntelliSense and TypeScript
├── assets/                     # Central asset folders
│   ├── audio/                  # Sound effects (.mp3) and background music
│   └── images/                 # Character textures (.png), sprites, and backgrounds
└── src/
    ├── audio/                  # BeeAudioMixer: bus, fade, duck, 2D pan
    ├── core/                   # BeePathfinder, BeePrefab, BeeTween, BeeTimeline, BeePool, BeeTransform, BeeTime, BeeEntity, BeeTimer, scene, asset, save, grid
    ├── gameplay/               # Player, enemy, platform, collectible, menu
    ├── graphics/               # BeeLayer, BeeAnimator, camera, sprite, tilemap, text, particles
    ├── input/                  # Keyboard, mouse, joystick, touch, button
    ├── ui/                     # BeeUI: Control, panel, stack, label, button, nine-slice
    ├── physics/                # BeeSpatialHash, BeePhysicsWorld, BeeRigidBody, AABB groups
    ├── plugins/                # contract + BeeLocale + BeeInventory + BeeDialogue + BeeQuest + BeePost + BeeTransition (the engine does not import these files)
    └── debug/                  # BeeLadybug: Shadow DOM console and hitboxes
```

## ⏱ BeeTime (v2.3.0) — the engine clock

`BeeTime` is the one clock of the core loop. Each frame does **one** `tick(timestamp)`; two deltas come out of it:

| Axis | Field | Stops while paused? | Follows `timeScale`? | Use |
| --- | --- | --- | --- | --- |
| Simulation | `dt` / `elapsed` | yes (`dt = 0`) | yes | physics, AI, gameplay sprites, `BeeTimer` by default |
| Real | `unscaledDt` / `unscaledElapsed` | no | no | HUD, UI, audio mixer, interface timers |

### Integration

The `BeeEngine` loop always calls `time.tick`, **always renders** (even while paused), and advances scenes and entities only when the world is not paused.

```javascript
import { BeeEngine, BeeTimer } from 'beeengine';

const game = new BeeEngine('testCanvas', 800, 600);
game.start();

game.pause();              // world frozen, HUD still live
game.resume();
game.setTimeScale(0.25);   // slow-motion
game.time.togglePause();

const hudTick = game.every(1, () => {}, { unscaled: true });
```

### Essential API

* `game.time.dt` — simulation delta (`unscaledDt * timeScale`; 0 while paused). `maxDelta` (default 50 ms) clamps **real** time, before the scale.
* `game.time.unscaledDt` — real delta of the same frame (keeps running while paused).
* `game.time.timeScale` — 0.25 / 1 / 2… (clamped 0–16 via `setScale`; the constructor does not clamp).
* `game.time.begin()` — aligns the timestamp without clearing elapsed (start / restart after `stop`).
* `game.time.fps` — estimate over a 0.5 s window of real time.
* `game.time.consumeFixedSteps(fn)` — the loop calls this into `physics.step` (step 1/60, max 5). Entities without a `body` stay on a variable dt.
* `game.after` / `game.every` — timers on the engine clock (see BeeTimer).

Visual demo: open `index.html` (via `main.js`). **F2** opens BeeLadybug.

## ⏱ BeeTimer (v2.7.0) — a cooldown, not a hand-rolled number

`BeeTime` is the clock. `BeeTimer` is the event: spawn, cooldown, bonus duration, HUD tick.

`game.timers` is ticked **every frame**, even while paused. A scaled timer takes `dt` (it stops). An `unscaled` one takes `unscaledDt` (it keeps going). Do not pass `dt` and hope the flag does something magic: a number is an explicit step.

```javascript
const reload = game.after(1.5, () => weapon.ready = true);
const hud = game.every(1, () => blink = !blink, { unscaled: true });

reload.pause();
reload.resume();
hud.cancel();
```

| Method | Contract |
| --- | --- |
| `start()` | clears and starts |
| `pause()` / `stop()` | stops, keeps `elapsed` |
| `resume()` | continues without clearing |
| `reset()` | clears the clock, does not change running |
| `cancel()` | turns it off and removes it from the clock |

One-shot: the `finished` state is set **before** the callback. Loop: catch-up (max 8 fires on a hitch), `duration <= 0` is an error. `BeeEnemyShooter.fire` and the player's temporary boost use this class.

## 🎬 BeeAnimator — the graph, not the clip

<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/screen-recording-ezgif.com-video-to-gif-converter.gif" alt="🎬 BeeAnimator" width="600" />
  <p><i>`BeeAnimatedSprite` plays a clip. `BeeAnimator` decides **which** one and **when**.</i></p>
</div>

`BeeAnimatedSprite` plays a clip. `BeeAnimator` decides **which** one and **when**: idle → run → jump, priority, attack lock. The sprite stays the renderer. `entity.animator` is ticked in the entity loop (simulation dt: while paused the clip stops). Without an animator, `BeeEntity.update` ticks `entity.sprite` — no eternal first frame, no double update when the animator is there.

The animator is the source of truth for the loop: `#enter` calls `sprite.play(clip, { restart: true, loop: next.loop })`. `play` with a boolean `loop` overrides `anim.loop` for that play only; without the option the clip's own value stays. One-shot: last frame + `finished: true`, the timer does not accumulate. A huge `dt`: at most 4 frames of lag in `timer`, **one** advance per `update`. `fps` of 0 or non-numeric falls back to 8. `draw` returns if `ctx` or the frames are missing, and `restore()` always runs.

```javascript
const sprite = game.createAnimatedSprite(sheet, {
    animations: {
        idle: { frames: [0, 1], fps: 4, loop: true },
        run: { frames: [2, 3, 4, 5], fps: 10, loop: true },
        attack: { frames: [6, 7, 8], fps: 12, loop: false }
    }
});

const animator = game.createAnimator(sprite);
animator
    .add('idle', { clip: 'idle', initial: true })
    .add('run', { clip: 'run', priority: 1 })
    .add('attack', { clip: 'attack', loop: false, lock: true, priority: 10, exitTo: 'idle' })
    .when('idle', 'run', (actor) => Math.abs(actor.vx) > 1)
    .when('run', 'idle', (actor) => Math.abs(actor.vx) <= 1)
    .when('*', 'attack', (actor) => actor.wantsAttack)
    .start();

actor.sprite = sprite;
actor.animator = animator;
```

| Contract | Meaning |
| --- | --- |
| `lock` | until the clip is `finished`, **states** with priority ≤ do not interrupt (they queue). `#pick` still runs under lock: a higher priority interrupts, a lower one queues |
| `exitTo` | where to go when the clip ends (one-shot / lock) |
| `when('*', to, pred)` | from any state |
| `play(name, { force })` | manual request; `force` breaks the lock |
| `onComplete` | once per entry into the state, not every frame while `finished` |


`BeeAnimatedSprite.play` returns `true`/`false` (missing clip: `false` + `console.warn`). If a `lock: true` state starts without a sprite, or `play` fails, the animator warns: it stays locked, it is not a silent unlock.

Design choices (not bugs): the first `add()` is `initial` by default; `#queued` is a single slot; `set()` / `when()` on bad names or states that are not registered yet stay silent.

Demo: `examples/anim.html` — space for a one-shot, X to attack (`wantsAttack` clears in `onEnter`, like `consumeAttack`), H for a hitch. Tests: `node scripts/test-beeanimator.mjs` and `node scripts/test-beeanimatedsprite.mjs`.

## 📷 BeeCamera — dt, not a lerp per frame


<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/2026-10-1014-17-42-ezgif.com-video-to-gif-converter-1.gif" alt="BeeCamera & UI Demo" width="600" />
  <p><i>BeeCamera in action: the world scrolls with the camera while BeeUI keeps the HUD fixed in screen space.</i></p>
</div>



`follow(target)` **keeps** the target. The loop, when this is `game.camera` and there is a target, calls `update(dt)` **once**, **after** scene / entity / `game.update` and **before** `apply`. Do not call `camera.update` yourself: two calls = two lerps. `follow` in `scene.update` (or once in `enter`) is fine. In `game.update` it now takes the same frame; previously the tick ran first and you lost a frame.

Center: `worldX`/`worldY` when they are numbers, otherwise `x`/`y`. Missing `width`/`height` count as 0, not NaN. `smooth <= 0` or `>= 1` is a snap (that is the contract: `follow(target, 0)` locks on immediately). Between 0 and 1 it is a lerp on `dt` (the same feel at 30 and 60 fps). `dt` of 0 / pause → it does not follow the target; if x/y are outside the bounds, it pulls them back to the edge. Constructor: numeric w/h, otherwise 800×600. A `destroyed` target or `follow(null)`: it does not advance, the bounds stay. `setBounds` clamps before returning. A non-finite number or a negative side does not touch bounds already set (`setBounds(null)` clears them).

`enableAutoResize` scales **CSS** only. The view is `canvas.width`/`height`; the engine aligns `camera.w`/`h` to that (letterbox ≠ a bigger world). `screenToWorld` / `worldToScreen` use the same `Math.round` as `apply`.

```javascript
game.camera = game.createCamera(800, 600);
game.camera.setBounds(0, 0, 1600, 900);
game.camera.follow(hero, 0.08); // scene.update or enter — do not call camera.update()
```

| Contract | Meaning |
| --- | --- |
| `follow` / `update` / `apply` / `setBounds` / `setSize` | return `this` |
| `game.camera` + target | the loop ticks it; a manual `update()` is a no-op |
| `apply` without `ctx` | returns, does not throw |
| bounds tighter than the view | centers on the bounds, does not invert the clamp |
| `setBounds(null)` | clears the limits |
| `setBounds` with invalid numbers | does not change the bounds (no reset to zero) |
| bounds edge | `Math.round(x/y)` stays inside the side, same as `apply` |
| `getViewBounds` / `isRectVisible` | the same `Math.round` as `apply` (no 1px shift against a tilemap) |

No zoom / shake / deadzone in this pass. Test: `node scripts/test-beecamera.mjs`.

## 🔊 BeeAudioMixer — buses, not cloneNode

`playSound` / `playMusic` used to be a one-shot and a loop. `game.audio` is the graph: **master / music / sfx / ui / voice**, volume and mute per channel, fade, music ducking while `voice` is talking, 2D pan against the listener (camera center or canvas). The mixer ticks every frame on real time.

```javascript
game.audio.unlock();                    // user gesture
game.audio.music(track, { fade: 0.6, volume: 0.5 });
game.audio.play('hit', { bus: 'sfx', x: 120, y: 300 });
game.audio.tone({ frequency: 180, duration: 1.1, bus: 'voice' }); // duck
game.audio.setVolume('sfx', 0.8);
game.audio.fade('music', 0.2, 0.4);
```

| Contract | Meaning |
| --- | --- |
| `bus` | chain toward master; mute on the parent silences the children |
| `duck` | default: `voice` lowers `music` (amount 0.35) |
| `x, y` | attenuation + pan vs the listener |
| `tone()` | procedural beep (demo without an mp3) |

`playSound` / `playMusic` stay, but they go through the mixer.

## 🎞 BeeTween + BeeTimeline — interpolate properties, not a cooldown

`BeeTimer` counts seconds. `BeeTween` **writes** `x`, `alpha`, `scaleX`, `volume` every frame, with easing. `BeeTimeline` puts tweens, waits, and callbacks in sequence (or in parallel with `at`).

`game.tweens` ticks every frame like the timers: scaled, it stops while paused; `unscaled: true` does not. `entity.alpha` (default 1) is applied in `drawEntity`.

```javascript
game.to(box, { x: 640, alpha: 1 }, { duration: 0.6, ease: 'backOut' });

const cut = game.timeline()
    .to(logo, { scaleX: 1, scaleY: 1 }, { duration: 0.4, ease: 'backOut' })
    .wait(0.15)
    .to(logo, { y: 80 }, { duration: 0.35, ease: 'quadOut' })
    .to(panel, { alpha: 1 }, { duration: 0.3, at: 0.2 })
    .call(() => ready = true)
    .start();
```

`.to(a, { duration: 1 }).to(b, { duration: 1, at: 5 }).to(c, { duration: 1 })` — `c` starts at **t = 2** (the fluent tail of `a`+`b`), not at t = 6. `at` places only that item.

| API | Contract |
| --- | --- |
| `game.to` / `from` / `fromTo` | one tween, overwrite on the same keys |
| `ease` | a name (`quadOut`, `backOut`, `bounceOut`…) or a function `t => t` |
| `yoyo` + `repeat` | out and back; each cycle without yoyo restarts from the initial snapshot (not from the final pose). `repeat: Infinity` = loop |
| `timeline().to(..., { at })` | `at` is that item's absolute time; the tail cursor for the next `.to()` without `at` stays in series |
| `timeline().call(fn, at)` / `set(target, props, at)` | zero-duration markers: they extend `duration` at least out to `at` (even on an empty timeline) |
| `game.tweens.kill(target)` | stops the tweens on that object |

Accepted limits (not bugs): a child tween's `onComplete` does **not** fire during `seek()` — use `call()` or `timeline.onComplete`. The leftover `dt` past the end of a cycle is not recovered (no catch-up).



## 🖼 BeeLayer — a draw pipeline, not the entity array

Order is no longer "however they sit in the array". `game.layers` is the pipeline: **background → world → ysort** in world space (under the camera), then **ui** in screen space *after* `restore`. HUD and world do not share the same pass.

`BEE_LAYER` (physics) is a bitmask. `BeeLayer` / `BEE_DRAW` are render passes. Do not mix them.

```javascript
entity.drawLayer = BEE_DRAW.YSORT;   // characters, trees
label.drawLayer = BEE_DRAW.UI;       // BeeText is already ui
game.layers.add('fx', { space: 'world', sort: 'stable', order: 25 });
```

Y-sort uses the feet (`y + height`) or `entity.sortY`. On a Y tie, collection order stays stable (whoever was collected first stays underneath).

| API | Contract |
| --- | --- |
| `BEE_DRAW.BACKGROUND / WORLD / YSORT` | world space, camera applied |
| `BEE_DRAW.UI` | screen space, after the camera. Culling against the canvas, not the frustum |
| `sort: 'stable'` | collection order, no shuffle |
| `sort: 'y'` | feet, then index (stable) |
| `scene.drawWorld` | world background, before entities, under the camera |
| `scene.draw` | HUD only, after `restore` — not a second `for` over the entities |
| a child with its own `drawLayer` | leaves the parent and goes to its own pass (UI child of an actor) |

Limit: children *without* their own `drawLayer` draw with the parent (a hat on the head). They are not y-sorted on their own.

## 🧱 BeePrefab — a factory from data, not scattered `new`

Levels, waves, and tilemap objects instantiate **the same recipe** with overrides (`x`, `y`, `hp`). `new BeeEnemy(...)` stays inside the type's factory, not in the game.

`game.prefabs` is already on the engine. Built-in types: `entity`, `enemy`, `player`, `shooter`, `platform`, `collectible`, `text`. `game.spawn(name)` is the **pool**. `game.prefabs.spawn(name)` is the recipe.

```javascript
game.prefabs.define('slime', {
    type: 'enemy',
    width: 32,
    height: 32,
    speed: 45,
    hp: 3,
    sprite: 'slime',
    collider: true,
    drawLayer: 'ysort',
    patrol: { minX: 80, maxX: 400 }
});

game.prefabs.spawn('slime', { x: 220, y: 348 });
game.prefabs.spawnMany('slime', [[100, 80], [180, 80], { x: 260, y: 80, hp: 1 }]);
game.prefabs.fromList([{ prefab: 'slime', x: 10, y: 20 }, { prefab: 'drone', x: 40, y: 20 }]);
game.prefabs.fromObjects(map.layers[2].objects); // Tiled: type/name/properties
```

`extend` inherits another recipe. `setup(entity, spec, engine)` is the last hook. Custom fields live in `props`. Spawn does **not** mutate the recipe.

| API | Contract |
| --- | --- |
| `type(name, Class\|fn)` | registers how that type is built |
| `define(name, spec)` | a recipe; overwrites the same name |
| `spawn(name, override)` | a new instance; `addToScene` defaults to true |
| `spawnMany` / `fromList` | a wave / level from an array |
| `fromObjects` | Tiled objects; types with no recipe are skipped (unless `strict`) |
| `collider: true` | `addRectCollider()` |
| `children` | nested prefabs, not added to the scene again |

`BeePool` is the GC reuse. `BeePrefab` is the template. They combine with `pool: 'enemy'` on the recipe (acquire + apply).

## 🎁 BeeCollectible — pick it up, don't just let it fall

It falls at a fixed `speed` on **`worldY`** (not local `y`). Off the bottom of the screen: `reset()` at the top. Touching the player does nothing by itself — the scene calls `collect(collector)`.

```javascript
if (player.collidesWith(item)) item.collect(player);
// or
game.collisions.overlap('player', 'loot', (p, item) => item.collect(p));
```

`collect` is a no-op if `destroyed` or `!active`. It calls `onCollect(item, collector)` and then `destroy()` (release if pooled, teardown otherwise). `gravity`/`vx`/`vy` stay 0: motion is only `speed`, `integrate()` does not move it. `recycle()` exists as a pool hook; today it is empty because `reset()` already rebuilds pose and speed on `acquire`.

## 👾 BeeEnemy — patrol on `worldX`, a real wall

`update` returns if `destroyed` / `!active`. It walks on **`worldX`**, not local `x`. `setPatrolBounds(minX, maxX)` is an AABB: on the right, `worldX + width`, not the sprite's left edge. Past the limit: clamp + `speed` reverses. Motion is only `speed` — do not turn on `vx`/`gravity` as well.


## 🟫 BeePlatform — a sprite, not a collider

<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/screen-recording-ezgif.com-video-to-gif-converter-3.gif" alt="BeePlatform" width="600" />
  <p><i>🟫 BeePlatform: a static sprite for solids. color / textureKey; physics lives on collisions.solid</i></p>
</div>

A rectangle or a texture. Solidity does **not** live on the class: the scene does `collisions.solid('player', 'solids')` and the mover calls `resolvePlatformCollision`. `draw` does `save`/`restore` and calls `getAsset` only when it exists.

`resolvePlatformCollision` returns `true` when the mover stands on the platform. Resting flush counts: a gap or overlap up to `contactTolerance` (default `0.5` px) keeps `isGrounded` true. A rising mover whose feet clip the top corner of a ledge is lifted onto it and keeps its jump speed. A side or head-corner hit pushes it to the nearest side of the platform, whatever its `vx`. Only a hit from below stops the jump. Test: `node scripts/test-beeplatformcollision.mjs`.

Demo: open `examples/platform.html` (WASD / arrows, space to jump).



## 🧍 BeePlayer — platformer / free, not a rock without input

<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/screen-recording-ezgif.com-video-to-gif-converter-1-1.gif" alt="BeePlayer" width="600" />
  <p><i>🧍 BeePlayer: without `input` the physics still runs</i></p>
</div>

Without `input` the physics still runs (`integrate`, gravity, children). Only `destroyed` / `!active` return. `setMode('free')` sets `gravity = 0`; `setMode('platformer')` puts it back to 500. Do not assign `this.mode` by hand.

`consumeAttack()` reads and clears `wantsAttack` (X/J). Call it in **`scene.lateUpdate`** (after the same frame's entity tick), not in `scene.update`. `boostJump` is permanent; `boostJumpTemporary` overrides it and, when it expires, returns to the permanent value, not to a bare `baseJumpForce`. In a prefab, `mode: 'free'` wins over a `gravity` in the same recipe (`setMode` is applied after).

`draw` wraps sprite / texture / rectangle in `save` / `restore`.

Limits (not bugs): `takeDamage` has no invulnerability; the platformer jump works if `collisions.run()` runs **before** the entity update (as in the demo); `potenziaSalto*` are aliases only.

Demo: `examples/player.html` — F changes mode, X attacks.

## 🔫 BeeEnemyShooter — clamped bounce, not a sign flip

`update` returns if `destroyed` / `!active`. It bounces on `worldX`/`worldY` inside `setBounds` (the canvas, if bounds are missing). Past the edge: clamp + `Math.abs` on velocity — no jitter. Motion is `vx`/`vy`; `speed` stays 0 so `BeeEnemy`'s local patrol does not add on top.

`shoot()` puts the bullet in `bulletGroup` (default `'hazards'`) through `collisions.add`. Stopped (`vx === vy === 0`) it fires downward, not upward. In a pool: `recycle()` clears `fire`, `reset()` calls `fire.start()` (same `BeeTimer`, no `new`).

## 🧭 BeePathfinder — A* and flow field, not a straight chase

`game.pathfinder` walks on `BeeGrid` / `BeeTilemap`. `0` is walkable (or a custom `walkable`). Tilemap solids use `isSolidTile`. `setBlocked` adds runtime obstacles (doors, bodies) and invalidates paths. `track` recomputes only when the goal or the version changes.

```javascript
game.setGrid(new BeeGrid(25, 18, 32));
const nav = game.pathfinder;
nav.useTilemap(map);          // or useGrid / useCells

const path = nav.find(hunter, target);
nav.follow(hunter, path, dt, hunter.speed);
nav.chase(hunter, target, dt);  // track + follow, path on hunter.path

nav.flow(target);               // one goal, many agents
const dir = nav.sampleFlow(agent);
```

Octile diagonal, **no corner cutting** (`cornerCut: false`): you cannot pass between two walls diagonally. Off the map = solid. A goal on a blocked cell → `found: false`. The start cell is allowed (the agent is already there).

| API | Contract |
| --- | --- |
| `find` / `findCells` | A* → `BeePath` (cells + world points at the center) |
| `track` | reuses the path if the goal and the walls are the same |
| `follow` | steps the waypoints, writes `worldX/Y` |
| `chase` | pursuit; recomputes when the target changes cell |
| `flow` / `sampleFlow` | a field toward one goal (wave / flock) |
| `setBlocked(c, r)` | extra obstacle, bumps `version` |

Limit: this is not radius steering. An agent bigger than a cell has to be handled with inflated cells (block the neighbors) — it does not do that by itself.

## 🖥 BeeUI — Control, not a button on the canvas

`game.ui` is a tree in **screen space**, after the camera `restore`. It stays alive while paused. Anchors match Godot `Control` / uGUI: fractions 0–1 plus a pixel offset. `BeeButton` stays the legacy entity widget; new menus use `BeeUIButton`.

```javascript
const ui = game.ui;
ui.add(new BeeLabel({ text: 'SCORE', anchor: BEE_ANCHOR.TOP_LEFT, x: 16, y: 16, width: 200, height: 28 }));
ui.add(new BeeLabel({ text: 'HP', anchor: BEE_ANCHOR.TOP_RIGHT, x: 16, y: 16, width: 120, height: 28 }));

const menu = new BeeStack({
    anchor: BEE_ANCHOR.CENTER,
    background: 'rgba(8,10,18,0.92)',
    image: sliceSkin,
    slice: { left: 8, top: 8, right: 8, bottom: 8 }
});
menu.add(new BeeUIButton({ text: 'Resume', onClick: () => game.resume() }));
menu.add(new BeeUIButton({ text: 'Slow', onClick: () => game.setTimeScale(0.25) }));
ui.add(menu);
```

Tab / Shift+Tab, arrows (or WASD), Enter/Space, D-pad and gamepad A. Focus draws a border. Nine-slice: `drawNineSlice` + `panel.image` / `panel.slice`.

| API | Contract |
| --- | --- |
| `anchor(preset, { x, y, width, height, margin })` | `topLeft` / `topRight` / `center` / `full` / sides |
| `BeeStack` | `v` or `h`, gap, padding; children do not use the world array |
| `BeePanel` | fill, border, nine-slice |
| `focusNext` / `focusToward` | ring of visible `focusable` nodes |
| `update` | every frame, even while paused, before `input.endFrame` |

Limit: this is not HTML/DOM. No native text input, scroll view, or flex wrap — those are plugins.

## 🔌 Plugins — blind registry (2.9.0)

<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/screen-recording-ezgif.com-video-to-gif-converter-5.gif" alt="🔌 Plugin" width="600" />
  <p><i>BeeLocale is read-only. BeeInventory draws nothing and does not enter the loop.</i></p>
</div>

The engine **does not import** plugins. The contract is `src/plugins/PLUGIN_CONTRACT.md`: `attach` / `detach`, `registerPlugin` / `unregisterPlugin`. If you need a frame: `engine.onTick(fn)`, never `loop()` and never override `update`.

```javascript
import { BeeEngine } from 'beeengine';
import { BeeLocale, BeeInventory, BeeDialogue, BeeQuest, BeePost, BeeTransition } from 'beeengine/plugins';

const game = new BeeEngine('testCanvas', 800, 600);
const locale = new BeeLocale({
    language: 'it',
    fallback: 'en',
    strings: {
        it: { play: 'Play' },
        en: { play: 'Play', hint: 'Press start' }
    }
});
locale.attach(game);
locale.t('play');   // Play
locale.t('hint');   // Press start (fallback)
locale.t('ghost');  // ghost (the key stays visible, never "")

const inventory = new BeeInventory({ slots: 1, equipSlots: ['hand'], engine: game });
inventory.defineItem('potion', {
    name: 'Potion',
    maxStack: 5,
    consumable: true,
    onUse: () => true
});
const drop = inventory.add('potion', 8); // { added: 5, left: 3 }
inventory.use(0, null);

const dialogue = new BeeDialogue({ engine: game, locale });
dialogue.load({
    start: 'intro',
    nodes: [
        { id: 'intro', speaker: 'Guide', textKey: 'hello', choices: [
            { text: 'The map?', next: 'map' },
            { text: 'Goodbye', next: null }
        ] },
        { id: 'map', speaker: 'Guide', text: 'The village is to the east.' }
    ]
});
// in the scene: scene.update → dialogue.handleInput(input); scene.draw → dialogue.draw(ctx)

const quest = new BeeQuest({ engine: game, inventory, locale });
quest.define('key', {
    titleKey: 'quest_key',
    goals: [
        { id: 'talk', type: 'flag', flag: 'talked' },
        { id: 'coins', type: 'count', target: 3 },
        { id: 'secret', optional: true }
    ],
    rewards: [{ type: 'item', id: 'potion' }]
});
quest.start('key');
quest.setFlag('talked', true);          // closes 'talk'
quest.addProgress('key', 'coins');      // 1/3
quest.onChange((ev) => { /* start, goal, progress, done, fail, reset, flag, reward, ... */ });
```

`BeeLocale` is read-only. Whoever draws calls `t(key)`. `BeeInventory` does not draw and does not enter the loop: `add` always says what did not fit (`left`), `equip` / `unequip` either succeed completely or leave the state as it was. Definitions stay in code; `toJSON` saves slots and equipment only. Demo: `examples/inventory.html` (collectible + counts through `BeeLocale.t`). Test: `node scripts/test-beeinventory.mjs`.

`BeeDialogue` holds the state of a dialogue tree (speaker, text, choices) and has neither a tick nor its own listeners: the scene calls `handleInput(input)` in `update` and `draw(ctx)` in `scene.draw` (screen space, after the camera). A node without `choices` advances with `advance()`, a node with `choices` with `choose(index)`; the wrong verb is `false` and warns. `*Key` resolves through a locale (the option, `setLocale`, or `engine.plugin('locale')`); without a locale the literal or the raw key is used, never empty. `onChange` emits `start`, `node`, `choice`, `advance`, `end` (with `reason`: `finished`, `cancel`, `restart`, `reload`, `missing-node`). `start()` while open does a clean restart. A tree with duplicate ids or a malformed tree throws at `load`; a `next` that does not exist warns at load and at runtime closes with `missing-node`. `toJSON` saves the tree and the state; `fromJSON` reopens on the saved node and emits only `node`. Demo: `examples/dialogue.html` (E interact, L switches language). Test: `node scripts/test-beedialogue.mjs`. 

`BeeQuest` holds quest and goal state and does not draw or tick: the game calls `setFlag`, `complete`, `addProgress` and reads state with `describe(id)` / `list(status)` (copies with text already resolved). A quest has `mode` (`all` or `any`), `order` (`free` or `sequential`) and `requires`; an `optional` goal does not block completion. `flag` goals and goals of registered types close by themselves when state changes; after `fromJSON` you call `evaluate()`. `onChange` events (`define`, `start`, `goal`, `progress`, `done`, `fail`, `reset`, `flag`, `reward`, `restore`) fire in order, on state that is already consistent, and a listener can change state without loops. Rewards are declarative: `item` (through `BeeInventory.add`, delivered in full or not at all), `flag`, or your own type that arrives only as an event with `granted: false`. A malformed definition throws in `define`; everything else warns and returns `false`. `toJSON` saves state only (flags, quests, goals), not definitions. Demo: `examples/quest.html` (E talk, C coin, O secret, Q journal, S save, L load, G language, R restart). Test: `node scripts/test-beequest.mjs`.

`BeePost` is presentation, not the camera. It has no tick: `update(dt)` goes in `scene.update`, `applyShake(ctx)` at the start of `scene.drawWorld` (the world moves, the HUD does not, because the engine restores the context before `scene.draw`), and `draw(ctx)` in `scene.draw`, above the world. A `fadeTo`, `flash`, or `shake` already running is replaced by the new one. The palette accepts only `#rgb` and `#rrggbb` and converts them to numbers once, in `setPalette`. It replaces an identical color only: antialiasing and scaled images create edge pixels with in-between colors that are not in the map and stay as they were, and that is the intended behavior. If the canvas has drawn an image from another origin, `getImageData` cannot read it: one warning, the palette turns off, and the rest of the drawing continues. Demo: `examples/post.html` (F fade, G flash, S shake, P palette). Test: `node scripts/test-beepost.mjs`. Next (one at a time): Light, Net, Spine.

`BeeTransition` fades out, changes scene, then fades in. It does not modify the core. Timing uses `engine.onTick` and `time.unscaledDt`, so the fade still runs while the game is paused. It never draws from the tick (that runs before `clearRect`): call `draw(ctx)` last in `scene.draw`. `to()` while busy is ignored. `duration: 0` changes the scene immediately. `detach()` in the middle clears the cover. Demo: `examples/transition.html` (SPACE or click, 1 black, 2 white, 0 instant). Test: `node scripts/test-beetransition.mjs`.

```js
const transition = new BeeTransition();
transition.attach(engine);
transition.to('level2', { duration: 400, color: '#000' });

// in scene.draw(ctx), as the last line:
transition.draw(ctx);
```

## 🎬 BeeSceneManager — replace, not a stack

`change` replaces the scene. The same name = restart (`onExit`/`exit` → entity sweep → `onEnter`/`enter`). It is not a stack: no push/pop/fade.

The manager is the only owner of the entity **tick**. Entity **drawing** belongs to `BeeLayer`. `scene.drawWorld` is the world background; `scene.draw` is the HUD.

| API | Contract |
| --- | --- |
| `add(name, scene)` | registers; `add(null)` throws |
| `change(name, data)` | replace + restart; `change` inside `update` defers entities to the next frame |
| `scene.lateUpdate` | after the same frame's entity tick (`consumeAttack`, reactions) |
| `remove(name)` | sweep + removes it from the Map |
| `persistEntities: true` | leaving does not destroy entities |
| `game.addEntity` | if there is a current scene, it goes there, not into `engine.entities` |

`game.setScene(name)` calls `destroy()` on every entry in `engine.entities` (the body leaves the world; pooled objects return to the stack), then empties the array and calls `scenes.change`. Without that loop the body stayed in the world — a silent leak.

`engine.destroy()` calls `scenes.destroy()` (exit the current one, sweep all of them, empty Map). It detaches resize, audio unlock, `BeeInput`, and the joystick.

`enableAutoResize` replaces the previous handler: two calls do not stack `resize` listeners.

## 📋 BeeMenuScene — a menu, not a splash toward `'game'`

A reusable scene: `enter` / `exit` / `update` / `draw`. The target is never hardcoded.

```javascript
game.scenes.add('menu', new BeeMenuScene({
    title: 'BEE ENGINE',
    subtitle: 'PLATFORM & ACTION',
    next: 'main',
    items: [
        { label: 'Play', next: 'main' },
        { label: 'Quit', onSelect: () => window.close() }
    ]
}));
```

Without `items`: Enter / Space / click → `next` or `onStart(engine)`. With `items`: arrows / WASD, confirm, click the row. `draw` does `save`/`restore`. The blink uses `engine.time.elapsed`, not `Date.now()`. Without an engine: `console.warn`, not a silent no-op.

The loop does **not** call `scenes.update` while paused. A menu plus `engine.pause()` is a frozen screen — that is the loop contract, not a scene bug.

## 🧭 BeeTransform (v2.5.0) — affine scene graph

<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/download.png" alt="🧭 BeeTransform " width="600" />
  <p><i>🧭 BeeTransform is the geometry.</i></p>
</div>

`BeeTransform` is the geometry. `BeeEntity` owns one (`entity.transform`) and no longer rebuilds the world as a sum of offsets.

Local matrix: `T(pos) · R · S · T(-pivot)`.
World matrix: `parent.world · local`. Dirty-flag cache, zero allocations in the tick.

| Local | World |
| --- | --- |
| `x`, `y`, `rotation`, `scaleX/Y`, `pivotX/Y` | `worldX/Y`, `worldRotation`, `worldScaleX/Y` |
| `setPivot` / `setPivotNormalized` | `setWorldOrigin` (inverts the chain, it does not subtract) |
| `applyWorldTo(ctx)` | draws in local space |

```javascript
hub.transform.setPivot(36, 36);
hub.angularVelocity = 0.8;
hub.addChild(satellite);          // satellite.x/y stay local
ctx.save();
entity.applyWorldTransform(ctx);
ctx.fillRect(0, 0, entity.width, entity.height);
ctx.restore();
```

`getWorldAABB()` is the AABB of the rotated OBB: Ladybug draws the four corners, culling uses the real bounds.

## ⚖ BeeRigidBody + BeePhysicsWorld — body and world, not group AABBs

<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/beephysics-crop.gif" alt="⚖ BeeRigidBody + BeePhysicsWorld " width="600" />
  <p><i>⚖ BeeRigidBody + BeePhysicsWorld: scene gravity, mass, impulses.</i></p>
</div>

`BeeEntity` stays data. `BeeTransform` stays geometry. Physics lives in `game.physics` (`BeePhysicsWorld`): scene gravity, mass, impulses, layer/mask, box/circle/capsule shapes. `BeeCollisionSystem` is **not** this: it is still the group AABB solver for the platformer.

The loop calls `time.consumeFixedSteps` → `physics.step`. If the entity has a `body`, `integrate()` does not move it on its own. `query`, `queryPoint`, and `queryRadius` rebuild the hash from active bodies and keep only the real AABB, even if `step` has never run. `onEndOverlap` closes the pair even when a body leaves the world (`remove`, or a `destroyed` entity) with the overlap still open.

| Layer | Typical use |
| --- | --- |
| `BEE_LAYER.WORLD` | floor, walls |
| `BEE_LAYER.PLAYER` | gameplay dynamic bodies |
| `BEE_LAYER.TRIGGER` | sensors: `isTrigger`, no bounce |
| `BEE_LAYER.GHOST` | ignored by the player unless it is in the `mask` |

```javascript
const body = entity.addRigidBody({
    world: game.physics,
    type: 'dynamic',
    mass: 2,
    shape: BeeRigidBody.circle(18),
    layer: BEE_LAYER.PLAYER,
    mask: BEE_LAYER.WORLD | BEE_LAYER.PLAYER | BEE_LAYER.TRIGGER
});
body.applyImpulse(0, -420);

game.physics.gravityY = 980;
game.physics.onBeginOverlap = (a, b) => { /* trigger or sensor */ };
```

Click in the demo: an impulse toward the pointer. F2 Ladybug draws the body shape, not only the rectangle.

## 🗺 BeeSpatialHash — who is near this AABB?

n² pairs explode with dozens of bullets. `BeeSpatialHash` is a cell index (not a quadtree: gameplay bodies are a similar size, the hash is more stable). `game.physics.hash` is rebuilt every `step`. `game.spatial` is the same index, for gameplay queries.

```javascript
const hits = game.physics.queryRadius(x, y, 80);
for (let i = 0; i < hits.length; i++) {
    hits[i].applyImpulse(0, -300);   // explosion
}
```

`BeeCollisionSystem` and Ladybug use the same broadphase. Default cell 64px (`cellSize`).

## ♻️ BeePool (v2.6.0) — spawn/release, not create/destroy

Create/destroy of bullets and particles is the most common GC hitch on Canvas. `BeePool` preallocates, `acquire`/`release`, and resets state. If the pool is full, it reuses the oldest object still in use (`reclaim`). `entity.destroy()` on a pooled object puts it back on the stack: it does not tear down transform/body.

`game.bullets` is the default pool (32 prewarm, max 256). `BeeEnemyShooter` uses it. `BeeParticleSystem` has an internal pool (`particlePool`) and compacts the live array without `filter`. `getWorldAABB` encloses live particles (center ± `size`); with no particles the side is 0, so `drawEntity` does not drop them on the entity's 32×32 box. `emit` with an invalid count or a `destroyed` system does not acquire. Non-finite `dt` or `<= 0` does not move them. `destroy` / `dispose` empty the pool and the array. Test: `node scripts/test-beeparticlesystem.mjs`.

```javascript
const shot = game.bullets.acquire(x, y, 0, 280, 10, 10);
game.addEntity(shot);
shot.destroy();   // release, not teardown

const fx = new BeeParticleSystem({ x, y, initial: 64, max: 256 });
fx.emit(24, { color: '#ffcc66' });

game.createPool('spark', {
    create: () => ({ life: 0 }),
    reset: (item, life) => { item.life = life; },
    initial: 16,
    max: 64,
    reclaim: false
});
```

| Field | Meaning |
| --- | --- |
| `available` | objects sleeping on the stack |
| `inUse` | live objects |
| `size` | available + inUse (does not grow past `max`) |

`game.spawn('bullet', x, y, vx, vy)` = acquire + `addEntity`.

## 💾 BeeSave — DTO persistence, not a bare `setItem`

`BeeSave` is no longer a blind facade over `localStorage`. Every record is an envelope `{ __bee, v, t, d }`. `read()` tells **missing / ok / corrupt / unavailable / rejected / quota** apart. Broken JSON is not a first launch.

| Method | Meaning |
| --- | --- |
| `read(key)` | an honest record: use this for progress |
| `load(key, fallback)` | the value if `ok` (including a saved `null`); missing → fallback |
| `exists(key)` | a **valid** record; a corrupt blob is `false` |
| `has(key)` | the key is on disk, even if it is broken |
| `configure({ namespace, version, migrate })` | once at startup: isolates saves on the same domain |

```javascript
game.save.configure({ namespace: 'orbit', version: 2, migrate(data, from) {
    if (from < 2) return { score: data.score ?? 0, lives: 3 };
    return data;
}});

const slot = game.save.readSlot(0);
if (slot.status === 'missing') { /* first launch */ }
if (slot.status === 'corrupt') { /* repair or wipe, do not treat it as a new game */ }
if (slot.ok) { apply(slot.value); }

game.save.save('settings', { muted: true });   // flat DTO
// BeeSave.save('p', player) → rejected: no live entities
```

Private Safari / missing storage: in-memory session fallback (`fallback: 'memory'`). `save` does not throw. Pre-envelope records stay readable as `legacy`.

## 🐝 The Bee Ecosystem

A family of lightweight, open-source tools in pure JavaScript, to learn, build and debug on the web:

```mermaid
graph LR
    A[🎓 BeeSchool<br/>Learn by breaking & fixing] -->|Build your first 2D game| B[🐝 BeeEngine JS<br/>2D game engine]
    B -->|Inspect & debug| C[🐞 BeeLadybug<br/>DOM & CSS inspector]
```

| Project | What it does | Links |
| :--- | :--- | :--- |
| **🎓 BeeSchool** | Browser playground to learn HTML, CSS & JS by breaking and fixing code. | [Try it](https://antonioprosperi2-svg.github.io/BeeSchool/) · [Repo](https://github.com/antonioprosperi2-svg/BeeSchool) |
| **🐝 BeeEngine JS** | Modular 2D game engine for HTML5 Canvas. | [Website](https://beeenginejs.com) · [Repo](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0) |
| **🐞 BeeLadybug** | DOM and CSS inspector, also as a WordPress plugin. | [WordPress.org](https://wordpress.org/plugins/beeladybug/) · [Docs](https://beeenginejs.com/ladybug/plugin/) · [Repo](https://github.com/antonioprosperi2-svg/beeladybug-wordpress) |

> 💡 **Want to contribute?** Open an issue or pick a `good first issue` in any of the repos above. Ideas and PRs are welcome!

## 🐞 BeeLadybug (v2.15.0) — visual debug and monitoring

<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/screen-recording-ezgif.com-video-to-gif-converter-1.gif" alt="🐞 BeeLadybug" width="800" />
  <p><i>🐞 BeeLadybug: the engine's eye</i></p>
</div>

`BeeLadybug` is the engine's eye: it is not a gameplay class. It lives in `src/debug/`. Hitboxes are drawn on the canvas **after** the world, in camera space. The console is a Shadow DOM panel, not pixels on the game canvas. It does not inspect the page DOM or CSS, and it does not load the `bee-ladybug` package. With no `document`, the panel is skipped and the hitboxes still draw.

### Why F2

* **F12** is the browser DevTools: we do not touch it.
* **Tilde** is not a single key on Italian layouts.
* **F2** is free, and it is the usual debug-panel key in engines.

### What it shows

* AABB hitbox of every entity (scenes + `engine.entities` + children + collision groups). If the entity has a `BeeTransform`, Ladybug also traces the OBB (the four rotated corners).
* **Green** = active, **red** = overlapping another AABB, **gray** = inactive.
* Shadow DOM console: dark panel, drag the header (it stays inside the window), **PILL** to collapse, **WIDE / COMPACT** to resize. DOM updates are throttled to about every 100ms.
* **STATUS**: FPS (`BeeTime.fps`) with min / avg / max and a sparkline, active / total entities, collisions, frame delta (`unscaledDt` in ms), time scale, and **RUN / SLOW / FREEZE**.
* **ISSUES / EVENTS**: error, warning, info, and ok for collisions, FPS drops, and simulation changes.

### Controls

| Key | Action |
| --- | --- |
| F2 | show / hide the panel and the hitboxes |
| F3 | toggle slow-motion `0.25x` and `1x` |
| F4 | freeze / resume the simulation (`BeeTime.pause`) |
| P | pause / resume panel updates only, so you can read them. The game keeps running. Ignored while typing in an input or textarea |
| F8 | download `report-YYYYMMDD-HHMM.html` (time, viewport, FPS min/avg/max, entities, collisions, event log with severity counts) |

The footer buttons do the same work. They do not keep focus, so Space and the arrow keys still control the game. Freeze stops `dt` but the loop keeps drawing: you can inspect hitboxes while the sim is still. `pauseKey` defaults to `KeyP` and `exportKey` to `F8`.

```javascript
const game = new BeeEngine('testCanvas', 800, 600);
game.enableLadybug();          // visible; F2 hides it
// or: game.debug.toggle();
game.start();
```

<div align="center">
  <img src="https://beeenginejs.com/wp-content/uploads/2026/10/Registrazione2026-08-22111711-ezgif.com-video-to-gif-converter.gif" alt="BeeJoystick" width="800" />
  <p><i>BeeJoystick — quick enable</i></p>
</div>

## 🛠️ Quick example (v2.2.0)

```javascript
import { BeeEngine, BeeVirtualDPad, BeeTouchButton } from 'beeengine';

// 1. Create the engine
const game = new BeeEngine("testCanvas", 800, 600);
game.enableAutoResize(800, 600, 100);

// 2. Enable the built-in mobile controls (v2.2)
game.enableJoystick();

// Optional custom D-pad and touch buttons
const dPad = new BeeVirtualDPad({
    canvas: game.canvas,
    x: 100,
    y: 500,
    size: 120,
    eightWay: false
});

const jumpButton = new BeeTouchButton({
    canvas: game.canvas,
    x: 700,
    y: 500,
    radius: 35,
    label: "JUMP"
});

// 3. Collision rules
game.collisions.setGroup('solids', platforms);
game.collisions.setGroup('player', [player]);
game.collisions.solid('player', 'solids');

// 4. Start the game loop
game.start();
```

---

