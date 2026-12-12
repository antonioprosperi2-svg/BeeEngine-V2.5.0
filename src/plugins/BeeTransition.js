/**
 * BeeTransition — fade out, change scene, fade in.
 * Timing uses engine.onTick and time.unscaledDt, so the cover still moves
 * while the game is paused. The tick never draws: it runs before clearRect.
 * The game calls draw(ctx) last in scene.draw. This file has no dependencies
 * and the engine does not load it.
 */

function finite(value) {
    return typeof value === 'number' && Number.isFinite(value);
}

export class BeeTransition {
    /**
     * @param {{ engine?: object }} [options]
     */
    constructor(options = {}) {
        const opts = options && typeof options === 'object' ? options : {};
        /** @type {object|null} */
        this.engine = null;
        /** Called once when the fade-in ends, or right after an instant change. */
        this.onDone = null;

        this.#alpha = 0;
        this.#color = '#000';
        this.#phase = 'idle';
        this.#half = 0;
        this.#age = 0;
        this.#sceneName = '';
        this.#off = null;

        if (opts.engine) this.attach(opts.engine);
    }

    #alpha;
    #color;
    /** @type {'idle'|'out'|'in'} */
    #phase;
    /** Seconds for the current half (out, then in). */
    #half;
    #age;
    #sceneName;
    /** @type {Function|null} unsubscribe from onTick */
    #off;

    /** Cover opacity, 0 transparent to 1 opaque. */
    get alpha() {
        return this.#alpha;
    }

    /** True from the start of a fade until it goes idle. An instant change is never busy. */
    isBusy() {
        return this.#phase !== 'idle';
    }

    /**
     * Registers the plugin as `'transition'` and subscribes one tick hook.
     * A second attach does not add another hook.
     * @param {object} engine
     */
    attach(engine) {
        this.engine = engine || null;
        if (this.engine && typeof this.engine.registerPlugin === 'function') {
            this.engine.registerPlugin('transition', this);
        }
        if (typeof this.#off !== 'function' && this.engine && typeof this.engine.onTick === 'function') {
            const off = this.engine.onTick((time) => this.#step(time));
            this.#off = typeof off === 'function' ? off : () => {};
        }
        return this;
    }

    /** Turns off the tick, unregisters `'transition'`, and clears the cover. */
    detach() {
        if (typeof this.#off === 'function') this.#off();
        this.#off = null;
        if (this.engine && typeof this.engine.unregisterPlugin === 'function') {
            this.engine.unregisterPlugin('transition');
        }
        this.#stop();
        this.engine = null;
        return this;
    }

    /**
     * Fade out, change scene once, fade in.
     * `duration` is milliseconds for each half. `0`, a negative number, or a
     * non-finite number changes the scene immediately and calls `onDone`.
     * Ignored while a transition is already running.
     * @param {string} sceneName
     * @param {{ duration?: number, color?: string }} [options]
     * @returns {boolean} true when a transition starts
     */
    to(sceneName, options = {}) {
        if (this.#phase !== 'idle') return false;
        if (!this.#canChange(sceneName)) return false;

        const opts = options && typeof options === 'object' ? options : {};
        const duration = opts.duration === undefined ? 500 : opts.duration;
        const color = typeof opts.color === 'string' && opts.color.trim() !== '' ? opts.color : '#000';

        if (!finite(duration) || duration <= 0) {
            this.engine.scenes.change(sceneName);
            this.#stop();
            this.#finish();
            return true;
        }

        this.#color = color;
        this.#sceneName = sceneName;
        this.#half = duration / 1000;
        this.#age = 0;
        this.#alpha = 0;
        this.#phase = 'out';
        return true;
    }

    /**
     * Full-canvas cover in screen space. Does nothing when alpha is 0.
     * @param {CanvasRenderingContext2D|null|undefined} ctx
     */
    draw(ctx) {
        if (this.#alpha === 0 || !ctx) return;
        const canvas = ctx.canvas;
        const width = canvas ? canvas.width : 0;
        const height = canvas ? canvas.height : 0;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = this.#alpha;
        ctx.fillStyle = this.#color;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    /**
     * Advances the fade. Never draws: onTick runs before clearRect.
     * @param {{ unscaledDt?: number }} time
     */
    #step(time) {
        if (this.#phase === 'idle') return;
        let dt = time && finite(time.unscaledDt) ? time.unscaledDt : 0;
        if (dt < 0) dt = 0;

        if (this.#phase === 'out') {
            this.#age += dt;
            if (this.#age < this.#half) {
                this.#alpha = this.#age / this.#half;
                return;
            }
            dt = this.#age - this.#half;
            this.#alpha = 1;
            this.#phase = 'in';
            this.#age = 0;
            this.engine.scenes.change(this.#sceneName);
        }

        if (this.#phase !== 'in') return;
        this.#age += dt;
        if (this.#age < this.#half) {
            this.#alpha = 1 - this.#age / this.#half;
            return;
        }
        this.#stop();
        this.#finish();
    }

    #canChange(sceneName) {
        const engine = this.engine;
        const scenes = engine && engine.scenes;
        if (!engine || !scenes || typeof scenes.has !== 'function' || typeof scenes.change !== 'function') {
            console.warn('BeeTransition.to: not attached, or engine.scenes is missing');
            return false;
        }
        if (!scenes.has(sceneName)) {
            console.warn(`BeeTransition.to: unknown scene "${sceneName}"`);
            return false;
        }
        return true;
    }

    #stop() {
        this.#alpha = 0;
        this.#phase = 'idle';
        this.#age = 0;
        this.#half = 0;
        this.#sceneName = '';
    }

    #finish() {
        const done = this.onDone;
        if (typeof done === 'function') done();
    }
}
