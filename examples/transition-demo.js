import { BeeEngine } from '../BeeEngine.js';
import { BeeTransition } from '../src/plugins/index.js';

const game = new BeeEngine('testCanvas', 800, 480);
window.game = game;

const transition = new BeeTransition({ engine: game });

let color = '#000';
let duration = 400;

function otherScene() {
    return game.scenes.currentSceneName === 'night' ? 'day' : 'night';
}

function go(nextDuration, nextColor) {
    duration = nextDuration;
    color = nextColor;
    transition.to(otherScene(), { duration, color });
}

function readInput(input) {
    if (!input) return;
    const click = input.mouse && input.mouse.wasPressed;
    if (input.wasPressed('Space') || click) go(400, color);
    if (input.wasPressed('Digit1')) go(400, '#000');
    if (input.wasPressed('Digit2')) go(400, '#ffffff');
    if (input.wasPressed('Digit0')) go(0, color);
}

function hud(ctx, ink) {
    ctx.fillStyle = ink;
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`scene: ${game.scenes.currentSceneName}`, 16, 16);
    ctx.fillText(`duration: ${duration}ms`, 16, 36);
    if (transition.isBusy()) ctx.fillText('busy', 16, 56);
    transition.draw(ctx);
}

const day = {
    entities: [],
    update(dt, input) {
        readInput(input);
    },
    drawWorld(ctx) {
        ctx.fillStyle = '#f4e7c5';
        ctx.fillRect(0, 0, 800, 480);
        ctx.fillStyle = '#c45c26';
        ctx.fillRect(80, 200, 220, 120);
        ctx.fillStyle = '#3a2a12';
        ctx.font = '28px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('day', 400, 160);
    },
    draw(ctx) {
        hud(ctx, '#3a2a12');
    }
};

const night = {
    entities: [],
    update(dt, input) {
        readInput(input);
    },
    drawWorld(ctx) {
        ctx.fillStyle = '#12141c';
        ctx.fillRect(0, 0, 800, 480);
        ctx.fillStyle = '#24506a';
        ctx.fillRect(80, 200, 220, 120);
        ctx.fillStyle = '#ffe08a';
        ctx.font = '28px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('night', 400, 160);
    },
    draw(ctx) {
        hud(ctx, '#ffe08a');
    }
};

game.scenes.add('day', day);
game.scenes.add('night', night);
game.scenes.change('day');
game.start();
