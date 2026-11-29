import { BeeEngine } from '../BeeEngine.js';
import { BeePost } from '../src/plugins/index.js';

const gioco = new BeeEngine('testCanvas', 800, 480);
window.gioco = gioco;

const post = new BeePost({ engine: gioco });

let x = 80;
let covered = false;
let paletteOn = false;

const scene = {
    entities: [],

    update(dt, input) {
        post.update(dt);
        x += dt * 80;
        if (x > 640) x = 80;
        if (!input) return;
        if (input.wasPressed('KeyF')) {
            covered = !covered;
            post.fadeTo(covered ? 0.75 : 0, 0.45);
        }
        if (input.wasPressed('KeyG')) post.flash('#fff4d6', 0.35);
        if (input.wasPressed('KeyS')) post.shake(12, 0.4);
        if (input.wasPressed('KeyP')) {
            paletteOn = !paletteOn;
            post.setPalette(paletteOn ? { '#24506a': '#c45c26', '#ffd166': '#7dd3fc' } : null);
        }
    },

    drawWorld(ctx) {
        post.applyShake(ctx);
        ctx.fillStyle = '#12141c';
        ctx.fillRect(0, 0, 800, 480);
        ctx.fillStyle = '#24506a';
        ctx.fillRect(80, 200, 220, 120);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(x, 236, 48, 48);
    },

    draw(ctx) {
        post.draw(ctx);
        ctx.fillStyle = '#ffe08a';
        ctx.font = '14px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('F fade · G flash · S shake · P palette', 16, 16);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('La palette scambia solo il colore pieno: un bordo sfumato non cambia.', 16, 38);
    }
};

gioco.scenes.add('post', scene);
gioco.scenes.change('post');
gioco.start();
