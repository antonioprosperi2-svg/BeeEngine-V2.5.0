/**
 * BeeLadybug — visual debug for the engine.
 *
 * Hitboxes stay on the game canvas (world space, inside the camera).
 * The console is a Shadow DOM panel: the game canvas is never used as a HUD,
 * and this file has no dependencies beyond BeeSpatialHash.
 * F2 shows and hides. F3 slow-motion. F4 freezes the simulation.
 * P pauses panel updates only. F8 downloads a session report.
 * It does not use F12 or tilde: on Italian layouts tilde is not a single key.
 */
import { BeeSpatialHash } from '../physics/BeeSpatialHash.js';

export const BEE_LADYBUG_DEFAULTS = Object.freeze({
    toggleKey: 'F2',
    slowKey: 'F3',
    freezeKey: 'F4',
    pauseKey: 'KeyP',
    exportKey: 'F8',
    slowScale: 0.25,
    colorActive: '#3dff6a',
    colorColliding: '#ff3b3b',
    colorInactive: '#8a8a8a',
    overlayX: 12,
    overlayY: 12
});

const PANEL_COMPACT = 360;
const PANEL_WIDE = 680;
const FPS_HISTORY = 96;
const EVENT_LIMIT = 200;
const EVENT_VISIBLE = 60;
const DOM_INTERVAL = 100;
const COLLISION_LOG_GAP = 300;

const STYLES = `
:host {
  all: initial;
  position: fixed;
  inset: 0;
  z-index: 2147483646;
  pointer-events: none;
  font-family: ui-monospace, "Cascadia Code", "Fira Code", Consolas, monospace;
  color: #e9edf5;
}
.bl-root { position: absolute; inset: 0; }
.bl-root[data-visible="false"] { display: none; }
.bl-panel {
  pointer-events: auto;
  position: absolute;
  top: 12px;
  left: 12px;
  width: 360px;
  max-width: 90vw;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  background: rgba(13, 17, 23, 0.96);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 59, 78, 0.55);
  border-radius: 10px;
  box-sizing: border-box;
  overflow: hidden;
}
.bl-panel[data-collapsed="true"] { display: none; }
.bl-panel[data-dragging="true"] .bl-head { cursor: grabbing; }
.bl-scan {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(to bottom, transparent 0 2px, rgba(0, 0, 0, 0.16) 2px 3px);
  opacity: 0.35;
}
.bl-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  margin: 8px 8px 4px;
  padding: 8px 10px;
  min-height: 28px;
  border: 1px solid #07090d;
  border-top-color: #aeb6c6;
  border-radius: 6px;
  background: linear-gradient(to bottom, #323a4a, #1a1f2a);
  box-shadow: 0 2px 0 #07090d, 0 3px 5px rgba(0, 0, 0, 0.45);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.bl-head button { cursor: pointer; touch-action: manipulation; }
.bl-pill {
  pointer-events: auto;
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  margin: 0;
  padding: 6px 12px 6px 8px;
  border: 1px solid #07090d;
  border-top-color: #aeb6c6;
  border-radius: 999px;
  background: rgba(13, 17, 23, 0.96);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  box-shadow: 0 2px 0 #07090d, 0 3px 5px rgba(0, 0, 0, 0.45);
  color: #e9edf5;
  font: 700 12px ui-monospace, Consolas, monospace;
  letter-spacing: 0.04em;
  cursor: pointer;
  touch-action: none;
  user-select: none;
}
.bl-pill[hidden] { display: none; }
.bl-pill[data-dragging="true"] { cursor: grabbing; }
.bl-mark {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ff3b4e;
  position: relative;
  flex: 0 0 auto;
  box-shadow: 0 0 0 1px rgba(255, 211, 106, 0.35);
}
.bl-mark::before, .bl-mark::after {
  content: "";
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #12080a;
  top: 4px;
}
.bl-mark::before { left: 3px; }
.bl-mark::after { right: 3px; }
.bl-title {
  color: #ffd36a;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  white-space: nowrap;
}
.bl-mode-wrap { margin-left: auto; display: inline-flex; align-items: center; gap: 5px; }
.bl-mode {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #3eea7a;
  border: 1px solid rgba(62, 234, 122, 0.45);
  border-radius: 6px;
  padding: 4px 6px;
}
.bl-mode[data-mode="FREEZE"] { color: #ff3b4e; border-color: rgba(255, 59, 78, 0.55); }
.bl-mode[data-mode="SLOW"] { color: #ffd36a; border-color: rgba(255, 211, 106, 0.55); }
.bl-size {
  appearance: none;
  margin: 0;
  padding: 4px 6px;
  border: 1px solid #07090d;
  border-top-color: #8fdfff;
  border-radius: 6px;
  background: linear-gradient(to bottom, #243038, #12181c);
  box-shadow: 0 1px 0 #07090d;
  color: #6ee7ff;
  font: 700 12px ui-monospace, Consolas, monospace;
  letter-spacing: 0.08em;
  cursor: pointer;
}
.bl-scroll {
  overflow: auto;
  min-height: 0;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  background: rgba(13, 17, 23, 0.96);
}
.bl-section-toggle {
  display: block;
  width: 100%;
  margin: 0;
  padding: 6px 10px;
  border: 0;
  border-top: 1px solid rgba(255, 59, 78, 0.28);
  background: rgba(13, 17, 23, 0.96);
  color: #ffd36a;
  font: 700 12px ui-monospace, Consolas, monospace;
  letter-spacing: 0.14em;
  text-align: left;
  cursor: pointer;
}
.bl-section-toggle::before { content: "▾  "; }
.bl-section[data-open="false"] > .bl-section-toggle::before { content: "▸  "; }
.bl-section[data-open="false"] > .bl-section-body { display: none; }
.bl-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px 12px;
  padding: 8px 12px 6px;
  font-size: 12px;
  color: #d0d6e2;
}
.bl-stats b { color: #fff; font-weight: 700; }
.bl-graph-wrap { padding: 0 12px 8px; }
.bl-graph {
  display: block;
  width: 100%;
  height: 52px;
  background: #05060a;
  border: 1px solid rgba(255, 211, 106, 0.16);
}
.bl-graph-label {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #d0d6e2;
  margin-top: 3px;
  letter-spacing: 0.06em;
}
.bl-legend {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  padding: 4px 10px 2px;
  color: #d0d6e2;
  font-size: 12px;
}
.bl-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 5px;
  border-radius: 50%;
}
.bl-dot.error { background: #ff6b7d; }
.bl-dot.warning { background: #ffd36a; }
.bl-dot.info { background: #6ee7ff; }
.bl-dot.ok { background: #3eea7a; }
.bl-console {
  flex: 1 1 auto;
  min-height: 120px;
  max-height: 220px;
  overflow: auto;
  font-size: 12px;
  line-height: 1.45;
}
.bl-line { padding: 3px 10px; white-space: normal; word-break: break-word; }
.bl-line:nth-child(even) { background: rgba(255, 255, 255, 0.055); }
.bl-line .t { color: #8b93a7; margin-right: 8px; }
.bl-line .sev { font-weight: 700; margin-right: 8px; letter-spacing: 0.04em; }
.bl-line.error .sev, .bl-line.error .m { color: #ff6b7d; }
.bl-line.warning .sev, .bl-line.warning .m { color: #ffd36a; }
.bl-line.info .sev { color: #6ee7ff; }
.bl-line.info .m { color: #d0d6e2; }
.bl-line.ok .sev, .bl-line.ok .m { color: #3eea7a; }
.bl-foot {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 10px;
  border-top: 1px solid rgba(255, 59, 78, 0.22);
  background: rgba(13, 17, 23, 0.96);
}
.bl-btn {
  appearance: none;
  min-height: 28px;
  padding: 6px 10px;
  border-radius: 6px;
  background: linear-gradient(to bottom, #323a4a, #1a1f2a);
  color: #fff6d8;
  border: 1px solid #07090d;
  border-top-color: #aeb6c6;
  box-shadow: 0 2px 0 #07090d, 0 3px 5px rgba(0, 0, 0, 0.45);
  font: 700 12px ui-monospace, Consolas, monospace;
  letter-spacing: 0.04em;
  cursor: pointer;
}
.bl-btn:hover { background: linear-gradient(to bottom, #455066, #242b38); color: #fff; }
.bl-btn[data-hot="true"] {
  background: #ff3b4e;
  border-color: #6e1020;
  border-top-color: #ffb3bc;
  color: #0d1117;
}
.bl-hint { color: #8b93a7; font-size: 11px; margin-left: auto; }
`;

function finite(value) {
    return typeof value === 'number' && Number.isFinite(value);
}

function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
        return performance.now();
    }
    return Date.now();
}

function pad(value) {
    return String(value).padStart(2, '0');
}

function fileStamp(date) {
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
}

function clockText(date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function isTypingTarget(event) {
    const target = event && event.target;
    if (!target || typeof target !== 'object') return false;
    const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable === true;
}

function disarm(button) {
    button.addEventListener('mousedown', (event) => {
        if (typeof event.preventDefault === 'function') event.preventDefault();
    });
    button.addEventListener('click', () => {
        if (typeof button.blur === 'function') button.blur();
    });
}

export class BeeLadybug {
    /**
     * @param {object} engine BeeEngine instance
     * @param {Partial<typeof BEE_LADYBUG_DEFAULTS>} [options]
     */
    constructor(engine, options = {}) {
        this.engine = engine;
        this.configure(options);

        this.enabled = false;
        this.#entities = [];
        this.#colliding = new Set();
        this.#hash = new BeeSpatialHash();
        this.#boxes = [];
        this.#boxMap = new Map();
        this.#buttons = [];
        this.#onKeyDown = (event) => this.#handleKey(event);
        this.#onPointerMove = (event) => this.#pointerMove(event);
        this.#onPointerUp = (event) => this.#pointerUp(event);
        this.#onResize = () => this.#clampPanel();
        this.#bound = false;
        this.#host = null;
        this.#els = null;
        this.#wide = false;
        this.#pill = false;
        this.#drag = null;
        this.#ignorePillClick = false;
        this.#placed = false;
        this.#hudPaused = false;
        this.#events = [];
        this.#logVersion = 0;
        this.#paintedLog = -1;
        this.#lastDom = 0;
        this.#fpsSamples = [];
        this.#fpsMin = Infinity;
        this.#fpsMax = 0;
        this.#fpsSum = 0;
        this.#fpsCount = 0;
        this.#lastFps = 0;
        this.#fpsBand = null;
        this.#seenPairs = null;
        this.#lastPairLog = 0;
        this.#seenState = null;
        this.#pairCount = 0;
        this.#activeCount = 0;
    }

    #entities;
    #colliding;
    #hash;
    #boxes;
    #boxMap;
    #buttons;
    #onKeyDown;
    #onPointerMove;
    #onPointerUp;
    #onResize;
    #bound;
    #host;
    #els;
    #wide;
    #pill;
    #drag;
    #ignorePillClick;
    #placed;
    #hudPaused;
    #events;
    #logVersion;
    #paintedLog;
    #lastDom;
    #fpsSamples;
    #fpsMin;
    #fpsMax;
    #fpsSum;
    #fpsCount;
    #lastFps;
    #fpsBand;
    #seenPairs;
    #lastPairLog;
    #seenState;
    #pairCount;
    #activeCount;

    configure(options = {}) {
        const cfg = { ...BEE_LADYBUG_DEFAULTS, ...options };
        this.toggleKey = cfg.toggleKey;
        this.slowKey = cfg.slowKey;
        this.freezeKey = cfg.freezeKey;
        this.pauseKey = cfg.pauseKey;
        this.exportKey = cfg.exportKey;
        this.slowScale = cfg.slowScale;
        this.colorActive = cfg.colorActive;
        this.colorColliding = cfg.colorColliding;
        this.colorInactive = cfg.colorInactive;
        this.overlayX = cfg.overlayX;
        this.overlayY = cfg.overlayY;
        return this;
    }

    attach() {
        if (this.#bound) return this;
        if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return this;
        window.addEventListener('keydown', this.#onKeyDown);
        this.#bound = true;
        return this;
    }

    detach() {
        if (!this.#bound) return this;
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
            window.removeEventListener('keydown', this.#onKeyDown);
        }
        this.#bound = false;
        return this;
    }

    destroy() {
        this.detach();
        this.enabled = false;
        this.#removePanel();
        this.#entities.length = 0;
        this.#colliding.clear();
        this.#buttons.length = 0;
        this.#events.length = 0;
        this.engine = null;
    }

    show() {
        this.enabled = true;
        this.#setVisible(true);
        this.#watchSignals();
        this.#captureFps();
        this.#paint();
        return this;
    }

    hide() {
        this.enabled = false;
        this.#setVisible(false);
        return this;
    }

    toggle() {
        if (this.enabled) this.hide();
        else this.show();
        return this;
    }

    applySlowMo() {
        const time = this.engine && this.engine.time;
        if (!time) return this;
        if (time.paused && typeof time.resume === 'function') time.resume();
        const next = time.timeScale === this.slowScale ? 1 : this.slowScale;
        if (this.engine && typeof this.engine.setTimeScale === 'function') this.engine.setTimeScale(next);
        this.#paintControls();
        return this;
    }

    toggleFreeze() {
        const time = this.engine && this.engine.time;
        if (!time || typeof time.togglePause !== 'function') return this;
        time.togglePause();
        this.#paintControls();
        return this;
    }

    restoreRealtime() {
        const time = this.engine && this.engine.time;
        if (!time) return this;
        if (time.paused && typeof time.resume === 'function') time.resume();
        if (this.engine && typeof this.engine.setTimeScale === 'function') this.engine.setTimeScale(1);
        this.#paintControls();
        return this;
    }

    #handleKey(event) {
        if (!event || event.repeat) return;
        const prevent = () => {
            if (typeof event.preventDefault === 'function') event.preventDefault();
        };

        if (event.code === this.toggleKey) {
            prevent();
            this.toggle();
            return;
        }

        if (!this.enabled) return;

        if (event.code === this.slowKey) {
            prevent();
            this.applySlowMo();
            return;
        }

        if (event.code === this.freezeKey) {
            prevent();
            this.toggleFreeze();
            return;
        }

        if (event.code === this.pauseKey) {
            if (isTypingTarget(event)) return;
            prevent();
            this.#toggleHudPause();
            return;
        }

        if (event.code === this.exportKey) {
            prevent();
            this.#exportReport();
        }
    }

    #collectEntities() {
        const list = this.#entities;
        list.length = 0;
        const seen = new Set();

        const visit = (entity) => {
            if (!entity || entity.destroyed || seen.has(entity)) return;
            seen.add(entity);
            list.push(entity);
            const kids = entity.children;
            if (!kids) return;
            for (let i = 0; i < kids.length; i++) {
                visit(kids[i]);
            }
        };

        const engine = this.engine;
        if (!engine) return list;
        const roots = engine.entities;
        if (roots) {
            for (let i = 0; i < roots.length; i++) visit(roots[i]);
        }

        const scene = engine.scenes && engine.scenes.currentScene
            ? engine.scenes.currentScene
            : engine.currentScene;
        if (scene && scene.entities) {
            for (let i = 0; i < scene.entities.length; i++) visit(scene.entities[i]);
        }

        const groups = engine.collisions && engine.collisions.groups;
        if (groups && typeof groups.values === 'function') {
            for (const bucket of groups.values()) {
                if (!bucket) continue;
                for (let i = 0; i < bucket.length; i++) visit(bucket[i]);
            }
        }

        const phys = engine.physics && engine.physics.bodies;
        if (phys) {
            for (let i = 0; i < phys.length; i++) {
                visit(phys[i].entity);
            }
        }

        return list;
    }

    #aabbOf(entity) {
        const engine = this.engine;
        if (engine && typeof engine.getEntityDrawBounds === 'function') {
            return engine.getEntityDrawBounds(entity);
        }
        if (!entity) return null;
        return {
            x: typeof entity.worldX === 'number' ? entity.worldX : entity.x,
            y: typeof entity.worldY === 'number' ? entity.worldY : entity.y,
            width: entity.width ?? 0,
            height: entity.height ?? 0
        };
    }

    #refreshCollisions(list) {
        const colliding = this.#colliding;
        colliding.clear();

        const hash = this.#hash;
        const boxes = this.#boxes;
        const map = this.#boxMap;
        hash.clear();
        map.clear();
        boxes.length = list.length;
        let pairs = 0;

        for (let i = 0; i < list.length; i++) {
            const bounds = this.#aabbOf(list[i]);
            const box = bounds && bounds.width > 0 && bounds.height > 0 ? bounds : null;
            boxes[i] = box;
            if (box) {
                hash.insert(list[i], box);
                map.set(list[i], box);
            }
        }

        hash.forEachPair((entityA, entityB) => {
            const a = map.get(entityA);
            const b = map.get(entityB);
            if (!a || !b) return;
            if (
                a.x < b.x + b.width &&
                a.x + a.width > b.x &&
                a.y < b.y + b.height &&
                a.y + a.height > b.y
            ) {
                pairs += 1;
                colliding.add(entityA);
                colliding.add(entityB);
            }
        });

        this.#pairCount = pairs;
        let active = 0;
        for (let i = 0; i < list.length; i++) {
            if (list[i].active !== false) active += 1;
        }
        this.#activeCount = active;
    }

    /**
     * World-space hitboxes. Call before ctx.restore() (inside the camera).
     * Green = active, red = overlapping, grey = inactive.
     */
    drawWorld(ctx) {
        if (!this.enabled || !ctx) return;

        const list = this.#collectEntities();
        this.#refreshCollisions(list);

        ctx.save();
        ctx.lineWidth = 1.5;

        for (let i = 0; i < list.length; i++) {
            const entity = list[i];
            const box = this.#aabbOf(entity);
            if (!box || box.width <= 0 || box.height <= 0) continue;

            const colliding = this.#colliding.has(entity);
            const active = entity.active !== false;
            const color = colliding
                ? this.colorColliding
                : (active ? this.colorActive : this.colorInactive);

            ctx.strokeStyle = color;
            ctx.fillStyle = colliding ? 'rgba(255, 59, 59, 0.16)' : 'rgba(61, 255, 106, 0.08)';
            ctx.fillRect(box.x, box.y, box.width, box.height);

            const xf = entity.transform;
            if (entity.body && typeof entity.body.drawDebug === 'function') {
                entity.body.drawDebug(ctx, color);
            } else if (xf && typeof xf.transformPoint === 'function') {
                const w = entity.width || box.width;
                const h = entity.height || box.height;
                const p0 = xf.transformPoint(0, 0, { x: 0, y: 0 });
                const p1 = xf.transformPoint(w, 0, { x: 0, y: 0 });
                const p2 = xf.transformPoint(w, h, { x: 0, y: 0 });
                const p3 = xf.transformPoint(0, h, { x: 0, y: 0 });
                ctx.beginPath();
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.lineTo(p3.x, p3.y);
                ctx.closePath();
                ctx.stroke();
            } else {
                ctx.strokeRect(box.x + 0.5, box.y + 0.5, box.width, box.height);
            }
        }

        ctx.restore();
    }

    /**
     * Screen-space console. The game canvas is not drawn on here.
     * DOM writes are throttled so the loop stays cheap.
     */
    drawOverlay(ctx) {
        void ctx;
        if (!this.enabled) {
            this.#setVisible(false);
            return;
        }
        this.#setVisible(true);
        this.#watchSignals();
        const now = nowMs();
        if (now - this.#lastDom < DOM_INTERVAL) return;
        this.#lastDom = now;
        this.#captureFps();
        if (this.#hudPaused) return;
        this.#paint();
    }

    /**
     * Kept for the engine loop. Buttons live in the panel, not on the canvas.
     */
    poll() {
        if (!this.enabled) return;
        const input = this.engine && this.engine.input;
        if (!input || !input.mouse || !input.mouse.wasPressed) return;
        const mx = input.mouse.x;
        const my = input.mouse.y;
        for (let i = 0; i < this.#buttons.length; i++) {
            const btn = this.#buttons[i];
            if (mx < btn.x || mx > btn.x + btn.w || my < btn.y || my > btn.y + btn.h) continue;
            if (btn.id === 'slow') this.applySlowMo();
            else if (btn.id === 'freeze') this.toggleFreeze();
            else if (btn.id === 'live') this.restoreRealtime();
            break;
        }
    }

    #sim() {
        const time = this.engine && this.engine.time;
        const scale = time && finite(time.timeScale) ? time.timeScale : 1;
        const frozen = !!(time && time.paused);
        const mode = frozen ? 'FREEZE' : (scale !== 1 ? 'SLOW' : 'RUN');
        const fps = time && finite(time.fps) ? time.fps : 0;
        const dtMs = time && finite(time.unscaledDt) ? time.unscaledDt * 1000 : 0;
        return { scale, frozen, mode, fps, dtMs };
    }

    #watchSignals() {
        const pairs = this.#pairCount;
        const now = nowMs();
        if (this.#seenPairs == null) {
            this.#seenPairs = pairs;
            if (pairs > 0) this.#log(pairs > 0 ? 'warning' : 'ok', this.#collisionText(pairs));
        } else if (pairs !== this.#seenPairs) {
            const cleared = pairs === 0;
            const started = this.#seenPairs === 0 && pairs > 0;
            if (cleared || started || now - this.#lastPairLog >= COLLISION_LOG_GAP) {
                this.#log(pairs > 0 ? 'warning' : 'ok', this.#collisionText(pairs));
                this.#seenPairs = pairs;
                this.#lastPairLog = now;
            }
        }

        const sim = this.#sim();
        const sig = `${sim.mode}|${sim.scale}`;
        if (this.#seenState == null) {
            this.#seenState = sig;
            return;
        }
        if (sig !== this.#seenState) {
            this.#seenState = sig;
            this.#log('info', `simulation ${sim.mode}  ${sim.scale.toFixed(2)}x`);
        }
    }

    #collisionText(pairs) {
        if (pairs <= 0) return 'no collisions';
        return pairs === 1 ? '1 collision' : `${pairs} collisions`;
    }

    #captureFps() {
        const sim = this.#sim();
        const fps = sim.fps;
        this.#lastFps = fps;
        if (!(fps > 0)) return;

        this.#fpsSamples.push(fps);
        if (this.#fpsSamples.length > FPS_HISTORY) this.#fpsSamples.shift();
        this.#fpsCount += 1;
        this.#fpsSum += fps;
        if (fps < this.#fpsMin) this.#fpsMin = fps;
        if (fps > this.#fpsMax) this.#fpsMax = fps;

        if (this.#fpsBand == null) {
            if (fps >= 45) this.#fpsBand = 'ok';
            else if (fps < 15) {
                this.#fpsBand = 'error';
                this.#log('error', `FPS drop ${fps.toFixed(0)}`);
            } else if (fps < 30) {
                this.#fpsBand = 'warning';
                this.#log('warning', `FPS drop ${fps.toFixed(0)}`);
            }
            return;
        }
        if (fps < 15 && this.#fpsBand !== 'error') {
            this.#fpsBand = 'error';
            this.#log('error', `FPS drop ${fps.toFixed(0)}`);
        } else if (fps < 30 && fps >= 15 && this.#fpsBand === 'ok') {
            this.#fpsBand = 'warning';
            this.#log('warning', `FPS drop ${fps.toFixed(0)}`);
        } else if (fps >= 45 && this.#fpsBand !== 'ok') {
            this.#fpsBand = 'ok';
            this.#log('ok', `FPS recovered ${fps.toFixed(0)}`);
        }
    }

    #log(severity, message) {
        const kind = severity === 'error' || severity === 'warning' || severity === 'ok' ? severity : 'info';
        const at = new Date();
        this.#events.push({
            at: at.toISOString(),
            clock: clockText(at),
            severity: kind,
            message: String(message)
        });
        if (this.#events.length > EVENT_LIMIT) this.#events.shift();
        this.#logVersion += 1;
    }

    #toggleHudPause() {
        this.#hudPaused = !this.#hudPaused;
        this.#log('info', this.#hudPaused ? 'HUD paused' : 'HUD live');
        this.#paintControls();
        if (!this.#hudPaused) this.#paint();
    }

    #setVisible(visible) {
        if (!visible) {
            if (this.#els && this.#els.root) this.#els.root.dataset.visible = 'false';
            return;
        }
        if (!this.#mount()) return;
        if (this.#els && this.#els.root) this.#els.root.dataset.visible = 'true';
    }

    #mount() {
        if (this.#host) return true;
        if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') {
            return false;
        }
        const host = document.createElement('div');
        if (typeof host.attachShadow !== 'function') return false;
        host.setAttribute('data-bee-ladybug', 'engine');
        const shadow = host.attachShadow({ mode: 'open' });
        const style = document.createElement('style');
        style.textContent = STYLES;

        const root = document.createElement('div');
        root.className = 'bl-root';
        root.dataset.visible = 'false';

        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'bl-pill';
        pill.hidden = true;
        pill.setAttribute('aria-label', 'Open BeeLadybug panel');
        const pillMark = document.createElement('span');
        pillMark.className = 'bl-mark';
        pillMark.setAttribute('aria-hidden', 'true');
        const pillFps = document.createElement('span');
        pillFps.textContent = '—';
        pill.append(pillMark, pillFps);

        const panel = document.createElement('div');
        panel.className = 'bl-panel';
        const scan = document.createElement('div');
        scan.className = 'bl-scan';
        const head = document.createElement('div');
        head.className = 'bl-head';
        const headMark = document.createElement('span');
        headMark.className = 'bl-mark';
        headMark.setAttribute('aria-hidden', 'true');
        const title = document.createElement('span');
        title.className = 'bl-title';
        title.textContent = 'BEE LADYBUG';
        const modeWrap = document.createElement('span');
        modeWrap.className = 'bl-mode-wrap';
        const mode = document.createElement('span');
        mode.className = 'bl-mode';
        mode.dataset.mode = 'RUN';
        mode.textContent = 'RUN';
        const wideBtn = document.createElement('button');
        wideBtn.type = 'button';
        wideBtn.className = 'bl-size';
        wideBtn.setAttribute('aria-pressed', 'false');
        wideBtn.setAttribute('aria-label', 'Wide panel');
        wideBtn.textContent = 'WIDE';
        const pillBtn = document.createElement('button');
        pillBtn.type = 'button';
        pillBtn.className = 'bl-size';
        pillBtn.setAttribute('aria-pressed', 'false');
        pillBtn.setAttribute('aria-label', 'Reduce to a pill');
        pillBtn.textContent = 'PILL';
        modeWrap.append(mode, wideBtn, pillBtn);
        head.append(headMark, title, modeWrap);

        const scroll = document.createElement('div');
        scroll.className = 'bl-scroll';
        const status = document.createElement('section');
        status.className = 'bl-section';
        status.dataset.section = 'status';
        status.dataset.open = 'true';
        const statusToggle = document.createElement('button');
        statusToggle.type = 'button';
        statusToggle.className = 'bl-section-toggle';
        statusToggle.dataset.sectionToggle = 'true';
        statusToggle.setAttribute('aria-expanded', 'true');
        statusToggle.textContent = 'STATUS';
        const statusBody = document.createElement('div');
        statusBody.className = 'bl-section-body';
        const stats = document.createElement('div');
        stats.className = 'bl-stats';
        const fpsValue = this.#stat(stats, 'FPS');
        const entValue = this.#stat(stats, 'ENTITIES');
        const hitValue = this.#stat(stats, 'COLLISIONS');
        const dtValue = this.#stat(stats, 'DELTA');
        const scaleValue = this.#stat(stats, 'SCALE');
        const simValue = this.#stat(stats, 'SIM');
        const graphWrap = document.createElement('div');
        graphWrap.className = 'bl-graph-wrap';
        const graph = document.createElement('canvas');
        graph.className = 'bl-graph';
        graph.width = 336;
        graph.height = 52;
        const graphLabel = document.createElement('div');
        graphLabel.className = 'bl-graph-label';
        const graphName = document.createElement('span');
        graphName.textContent = 'FPS';
        const graphStats = document.createElement('span');
        graphStats.textContent = 'min —  avg —  max —';
        graphLabel.append(graphName, graphStats);
        graphWrap.append(graph, graphLabel);
        statusBody.append(stats, graphWrap);
        status.append(statusToggle, statusBody);

        const issues = document.createElement('section');
        issues.className = 'bl-section';
        issues.dataset.section = 'events';
        issues.dataset.open = 'true';
        const issuesToggle = document.createElement('button');
        issuesToggle.type = 'button';
        issuesToggle.className = 'bl-section-toggle';
        issuesToggle.dataset.sectionToggle = 'true';
        issuesToggle.setAttribute('aria-expanded', 'true');
        issuesToggle.textContent = 'ISSUES / EVENTS';
        const issuesBody = document.createElement('div');
        issuesBody.className = 'bl-section-body';
        const legend = document.createElement('div');
        legend.className = 'bl-legend';
        for (const name of ['error', 'warning', 'info', 'ok']) {
            const item = document.createElement('span');
            const dot = document.createElement('i');
            dot.className = `bl-dot ${name}`;
            item.append(dot, name);
            legend.append(item);
        }
        const log = document.createElement('div');
        log.className = 'bl-console';
        log.setAttribute('role', 'log');
        issuesBody.append(legend, log);
        issues.append(issuesToggle, issuesBody);
        scroll.append(status, issues);

        const foot = document.createElement('div');
        foot.className = 'bl-foot';
        const slowBtn = this.#actionButton('F3 SLOW', 'slow');
        const freezeBtn = this.#actionButton('F4 STOP', 'freeze');
        const liveBtn = this.#actionButton('1x LIVE', 'live');
        const pauseBtn = this.#actionButton('P PAUSE', 'pause');
        const exportBtn = this.#actionButton('F8 EXPORT', 'export');
        const hint = document.createElement('span');
        hint.className = 'bl-hint';
        hint.textContent = 'F2 hide · P read · F8 export';
        foot.append(slowBtn, freezeBtn, liveBtn, pauseBtn, exportBtn, hint);
        panel.append(scan, head, scroll, foot);
        root.append(pill, panel);
        shadow.replaceChildren(style, root);
        document.body.appendChild(host);

        this.#host = host;
        this.#els = {
            root,
            panel,
            pill,
            pillFps,
            head,
            mode,
            wideBtn,
            pillBtn,
            fpsValue,
            entValue,
            hitValue,
            dtValue,
            scaleValue,
            simValue,
            graph,
            graphStats,
            log,
            slowBtn,
            freezeBtn,
            liveBtn,
            pauseBtn
        };

        disarm(wideBtn);
        disarm(pillBtn);
        disarm(statusToggle);
        disarm(issuesToggle);
        disarm(pill);
        wideBtn.addEventListener('click', () => this.#toggleWide());
        pillBtn.addEventListener('click', () => this.#setPill(true));
        pill.addEventListener('click', () => {
            if (this.#ignorePillClick) {
                this.#ignorePillClick = false;
                return;
            }
            this.#setPill(false);
        });
        scroll.addEventListener('click', (event) => this.#toggleSection(event));
        head.addEventListener('pointerdown', (event) => this.#pointerDown(event, head, false));
        pill.addEventListener('pointerdown', (event) => this.#pointerDown(event, pill, true));
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('resize', this.#onResize);
        }
        this.#applyWidth();
        this.#placeInitial();
        return true;
    }

    #stat(parent, label) {
        const row = document.createElement('div');
        row.append(document.createTextNode(`${label} `));
        const value = document.createElement('b');
        value.textContent = '—';
        row.append(value);
        parent.append(row);
        return value;
    }

    #actionButton(label, act) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'bl-btn';
        button.dataset.act = act;
        button.textContent = label;
        disarm(button);
        button.addEventListener('click', () => this.#onAction(act));
        return button;
    }

    #onAction(act) {
        if (act === 'slow') this.applySlowMo();
        else if (act === 'freeze') this.toggleFreeze();
        else if (act === 'live') this.restoreRealtime();
        else if (act === 'pause') this.#toggleHudPause();
        else if (act === 'export') this.#exportReport();
    }

    #toggleSection(event) {
        const target = event && event.target;
        if (!target || typeof target.closest !== 'function') return;
        const toggle = target.closest('[data-section-toggle]');
        if (!toggle || typeof toggle.closest !== 'function') return;
        const section = toggle.closest('.bl-section');
        if (!section) return;
        const open = section.dataset.open !== 'false';
        section.dataset.open = open ? 'false' : 'true';
        toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
    }

    #toggleWide() {
        this.#wide = !this.#wide;
        this.#applyWidth();
        this.#clampPanel();
        if (this.#els && this.#els.wideBtn) {
            this.#els.wideBtn.textContent = this.#wide ? 'COMPACT' : 'WIDE';
            this.#els.wideBtn.setAttribute('aria-pressed', this.#wide ? 'true' : 'false');
            this.#els.wideBtn.setAttribute('aria-label', this.#wide ? 'Compact panel' : 'Wide panel');
        }
        this.#paintGraph();
    }

    #applyWidth() {
        const panel = this.#els && this.#els.panel;
        if (!panel) return;
        const view = typeof window !== 'undefined' && finite(window.innerWidth) ? window.innerWidth : PANEL_WIDE;
        const cap = Math.max(280, Math.floor(view * 0.9));
        const want = this.#wide ? PANEL_WIDE : PANEL_COMPACT;
        panel.style.width = `${Math.min(want, cap)}px`;
    }

    #setPill(on) {
        this.#pill = on === true;
        const panel = this.#els && this.#els.panel;
        const pill = this.#els && this.#els.pill;
        if (panel) panel.dataset.collapsed = this.#pill ? 'true' : 'false';
        if (pill) pill.hidden = !this.#pill;
        if (this.#els && this.#els.pillBtn) {
            this.#els.pillBtn.setAttribute('aria-pressed', this.#pill ? 'true' : 'false');
        }
        const source = this.#pill ? panel : pill;
        const target = this.#pill ? pill : panel;
        if (source && target) {
            target.style.left = source.style.left;
            target.style.top = source.style.top;
        }
        this.#clampPanel();
        if (!this.#pill) this.#paintGraph();
    }

    #placeInitial() {
        if (this.#placed) return;
        const origin = this.#originNearCanvas();
        this.#movePanel(origin.left, origin.top);
        this.#placed = true;
        this.#clampPanel();
    }

    #originNearCanvas() {
        let left = finite(this.overlayX) ? this.overlayX : 12;
        let top = finite(this.overlayY) ? this.overlayY : 12;
        const canvas = this.engine && this.engine.canvas;
        if (canvas && typeof canvas.getBoundingClientRect === 'function') {
            const rect = canvas.getBoundingClientRect();
            if (rect && finite(rect.left) && finite(rect.top)) {
                left = rect.left + left;
                top = rect.top + top;
            }
        }
        return { left, top };
    }

    #movePanel(left, top) {
        const panel = this.#els && this.#els.panel;
        const pill = this.#els && this.#els.pill;
        const x = `${Math.round(left)}px`;
        const y = `${Math.round(top)}px`;
        if (panel) {
            panel.style.left = x;
            panel.style.top = y;
        }
        if (pill) {
            pill.style.left = x;
            pill.style.top = y;
        }
    }

    #clampPanel() {
        const el = this.#pill ? (this.#els && this.#els.pill) : (this.#els && this.#els.panel);
        if (!el || typeof window === 'undefined') return;
        const width = el.offsetWidth || el.getBoundingClientRect().width;
        const height = el.offsetHeight || el.getBoundingClientRect().height;
        if (!(width >= 2) || !(height >= 2)) return;
        if (!finite(window.innerWidth) || !finite(window.innerHeight)) return;
        const left = parseFloat(el.style.left);
        const top = parseFloat(el.style.top);
        const maxL = Math.max(0, window.innerWidth - width);
        const maxT = Math.max(0, window.innerHeight - height);
        const x = Math.min(maxL, Math.max(0, finite(left) ? left : 0));
        const y = Math.min(maxT, Math.max(0, finite(top) ? top : 0));
        this.#movePanel(x, y);
    }

    #pointerDown(event, handle, fromPill) {
        if (!handle || (event.button != null && event.button !== 0)) return;
        this.#ignorePillClick = false;
        if (!fromPill && event.target && typeof event.target.closest === 'function' && event.target.closest('button')) {
            return;
        }
        if (typeof event.preventDefault === 'function') event.preventDefault();
        const el = fromPill ? this.#els.pill : this.#els.panel;
        this.#drag = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            left: parseFloat(el.style.left) || 0,
            top: parseFloat(el.style.top) || 0,
            moved: false,
            fromPill,
            handle
        };
        el.dataset.dragging = 'true';
        if (typeof handle.setPointerCapture === 'function') {
            try { handle.setPointerCapture(event.pointerId); } catch { /* optional */ }
        }
        handle.addEventListener('pointermove', this.#onPointerMove);
        handle.addEventListener('pointerup', this.#onPointerUp);
        handle.addEventListener('pointercancel', this.#onPointerUp);
    }

    #pointerMove(event) {
        const drag = this.#drag;
        if (!drag || event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (Math.hypot(dx, dy) <= 8) return;
        drag.moved = true;
        this.#movePanel(drag.left + dx, drag.top + dy);
        this.#clampPanel();
    }

    #pointerUp(event) {
        const drag = this.#drag;
        if (!drag || event.pointerId !== drag.id) return;
        const reopen = event.type === 'pointerup' && drag.fromPill && !drag.moved;
        this.#ignorePillClick = drag.fromPill && drag.moved;
        this.#stopDrag();
        if (reopen) this.#setPill(false);
    }

    #stopDrag() {
        const drag = this.#drag;
        if (drag && drag.handle) {
            drag.handle.removeEventListener('pointermove', this.#onPointerMove);
            drag.handle.removeEventListener('pointerup', this.#onPointerUp);
            drag.handle.removeEventListener('pointercancel', this.#onPointerUp);
            if (drag.fromPill && this.#els && this.#els.pill) delete this.#els.pill.dataset.dragging;
            if (!drag.fromPill && this.#els && this.#els.panel) delete this.#els.panel.dataset.dragging;
        }
        this.#drag = null;
    }

    #removePanel() {
        this.#stopDrag();
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
            window.removeEventListener('resize', this.#onResize);
        }
        const parent = this.#host && this.#host.parentNode;
        if (parent && typeof parent.removeChild === 'function') parent.removeChild(this.#host);
        this.#host = null;
        this.#els = null;
        this.#placed = false;
    }

    #paint() {
        const els = this.#els;
        if (!els || this.#hudPaused) return;
        const sim = this.#sim();
        els.fpsValue.textContent = sim.fps > 0 ? sim.fps.toFixed(0) : '0';
        els.entValue.textContent = `${this.#activeCount} / ${this.#entities.length}`;
        els.hitValue.textContent = String(this.#pairCount);
        els.dtValue.textContent = `${sim.dtMs.toFixed(2)} ms`;
        els.scaleValue.textContent = `${sim.scale.toFixed(2)}x`;
        els.simValue.textContent = sim.mode;
        els.pillFps.textContent = sim.fps > 0 ? `${sim.fps.toFixed(0)} fps` : '—';
        const avg = this.#fpsCount ? this.#fpsSum / this.#fpsCount : 0;
        els.graphStats.textContent = this.#fpsCount
            ? `min ${this.#fpsMin.toFixed(0)}  avg ${avg.toFixed(0)}  max ${this.#fpsMax.toFixed(0)}`
            : 'min —  avg —  max —';
        this.#paintGraph();
        this.#paintControls();
        if (this.#paintedLog !== this.#logVersion) {
            this.#paintedLog = this.#logVersion;
            this.#paintLog();
        }
    }

    #paintControls() {
        const els = this.#els;
        if (!els) return;
        const sim = this.#sim();
        els.mode.textContent = sim.mode;
        els.mode.dataset.mode = sim.mode;
        els.slowBtn.dataset.hot = !sim.frozen && sim.scale !== 1 ? 'true' : 'false';
        els.freezeBtn.dataset.hot = sim.frozen ? 'true' : 'false';
        els.liveBtn.dataset.hot = !sim.frozen && sim.scale === 1 ? 'true' : 'false';
        els.pauseBtn.dataset.hot = this.#hudPaused ? 'true' : 'false';
    }

    #paintLog() {
        const log = this.#els && this.#els.log;
        if (!log || typeof document === 'undefined') return;
        const start = Math.max(0, this.#events.length - EVENT_VISIBLE);
        const nodes = [];
        if (start >= this.#events.length) {
            const empty = document.createElement('div');
            empty.className = 'bl-line info';
            const message = document.createElement('span');
            message.className = 'm';
            message.textContent = 'no events yet';
            empty.append(message);
            nodes.push(empty);
        }
        for (let i = start; i < this.#events.length; i++) {
            const item = this.#events[i];
            const line = document.createElement('div');
            line.className = `bl-line ${item.severity}`;
            const time = document.createElement('span');
            time.className = 't';
            time.textContent = item.clock;
            const badge = document.createElement('span');
            badge.className = 'sev';
            badge.textContent = item.severity.toUpperCase();
            const message = document.createElement('span');
            message.className = 'm';
            message.textContent = item.message;
            line.append(time, badge, message);
            nodes.push(line);
        }
        log.replaceChildren(...nodes);
        log.scrollTop = log.scrollHeight;
    }

    #paintGraph() {
        const canvas = this.#els && this.#els.graph;
        if (!canvas || this.#pill || typeof canvas.getContext !== 'function') return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const dpr = typeof window !== 'undefined' && finite(window.devicePixelRatio)
            ? Math.min(window.devicePixelRatio, 2)
            : 1;
        const cssW = canvas.clientWidth || 336;
        const cssH = canvas.clientHeight || 52;
        if (cssW < 2 || cssH < 2) return;
        const pixelW = Math.round(cssW * dpr);
        const pixelH = Math.round(cssH * dpr);
        if (canvas.width !== pixelW || canvas.height !== pixelH) {
            canvas.width = pixelW;
            canvas.height = pixelH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssW, cssH);
        ctx.fillStyle = '#05060a';
        ctx.fillRect(0, 0, cssW, cssH);
        ctx.strokeStyle = 'rgba(255, 211, 106, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, Math.floor(cssH / 2) + 0.5);
        ctx.lineTo(cssW, Math.floor(cssH / 2) + 0.5);
        ctx.stroke();
        const values = this.#fpsSamples;
        if (!values.length) return;
        let min = Infinity;
        let max = -Infinity;
        for (let i = 0; i < values.length; i++) {
            if (values[i] < min) min = values[i];
            if (values[i] > max) max = values[i];
        }
        const span = max - min || 1;
        ctx.beginPath();
        for (let i = 0; i < values.length; i++) {
            const x = (i / Math.max(values.length - 1, 1)) * (cssW - 2) + 1;
            const y = cssH - 3 - ((values[i] - min) / span) * (cssH - 6);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#ff3b4e';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }

    #exportReport() {
        if (this.engine) {
            const list = this.#collectEntities();
            this.#refreshCollisions(list);
        }
        const sim = this.#sim();
        const when = new Date();
        const stamp = fileStamp(when);
        const view = this.#viewport();
        const counts = { error: 0, warning: 0, info: 0, ok: 0 };
        for (let i = 0; i < this.#events.length; i++) {
            const kind = this.#events[i].severity;
            if (counts[kind] != null) counts[kind] += 1;
        }
        const avg = this.#fpsCount ? this.#fpsSum / this.#fpsCount : 0;
        const rows = this.#events.map((item) => (
            `<tr class="sev-${item.severity}"><td>${escapeHtml(item.clock)}</td><td>${escapeHtml(item.severity)}</td><td>${escapeHtml(item.message)}</td></tr>`
        )).join('');
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BeeLadybug report ${escapeHtml(stamp)}</title>
<style>
  body { margin: 0; background: #07080c; color: #f1f2f6; font: 14px/1.45 ui-monospace, Consolas, monospace; }
  main { max-width: 900px; margin: 0 auto; padding: 28px 22px 64px; }
  h1 { margin: 0 0 8px; color: #ff3b4e; font-size: 22px; }
  h2 { margin: 28px 0 10px; font-size: 13px; letter-spacing: 0.14em; color: #8b91a3; }
  .meta { color: #8b91a3; }
  .counts { display: flex; gap: 10px; flex-wrap: wrap; }
  .count { padding: 8px 12px; background: #101218; border: 1px solid #2a2e3a; }
  .count b { display: block; font-size: 20px; }
  .count.error b { color: #ff3b4e; }
  .count.warning b { color: #ffd36a; }
  .count.info b { color: #6ee7ff; }
  .count.ok b { color: #3dd68c; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 7px 8px; border-bottom: 1px solid #2a2e3a; }
  th { color: #8b91a3; }
  tr.sev-error td { color: #ff8b96; }
  tr.sev-warning td { color: #ffd36a; }
  tr.sev-info td { color: #d5d8e2; }
  tr.sev-ok td { color: #3dd68c; }
</style>
</head>
<body>
<main>
  <h1>BeeLadybug report ${escapeHtml(stamp)}</h1>
  <p class="meta">${escapeHtml(when.toISOString())}<br>
  viewport ${escapeHtml(view.width)}×${escapeHtml(view.height)}</p>
  <h2>SNAPSHOT</h2>
  <p>FPS min ${escapeHtml(this.#fpsCount ? this.#fpsMin.toFixed(1) : '—')}
  · avg ${escapeHtml(this.#fpsCount ? avg.toFixed(1) : '—')}
  · max ${escapeHtml(this.#fpsCount ? this.#fpsMax.toFixed(1) : '—')}
  · now ${escapeHtml(sim.fps.toFixed(1))}<br>
  entities ${escapeHtml(this.#activeCount)} active / ${escapeHtml(this.#entities.length)} total<br>
  collisions ${escapeHtml(this.#pairCount)}<br>
  scale ${escapeHtml(sim.scale.toFixed(2))}x · ${escapeHtml(sim.mode)}</p>
  <h2>SEVERITY</h2>
  <div class="counts">
    <div class="count error"><b>${counts.error}</b>error</div>
    <div class="count warning"><b>${counts.warning}</b>warning</div>
    <div class="count info"><b>${counts.info}</b>info</div>
    <div class="count ok"><b>${counts.ok}</b>ok</div>
  </div>
  <h2>EVENTS</h2>
  <table>
    <thead><tr><th>time</th><th>severity</th><th>message</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="3">no events</td></tr>'}</tbody>
  </table>
</main>
</body>
</html>`;
        this.#download(`report-${stamp}.html`, html);
    }

    #viewport() {
        if (typeof window !== 'undefined' && finite(window.innerWidth) && finite(window.innerHeight)) {
            return { width: Math.round(window.innerWidth), height: Math.round(window.innerHeight) };
        }
        const canvas = this.engine && this.engine.canvas;
        if (canvas && finite(canvas.width) && finite(canvas.height)) {
            return { width: canvas.width, height: canvas.height };
        }
        return { width: 0, height: 0 };
    }

    #download(filename, html) {
        if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return;
        if (typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();
        if (typeof setTimeout === 'function') setTimeout(() => URL.revokeObjectURL(url), 1500);
        else URL.revokeObjectURL(url);
    }
}
