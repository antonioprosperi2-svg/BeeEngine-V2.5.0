import { readFileSync } from 'node:fs';
import { BeePost } from '../src/plugins/BeePost.js';
import { BeePost as FromIndex } from '../src/plugins/index.js';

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

function throws(fn) {
    try {
        fn();
    } catch {
        return true;
    }
    return false;
}

function fakeEngine() {
    const plugins = new Map();
    return {
        registerPlugin(name, plugin) { plugins.set(name, plugin); },
        unregisterPlugin(name) { plugins.delete(name); },
        plugin(name) { return plugins.get(name) || null; }
    };
}

function ctxOf(width = 4, height = 1, pixels = null) {
    const data = pixels ? Uint8ClampedArray.from(pixels) : new Uint8ClampedArray(width * height * 4);
    const ops = [];
    const ctx = {
        canvas: { width, height },
        fillStyle: '',
        globalAlpha: 1,
        ops,
        data,
        getImageData() {
            ops.push('getImageData');
            return { data, width, height };
        },
        putImageData() {
            ops.push('putImageData');
        },
        save() { ops.push('save'); },
        restore() { ops.push('restore'); },
        fillRect(x, y, w, h) {
            ops.push(['fill', this.fillStyle, this.globalAlpha, x, y, w, h]);
        },
        translate(x, y) { ops.push(['translate', x, y]); }
    };
    return ctx;
}

assert(FromIndex === BeePost, 'src/plugins/index.js esporta BeePost');

{
    const source = readFileSync(new URL('../src/plugins/BeePost.js', import.meta.url), 'utf8');
    assert(!/^\s*import\s/m.test(source), 'BeePost.js non importa nulla');
    assert(!source.includes('onTick'), 'BeePost.js non usa onTick');
    assert(!source.includes('engine.loop'), 'BeePost.js non tocca engine.loop');
    assert(!source.includes('addEventListener'), 'BeePost.js non ascolta eventi');
    const engineSource = readFileSync(new URL('../BeeEngine.js', import.meta.url), 'utf8');
    assert(!engineSource.includes('BeePost'), 'BeeEngine.js non nomina BeePost');
}

{
    const engine = fakeEngine();
    const post = new BeePost({ engine });
    assert(engine.plugin('post') === post, 'il costruttore registra "post"');
    post.fadeTo(1, 0);
    post.detach();
    assert(engine.plugin('post') === null && post.engine === null, 'detach smonta');
    const ctx = ctxOf();
    post.draw(ctx);
    assert(!ctx.ops.some((op) => Array.isArray(op) && op[0] === 'fill'), 'detach ferma il fade');
    post.attach(engine);
    assert(engine.plugin('post') === post, 'attach registra di nuovo');
}

{
    const post = new BeePost();
    const ctx = ctxOf();
    post.fadeTo(1, 1);
    post.update(0.5);
    post.draw(ctx);
    const first = ctx.ops.find((op) => Array.isArray(op) && op[1] === '#000000');
    assert(first && Math.abs(first[2] - 0.5) < 1e-9, 'fade a metà durata è alpha 0.5');

    post.fadeTo(0, 1);
    post.update(0.5);
    post.draw(ctx);
    const fills = ctx.ops.filter((op) => Array.isArray(op) && op[1] === '#000000');
    assert(Math.abs(fills[1][2] - 0.25) < 1e-9, 'un nuovo fade riparte dall\'alpha già raggiunta');

    post.fadeTo(1, 0);
    post.draw(ctx);
    const snapped = ctx.ops.filter((op) => Array.isArray(op) && op[1] === '#000000');
    assert(snapped[snapped.length - 1][2] === 1, 'durata 0 scatta all\'alpha');

    const bad = warnsOf(() => post.fadeTo(NaN, 1).fadeTo(1, Infinity).fadeTo('x', 1));
    assert(bad.messages.length === 3 && bad.value === post, 'alpha o durata non valide avvisano e non lanciano');
}

{
    const post = new BeePost();
    const ctx = ctxOf();
    post.flash('#ff0000', 1);
    post.update(0.5);
    post.flash('#00ff00', 1);
    post.draw(ctx);
    const flash = ctx.ops.find((op) => Array.isArray(op) && op[0] === 'fill' && op[1] === '#00ff00');
    assert(flash && flash[2] === 1, 'un nuovo flash sostituisce il precedente e ricomincia');
    post.update(1);
    ctx.ops.length = 0;
    post.draw(ctx);
    assert(!ctx.ops.some((op) => Array.isArray(op) && op[1] === '#00ff00'), 'a fine durata il flash non si disegna');
    const bad = warnsOf(() => post.flash('', 1).flash('#fff', NaN));
    assert(bad.messages.length === 2, 'flash non valido avvisa');
}

{
    const post = new BeePost();
    post.shake(10, 1);
    const born = post.getOffset();
    assert(Math.abs(born.x) <= 10 && Math.abs(born.y) <= 10, 'lo shake nasce dentro l\'ampiezza');
    born.x = 999;
    assert(post.getOffset().x !== 999, 'getOffset ritorna una copia');
    for (let i = 0; i < 10; i++) {
        post.update(0.05);
        const offset = post.getOffset();
        assert(Math.abs(offset.x) <= 10 && Math.abs(offset.y) <= 10, 'lo shake resta dentro l\'ampiezza');
    }
    post.update(2);
    const done = post.getOffset();
    assert(done.x === 0 && done.y === 0, 'a fine durata l\'offset è zero');

    post.shake(4, 1);
    const ctx = ctxOf();
    assert(throws(() => post.applyShake(null)) === false, 'applyShake senza ctx non lancia');
    post.applyShake(ctx);
    const moved = ctx.ops.find((op) => Array.isArray(op) && op[0] === 'translate');
    const offset = post.getOffset();
    assert(moved[1] === offset.x && moved[2] === offset.y, 'applyShake trasla dell\'offset corrente');
    const bad = warnsOf(() => post.shake(-1, 1).shake(1, NaN));
    assert(bad.messages.length === 2, 'shake non valido avvisa');
}

{
    const post = new BeePost();
    assert(throws(() => post.draw(null)) === false && throws(() => post.draw(undefined)) === false, 'draw senza ctx non lancia');

    const map = { '#f00': '#0f0', '#336699': '#abcdef', red: '#ffffff', '#11223344': '#000000' };
    const warned = warnsOf(() => post.setPalette(map));
    assert(warned.messages.length === 2, 'i formati diversi da #rgb e #rrggbb si ignorano con un avviso');
    map['#f00'] = '#00f';

    const pixels = [255, 0, 0, 255, 51, 102, 153, 255, 10, 20, 30, 255, 1, 2, 3, 128];
    const ctx = ctxOf(4, 1, pixels);
    post.draw(ctx);
    assert(ctx.data[0] === 0 && ctx.data[1] === 255 && ctx.data[2] === 0, '#rgb espanso e convertito una volta sola');
    assert(ctx.data[4] === 0xab && ctx.data[5] === 0xcd && ctx.data[6] === 0xef, '#rrggbb sostituito');
    assert(ctx.data[8] === 10 && ctx.data[9] === 20 && ctx.data[10] === 30, 'un colore fuori mappa resta');
    assert(ctx.data[15] === 128, 'l\'alpha del pixel non cambia');
    assert(ctx.ops[0] === 'getImageData' && ctx.ops[1] === 'putImageData', 'la palette passa prima delle coperture');

    post.setPalette(null);
    ctx.ops.length = 0;
    post.draw(ctx);
    assert(!ctx.ops.includes('getImageData'), 'setPalette(null) non legge più il canvas');
}

{
    const post = new BeePost();
    post.fadeTo(1, 0);
    post.setPalette({ '#000000': '#ffffff' });
    let reads = 0;
    const ctx = ctxOf();
    ctx.getImageData = () => {
        reads += 1;
        const error = new Error('tainted');
        error.name = 'SecurityError';
        throw error;
    };
    const first = warnsOf(() => post.draw(ctx));
    assert(first.messages.length === 1, 'SecurityError: un solo avviso');
    assert(/palette spenta/.test(first.messages[0]), 'l\'avviso dice che la palette si spegne');
    assert(reads === 1, 'getImageData è stato chiamato');
    assert(ctx.ops.some((op) => Array.isArray(op) && op[1] === '#000000'), 'dopo l\'errore il fade si disegna lo stesso');
    const second = warnsOf(() => post.draw(ctx));
    assert(second.messages.length === 0 && reads === 1, 'il frame dopo non riprova e non avvisa');
}

console.log('BeePost tests ok');
