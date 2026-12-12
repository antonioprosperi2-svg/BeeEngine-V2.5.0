import { readFileSync } from 'node:fs';
import { BeeTransition } from '../src/plugins/BeeTransition.js';
import { BeeTransition as FromIndex } from '../src/plugins/index.js';

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function warnsOf(fn) {
    const prev = console.warn;
    const messages = [];
    console.warn = (...args) => {
        messages.push(args.map((part) => String(part)).join(' '));
    };
    try {
        const value = fn();
        return { value, messages };
    } finally {
        console.warn = prev;
    }
}

function fakeEngine(names = ['day', 'night', 'level2']) {
    const plugins = new Map();
    const hooks = [];
    const known = new Set(names);
    const changed = [];
    const engine = {
        registerPlugin(name, plugin) { plugins.set(name, plugin); },
        unregisterPlugin(name) { plugins.delete(name); },
        plugin(name) { return plugins.get(name) || null; },
        onTick(fn) {
            hooks.push(fn);
            return () => {
                const index = hooks.indexOf(fn);
                if (index >= 0) hooks.splice(index, 1);
            };
        },
        scenes: {
            has(name) { return known.has(name); },
            change(name) { changed.push(name); }
        },
        tick(dt) {
            for (const fn of hooks.slice()) fn({ unscaledDt: dt }, engine);
        }
    };
    return { engine, plugins, hooks, changed };
}

function ctxOf(width = 800, height = 480) {
    const ops = [];
    const ctx = {
        canvas: { width, height },
        fillStyle: '',
        globalAlpha: 1,
        ops,
        save() { ops.push('save'); },
        restore() { ops.push('restore'); },
        setTransform(a, b, c, d, e, f) { ops.push(['setTransform', a, b, c, d, e, f]); },
        fillRect(x, y, w, h) {
            ops.push(['fill', this.fillStyle, this.globalAlpha, x, y, w, h]);
        }
    };
    return ctx;
}

assert(FromIndex === BeeTransition, 'src/plugins/index.js exports BeeTransition');

{
    const source = readFileSync(new URL('../src/plugins/BeeTransition.js', import.meta.url), 'utf8');
    assert(!/^\s*import\s/m.test(source), 'BeeTransition.js imports nothing');
    assert(!source.includes('engine.loop'), 'BeeTransition.js does not touch engine.loop');
    assert(!source.includes('addEventListener'), 'BeeTransition.js does not listen to events');
    const engineSource = readFileSync(new URL('../BeeEngine.js', import.meta.url), 'utf8');
    assert(!engineSource.includes('BeeTransition'), 'BeeEngine.js does not mention BeeTransition');
}

{
    const { engine, hooks } = fakeEngine();
    const transition = new BeeTransition();
    transition.attach(engine);
    transition.attach(engine);
    assert(engine.plugin('transition') === transition, 'attach registers transition');
    assert(hooks.length === 1, 'attach twice does not add a second hook');
    transition.detach();
    assert(engine.plugin('transition') === null, 'detach unregisters transition');
    assert(hooks.length === 0, 'detach removes the tick hook');
    assert(transition.alpha === 0, 'detach leaves alpha at 0');
    assert(transition.isBusy() === false, 'detach leaves the plugin idle');
}

{
    const { engine, changed } = fakeEngine();
    const transition = new BeeTransition({ engine });
    let done = 0;
    transition.onDone = () => { done += 1; };
    assert(transition.to('night', { duration: 500 }) === true, 'to() starts');
    assert(transition.isBusy() === true, 'fade is busy');
    assert(changed.length === 0, 'scene has not changed during the fade out');

    engine.tick(0.25);
    assert(transition.alpha === 0.5, 'halfway out');
    assert(changed.length === 0, 'still the old scene');
    assert(transition.to('day') === false, 'to() while busy is ignored');

    engine.tick(0.25);
    assert(changed.length === 1 && changed[0] === 'night', 'scene changes once at the peak');
    assert(transition.alpha === 1, 'fully covered when the scene changes');
    assert(transition.isBusy() === true, 'still busy during the fade in');
    assert(done === 0, 'onDone waits for the fade in');

    engine.tick(0.25);
    assert(Math.abs(transition.alpha - 0.5) < 1e-9, 'halfway in');
    engine.tick(0.25);
    assert(transition.alpha === 0, 'cover is gone');
    assert(transition.isBusy() === false, 'idle after the fade in');
    assert(done === 1, 'onDone is called once');
    assert(changed.length === 1, 'change is not called again');

    engine.tick(1);
    assert(done === 1, 'idle ticks do not call onDone again');
    assert(changed.length === 1, 'idle ticks do not change the scene');
}

{
    const { engine, changed } = fakeEngine();
    const transition = new BeeTransition({ engine });
    let done = 0;
    transition.onDone = () => { done += 1; };
    assert(transition.to('day', { duration: 0 }) === true, 'duration 0 starts');
    assert(changed.length === 1 && changed[0] === 'day', 'duration 0 changes immediately');
    assert(transition.alpha === 0, 'duration 0 does not cover');
    assert(transition.isBusy() === false, 'duration 0 is not busy');
    assert(done === 1, 'duration 0 calls onDone');

    done = 0;
    changed.length = 0;
    assert(transition.to('night', { duration: -10 }) === true, 'negative duration starts');
    assert(changed[0] === 'night' && done === 1 && transition.alpha === 0, 'negative duration is instant');

    done = 0;
    changed.length = 0;
    assert(transition.to('level2', { duration: Number.NaN }) === true, 'non-finite duration starts');
    assert(changed[0] === 'level2' && done === 1, 'non-finite duration is instant');
}

{
    const { engine, hooks, changed } = fakeEngine();
    const transition = new BeeTransition({ engine });
    transition.to('night', { duration: 500, color: '#fff' });
    engine.tick(0.25);
    assert(transition.alpha === 0.5, 'mid fade before detach');
    transition.detach();
    assert(transition.alpha === 0, 'detach clears alpha');
    assert(transition.isBusy() === false, 'detach is not busy');
    assert(hooks.length === 0, 'detach drops the hook mid fade');
    assert(engine.plugin('transition') === null, 'detach unregisters mid fade');
    assert(changed.length === 0, 'detach before the peak does not change the scene');
    engine.tick(1);
    assert(transition.alpha === 0 && changed.length === 0, 'a tick after detach does nothing');
}

{
    const { engine, changed } = fakeEngine();
    const transition = new BeeTransition({ engine });
    const unknown = warnsOf(() => transition.to('missing'));
    assert(unknown.value === false, 'unknown scene returns false');
    assert(unknown.messages.length === 1, 'unknown scene warns once');
    assert(unknown.messages[0].includes('missing'), 'unknown scene warning names the scene');
    assert(changed.length === 0, 'unknown scene does not change');
    assert(transition.isBusy() === false && transition.alpha === 0, 'unknown scene does not start a fade');

    const loose = new BeeTransition();
    const detached = warnsOf(() => loose.to('day'));
    assert(detached.value === false, 'not attached returns false');
    assert(detached.messages.length === 1, 'not attached warns once');
    assert(loose.alpha === 0 && loose.isBusy() === false, 'not attached does not change state');

    const noScenes = fakeEngine();
    noScenes.engine.scenes = null;
    const bare = new BeeTransition({ engine: noScenes.engine });
    const missing = warnsOf(() => bare.to('day'));
    assert(missing.value === false && missing.messages.length === 1, 'missing scenes warns once and returns false');
}

{
    const { engine } = fakeEngine();
    const transition = new BeeTransition({ engine });
    const ctx = ctxOf();
    transition.draw(ctx);
    assert(ctx.ops.length === 0, 'alpha 0 does not draw');
    transition.draw(null);
    transition.to('night', { duration: 500, color: '#fff' });
    engine.tick(0.25);
    transition.draw(ctx);
    assert(ctx.ops[0] === 'save', 'draw saves');
    assert(ctx.ops[1][0] === 'setTransform' && ctx.ops[1][1] === 1 && ctx.ops[1][5] === 0, 'draw resets the transform');
    const fill = ctx.ops[2];
    assert(fill[0] === 'fill' && fill[1] === '#fff' && fill[2] === 0.5, 'draw uses color and alpha');
    assert(fill[3] === 0 && fill[4] === 0 && fill[5] === 800 && fill[6] === 480, 'draw covers the canvas');
    assert(ctx.ops[3] === 'restore', 'draw restores');
}

console.log('test-beetransition: ok');
