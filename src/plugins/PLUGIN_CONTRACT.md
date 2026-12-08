# BeeEngine plugin contract

The engine is blind. It does not import plugins and it does not know what is inside them — the same way BeeLadybug's core does not know what an Ant or a Spider is. A plugin registers itself.

## Registration

```js
plugin.attach(engine);           // the plugin calls engine.registerPlugin(name, this)
plugin.detach();                 // the plugin calls engine.unregisterPlugin(name)
```

`registerPlugin` / `unregisterPlugin` are only a registry (`Map`). They do not call `attach` / `detach` — that would recurse. Same shape as an adapter: whoever attaches also detaches.

Required on every plugin: **`attach(engine)`** and **`detach()`**. Nothing else.

## What a plugin may read

`engine.time`, `engine.ui`, `engine.prefabs` (and the rest of the public API). It is not a second engine.

## What a plugin must not do

- call `engine.loop()`
- overwrite `engine.update` / `engine.render`
- insert itself into the main cycle (no monkey-patch of `loop`)

If you need a callback every frame: `engine.onTick(fn)` (it returns `off`). The engine calls the hooks; the plugin does not touch the loop. `offTick(fn)` removes the hook. `detach()` always turns it off.

## Locale and the others

A read-only plugin (`BeeLocale.t(key)`) does not use `onTick`. Whoever draws the text calls it. Not the other way around.
