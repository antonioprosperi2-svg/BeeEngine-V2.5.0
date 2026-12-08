# BeeEngine Plugin Roadmap

This page tracks the official BeeEngine plugins: what is done, what is in progress, and what comes next.
Plugins are ordered by **value vs. risk**: the safest and most useful come first, and nothing here should break the core.

> Want to help? Pick an open issue below, read the [plugin contract](src/plugins/PLUGIN_CONTRACT.md), and open a pull request.

---

## The golden rule: the engine is blind

Every plugin follows [`src/plugins/PLUGIN_CONTRACT.md`](src/plugins/PLUGIN_CONTRACT.md):

- A plugin lives in its own file in `src/plugins/` and registers itself with `attach(engine)` / `detach()`.
- The core does not import or know about plugins.
- No `engine.loop()` calls, no overriding `update` / `render`, no monkey-patching.
- Per-frame work goes through `engine.onTick(fn)`, and it is always turned off in `detach()`.
- Plugins never draw from `onTick` (it runs before `clearRect`). The game calls `plugin.draw(ctx)` at the right point of its own `scene.draw`.

---

## Status

| # | Plugin | What it does | Status | Risk |
| --- | --- | --- | --- | --- |
| – | **BeeLocale** | Translations, `t(key)` | ✅ Done | Low |
| – | **BeeInventory** | Items, stacks, add/remove | ✅ Done | Low |
| 1 | **BeeDialogue** | Dialogue trees with speakers and choices | ✅ Done | Low |
| 2 | **BeeQuest** | Quests, goals, flags, rewards | ✅ Done | Low |
| 3 | **BeePost** | Fade, flash, shake, palette effects | ✅ Done | Medium |
| 4 | **BeeTransition** | Fade between scenes | 🟡 [Issue #6](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0/issues/6) | Medium |
| 5 | **BeeActions** | Action map for keys and gamepad, with remapping | ⚪ Planned | Medium-low |
| 6 | **BeePreload** | Loading progress bar + logo | 🟡 [Issue #4](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0/issues/4), [#5](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0/issues/5) | Low |
| 7 | **BeeAtlas** | Texture atlas frames by name | ⚪ Planned | Low |
| 8 | **BeeLight** | 2D lights and cheap shadows | 🔒 Later | High |
| 9 | **BeeSpine** | Optional 2D skeletal animation | 🔒 Later | High |
| 10 | **BeeNet** | Light multiplayer sync | 🔒 Later | Very high |

✅ Done · 🟡 Open issue, help welcome · ⚪ Planned · 🔒 Only after plugins 1–7 are stable

---

## Done

### BeeLocale
Read-only translations. Whoever draws text calls `t(key)`; the plugin never draws by itself.
File: `src/plugins/BeeLocale.js`

### BeeInventory
Items and quantities for the game, with save/load as plain data.
File: `src/plugins/BeeInventory.js`

### BeeDialogue
Dialogue trees: speaker, text, choices, `advance()` / `choose(i)`. Optional BeeLocale support.
It is not a HUD text helper and not a menu scene.
File: `src/plugins/BeeDialogue.js`

### BeeQuest
Quests, goals, flags and declarative rewards. Works with Inventory, Locale and Dialogue through callbacks, never hard imports. Saving goes through the game's own `BeeSave`.
File: `src/plugins/BeeQuest.js`

### BeePost
Presentation effects on Canvas 2D: fade, flash, shake, palette. The game calls `post.update(dt)` and `post.draw(ctx)` from `scene.draw`.
It does not touch audio fades or `BeeCamera`.
File: `src/plugins/BeePost.js`

---

## In progress

### BeeTransition: [#6](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0/issues/6)
`BeeSceneManager` only replaces scenes instantly. BeeTransition fades out, calls `engine.scenes.change(name)`, then fades in, without modifying `BeeSceneManager.js`.

```js
transition.to('level2', { duration: 400, color: '#000' });
```

### BeePreload: [#4](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0/issues/4) (progress bar), [#5](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0/issues/5) (logo)
`BeeAssetManager` loads assets but gives no percentage. BeePreload wraps the public `engine.assets` API, reports progress from 0 to 1, and draws a progress bar with the BeeEngine logo (or the game's own logo, or none).
It does not modify `BeeAssetManager.js`.

```js
preload.load(manifest, { onProgress: (p) => console.log(p) })
  .then(() => engine.scenes.change('menu'));
```

---

## Planned

### BeeActions
Name your actions (`jump`, `confirm`) and bind them to keys and gamepad buttons, with user remapping saved as data. Reads `engine.input` and `navigator.getGamepads()`; it does not replace `BeeInput`.

```js
actions.bind('jump', { keys: ['Space', 'KeyW'], buttons: [0] });
if (actions.justPressed('jump')) player.jump();
```

### BeeAtlas
Load texture atlas JSON (TexturePacker and similar) and draw frames by name, with trim and pivot. Complements the fixed grid of `BeeSpriteSheet`; often enough instead of skeletal animation.

---

## Later (only when 1–7 are stable)

### BeeLight
2D lights and cheap shadows, drawn by the game after the world. High risk for performance and the draw pipeline.

### BeeSpine
Optional skeletal animation. Comes after BeeAtlas and only if a real game needs it. Watch the license of any external Spine runtime.

### BeeNet
Light multiplayer sync (poses, spawns) through a transport the game provides. No server included. Highest risk, so it comes last.

---

## Contributing

1. Pick an issue marked 🟡 above.
2. Read [`PLUGIN_CONTRACT.md`](src/plugins/PLUGIN_CONTRACT.md).
3. Keep your work in the plugin's own file, plus `src/plugins/index.js`, `index.d.ts` and `README.md`.
4. Run `npm run typecheck` before opening the pull request.

Versions and the changelog are updated by the maintainer at release time.
