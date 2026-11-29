/**
 * BeePost — effetti di presentazione su Canvas 2D: fade, flash, shake, palette.
 * Nessun ciclo proprio: il gioco chiama update(dt) da scene.update, applyShake(ctx)
 * all'inizio di scene.drawWorld e draw(ctx) da scene.draw, dopo il mondo.
 * Il motore non carica questo file e il file non dipende da nessun altro.
 */

function isPlain(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

function finite(value) {
    return typeof value === 'number' && Number.isFinite(value);
}

/**
 * `#rgb` o `#rrggbb` → numero 0xRRGGBB. Qualsiasi altro formato ritorna null.
 * `#rgb` si espande raddoppiando le cifre (`#abc` → `#aabbcc`).
 */
function parseHex(value) {
    if (typeof value !== 'string') return null;
    const text = value.trim();
    const long = /^#([0-9a-fA-F]{6})$/.exec(text);
    if (long) return parseInt(long[1], 16);
    const short = /^#([0-9a-fA-F]{3})$/.exec(text);
    if (!short) return null;
    const h = short[1];
    return parseInt(h[0] + h[0] + h[1] + h[1] + h[2] + h[2], 16);
}

export class BeePost {
    /**
     * @param {{ engine?: object }} [options]
     */
    constructor(options = {}) {
        const opts = options && typeof options === 'object' ? options : {};
        this.engine = null;

        this.#fade = 0;
        this.#fadeFrom = 0;
        this.#fadeTo = 0;
        this.#fadeDur = 0;
        this.#fadeAge = 0;
        this.#fading = false;

        this.#flashColor = '#ffffff';
        this.#flashDur = 0;
        this.#flashAge = 0;
        this.#flashing = false;

        this.#amp = 0;
        this.#shakeDur = 0;
        this.#shakeAge = 0;
        this.#shaking = false;
        this.#ox = 0;
        this.#oy = 0;

        this.#lookup = null;

        if (opts.engine) this.attach(opts.engine);
    }

    #fade;
    #fadeFrom;
    #fadeTo;
    #fadeDur;
    #fadeAge;
    #fading;
    #flashColor;
    #flashDur;
    #flashAge;
    #flashing;
    #amp;
    #shakeDur;
    #shakeAge;
    #shaking;
    #ox;
    #oy;
    /** @type {Map<number, number>|null} colori già convertiti in numeri, o null se spenta */
    #lookup;

    attach(engine) {
        this.engine = engine || null;
        if (this.engine && typeof this.engine.registerPlugin === 'function') {
            this.engine.registerPlugin('post', this);
        }
        return this;
    }

    /** Toglie il plugin dal registro e ferma fade, flash, shake e palette. */
    detach() {
        if (this.engine && typeof this.engine.unregisterPlugin === 'function') {
            this.engine.unregisterPlugin('post');
        }
        this.engine = null;
        this.#stop();
        return this;
    }

    /**
     * Porta la copertura nera verso `alpha` (0 trasparente, 1 coprente) in `dur` secondi.
     * Un fade già in corso viene sostituito: si riparte dall'alpha già raggiunta.
     * Durata `<= 0`: scatta subito.
     */
    fadeTo(alpha, dur = 0) {
        if (!finite(alpha)) {
            console.warn(`BeePost.fadeTo: alpha non valido: ${alpha}`);
            return this;
        }
        if (!finite(dur)) {
            console.warn(`BeePost.fadeTo: durata non valida: ${dur}`);
            return this;
        }
        const target = Math.min(1, Math.max(0, alpha));
        if (dur <= 0) {
            this.#fade = target;
            this.#fading = false;
            return this;
        }
        this.#fadeFrom = this.#fade;
        this.#fadeTo = target;
        this.#fadeDur = dur;
        this.#fadeAge = 0;
        this.#fading = true;
        return this;
    }

    /**
     * Flash a schermo intero. Un flash già in corso viene sostituito e ricomincia.
     * Durata `<= 0`: nessun flash.
     */
    flash(color, dur = 0) {
        if (typeof color !== 'string' || color.trim() === '') {
            console.warn(`BeePost.flash: colore non valido: ${color}`);
            return this;
        }
        if (!finite(dur)) {
            console.warn(`BeePost.flash: durata non valida: ${dur}`);
            return this;
        }
        if (dur <= 0) {
            this.#flashing = false;
            return this;
        }
        this.#flashColor = color;
        this.#flashDur = dur;
        this.#flashAge = 0;
        this.#flashing = true;
        return this;
    }

    /**
     * Sposta il mondo di al massimo `amp` pixel, smorzando fino a zero in `dur` secondi.
     * Uno shake già in corso viene sostituito. Durata `<= 0`: offset a zero.
     */
    shake(amp, dur = 0) {
        if (!finite(amp) || amp < 0) {
            console.warn(`BeePost.shake: ampiezza non valida: ${amp}`);
            return this;
        }
        if (!finite(dur)) {
            console.warn(`BeePost.shake: durata non valida: ${dur}`);
            return this;
        }
        if (dur <= 0 || amp === 0) {
            this.#shaking = false;
            this.#amp = 0;
            this.#ox = 0;
            this.#oy = 0;
            return this;
        }
        this.#amp = amp;
        this.#shakeDur = dur;
        this.#shakeAge = 0;
        this.#shaking = true;
        this.#sampleShake();
        return this;
    }

    /**
     * Palette per colori esatti. Le chiavi e i valori accettati sono solo `#rgb` e `#rrggbb`:
     * vengono convertiti in numeri qui, una volta sola, non a ogni frame.
     * Qualsiasi altro formato (nomi, `rgb()`, `#rrggbbaa`) avvisa e quella voce si ignora.
     *
     * Si sostituisce solo il colore identico. Antialiasing e immagini scalate producono
     * bordi con colori intermedi che non sono nella mappa e restano com'erano: è il
     * comportamento previsto, non un difetto.
     *
     * `null` spegne la palette. Se il canvas ha disegnato un'immagine di un altro dominio,
     * la lettura dei pixel fallisce: un solo avviso, la palette si spegne e il disegno continua.
     */
    setPalette(map) {
        if (map == null) {
            this.#lookup = null;
            return this;
        }
        if (!isPlain(map)) {
            console.warn('BeePost.setPalette: serve un oggetto { "#rrggbb": "#rrggbb" } oppure null');
            return this;
        }

        const lookup = new Map();
        const keys = Object.keys(map);
        for (let i = 0; i < keys.length; i++) {
            const from = parseHex(keys[i]);
            const to = parseHex(map[keys[i]]);
            if (from === null || to === null) {
                console.warn(`BeePost.setPalette: colore non valido, ignorato: ${keys[i]} → ${map[keys[i]]}`);
                continue;
            }
            lookup.set(from, to);
        }
        this.#lookup = lookup.size > 0 ? lookup : null;
        return this;
    }

    /** Avanza fade, flash e shake. `dt` non finito o `<= 0` non cambia nulla. */
    update(dt) {
        if (!finite(dt) || dt <= 0) return this;

        if (this.#fading) {
            this.#fadeAge += dt;
            const t = Math.min(1, this.#fadeAge / this.#fadeDur);
            this.#fade = this.#fadeFrom + (this.#fadeTo - this.#fadeFrom) * t;
            if (t >= 1) {
                this.#fade = this.#fadeTo;
                this.#fading = false;
            }
        }

        if (this.#flashing) {
            this.#flashAge += dt;
            if (this.#flashAge >= this.#flashDur) this.#flashing = false;
        }

        if (this.#shaking) {
            this.#shakeAge += dt;
            if (this.#shakeAge >= this.#shakeDur) {
                this.#shaking = false;
                this.#ox = 0;
                this.#oy = 0;
            } else {
                this.#sampleShake();
            }
        }
        return this;
    }

    /**
     * Copertura nera (fade), flash e, se attiva, la palette sui pixel già disegnati.
     * La palette legge il canvas: solo colori esatti, vedi `setPalette`.
     * Senza `ctx` esce. Un canvas illeggibile spegne la palette e non lancia.
     */
    draw(ctx) {
        if (!ctx) return this;
        const canvas = ctx.canvas;
        const width = canvas ? canvas.width : 0;
        const height = canvas ? canvas.height : 0;
        this.#applyPalette(ctx, width, height);
        if (width > 0 && height > 0) {
            this.#paintFlash(ctx, width, height);
            this.#paintFade(ctx, width, height);
        }
        return this;
    }

    /** Trasla il contesto dell'offset corrente. Senza `ctx` esce. Non salva lo stato. */
    applyShake(ctx) {
        if (!ctx) return this;
        const offset = this.getOffset();
        ctx.translate(offset.x, offset.y);
        return this;
    }

    /** Copia dell'offset corrente, in pixel. A shake fermo è `{ x: 0, y: 0 }`. */
    getOffset() {
        return { x: this.#ox, y: this.#oy };
    }

    #stop() {
        this.#fade = 0;
        this.#fading = false;
        this.#flashing = false;
        this.#shaking = false;
        this.#amp = 0;
        this.#ox = 0;
        this.#oy = 0;
        this.#lookup = null;
    }

    #sampleShake() {
        const left = 1 - this.#shakeAge / this.#shakeDur;
        const span = this.#amp * left;
        this.#ox = (Math.random() * 2 - 1) * span;
        this.#oy = (Math.random() * 2 - 1) * span;
    }

    #applyPalette(ctx, width, height) {
        const lookup = this.#lookup;
        if (!lookup || width <= 0 || height <= 0) return;
        if (typeof ctx.getImageData !== 'function' || typeof ctx.putImageData !== 'function') return;

        let image;
        try {
            image = ctx.getImageData(0, 0, width, height);
        } catch (error) {
            this.#lookup = null;
            console.warn('BeePost: palette spenta, il canvas non si può leggere (immagine da un altro dominio)', error);
            return;
        }

        const data = image && image.data;
        if (!data) return;
        for (let i = 0; i < data.length; i += 4) {
            const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
            const next = lookup.get(key);
            if (next === undefined) continue;
            data[i] = (next >> 16) & 255;
            data[i + 1] = (next >> 8) & 255;
            data[i + 2] = next & 255;
        }
        ctx.putImageData(image, 0, 0);
    }

    #paintFlash(ctx, width, height) {
        if (!this.#flashing) return;
        const alpha = 1 - this.#flashAge / this.#flashDur;
        if (alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.#flashColor;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    #paintFade(ctx, width, height) {
        if (this.#fade <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.#fade;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }
}
