//=============================================================================
// MusicNotification.js
//=============================================================================

/*:
 * @target MZ
 * @plugindesc v1.1.0 Notificacion pixel-art de "cancion sonando", con color
 * personalizable, animacion e icono. Funciona en mapa y en batalla.
 * Usa CustomFont.js (EarthboundDialogue) si esta cargado.
 * @author Kris
 *
 * @param defaultColor
 * @text Color por defecto
 * @desc Color principal (borde, icono, ecualizador, titulo) en hexadecimal.
 * Se usa si el comando no trae un color propio. Ej: #ffd966
 * @default #ffd966
 *
 * @param bgColor
 * @text Color de fondo
 * @desc Color de fondo de la caja de notificacion.
 * @default #0e0e16
 *
 * @param iconBgColor
 * @text Fondo del icono
 * @desc Color de fondo de la casilla del icono de la nota musical.
 * @default #1a1a28
 *
 * @param cornerColor
 * @text Color de esquinas
 * @desc Color de los acentos/corchetes de las esquinas de la caja.
 * @default #ffffff
 *
 * @param artistColor
 * @text Color del artista
 * @desc Color del texto "- Artista".
 * @default #9ad0ff
 *
 * @param titleText
 * @text Texto de titulo
 * @desc Texto que aparece encima del nombre de la cancion.
 * @default SONANDO
 *
 * @param duration
 * @text Duracion (frames)
 * @type number
 * @min 1
 * @desc Cuantos frames se queda visible la notificacion (60 frames = 1 segundo). No incluye entrada/salida.
 * @default 240
 *
 * @param slideFrames
 * @text Frames de entrada/salida
 * @type number
 * @min 1
 * @desc Duracion en frames de la animacion de deslizamiento al entrar y al salir.
 * @default 20
 *
 * @param marginX
 * @text Margen derecho
 * @type number
 * @default 16
 *
 * @param marginY
 * @text Margen superior
 * @type number
 * @default 20
 *
 * @param boxWidth
 * @text Ancho de la caja
 * @type number
 * @default 300
 *
 * @param boxHeight
 * @text Alto de la caja
 * @type number
 * @default 70
 *
 * @param seName
 * @text Efecto de sonido (opcional)
 * @type file
 * @dir audio/se
 * @default
 * @desc Sonido al aparecer la notificacion. Vacio = sin sonido.
 *
 * @param seVolume
 * @text Volumen del SE
 * @type number
 * @min 0
 * @max 100
 * @default 60
 *
 * @param sePitch
 * @text Tono del SE
 * @type number
 * @min 50
 * @max 150
 * @default 100
 *
 * @param fontFamily
 * @text Familia de fuente
 * @desc Vacio = usa EarthboundDialogue si CustomFont.js esta cargado, si no la fuente normal del juego. O pon aqui el nombre de otra fuente ya cargada.
 * @default
 *
 * @param fontFile
 * @text Archivo de fuente pixel (opcional)
 * @type file
 * @dir fonts
 * @default
 * @desc Solo si NO usas CustomFont.js: fuente .ttf/.woff dentro de fonts/ para cargarla y usarla en "Familia de fuente".
 *
 * @param shadowOffset
 * @text Desplazamiento de sombra
 * @type number
 * @min 0
 * @desc Cuantos pixeles se desplaza la sombra solida debajo de la caja. 0 = sin sombra.
 * @default 4
 *
 * @param marqueeSpeed
 * @text Velocidad del scroll de texto
 * @type number
 * @min 1
 * @desc Pixeles por frame que se desplaza el texto cuando la cancion/artista no caben en el ancho disponible.
 * @default 1
 *
 * @command showNotification
 * @text Mostrar notificacion cancion
 * @desc Muestra la notificacion de "cancion sonando" (funciona en mapa y batalla).
 *
 * @arg song
 * @text Cancion
 * @desc Nombre de la cancion.
 * @default
 *
 * @arg artist
 * @text Artista
 * @desc Nombre del artista (opcional).
 * @default
 *
 * @arg color
 * @text Color
 * @desc Color hexadecimal para esta notificacion en concreto (ej: #ff66aa). Vacio = usar el color por defecto del plugin.
 * @default
 *
 * @command hideNotification
 * @text Ocultar notificacion
 * @desc Oculta inmediatamente la notificacion si esta visible.
 *
 * @help
 * ============================================================================
 * Notificacion de "Cancion Sonando" (Pixel Art)
 * ============================================================================
 * Ventana pixel-art tipo HUD retro que muestra que cancion esta sonando,
 * con icono de nota musical animado, ecualizador, destellos y borde
 * parpadeante. Se puede lanzar desde cualquier evento, tanto en el mapa
 * como en batalla.
 *
 * USO
 * ----------------------------------------------------------------------------
 * En un evento, usa el comando de plugin:
 *
 *   Mostrar notificacion cancion
 *     Cancion: Until the last one (remix)
 *     Artista: DeltaKit
 *     Color:   #ffd966   (opcional, vacio = color por defecto)
 *
 * El comando "Ocultar notificacion" la retira de inmediato (con su
 * animacion de salida) por si la quieres cortar antes de tiempo.
 *
 * PERSONALIZACION
 * ----------------------------------------------------------------------------
 * - El color por defecto, tamano de caja, duracion, textos y sonido se
 *   configuran en los parametros del plugin.
 * - Cada llamada al comando puede traer su propio color, que sobreescribe
 *   al de por defecto solo para esa notificacion.
 * - Si el nombre de la cancion + artista no caben en el ancho de la caja,
 *   el texto hace scroll infinito en vez de recortarse (velocidad
 *   ajustable en "Velocidad del scroll de texto").
 * - La caja proyecta una sombra solida debajo (parametro
 *   "Desplazamiento de sombra"; ponlo en 0 para quitarla).
 * - Puedes llamar al comando "Mostrar notificacion cancion" repetidas
 *   veces seguidas (por ejemplo desde un evento en Proceso paralelo, sin
 *   ninguna espera) con la misma cancion/artista/color: mientras la
 *   notificacion siga visible, las llamadas repetidas se ignoran en vez
 *   de reiniciar la animacion. Solo se relanza si cambia la cancion, el
 *   artista o el color, o si la anterior ya termino.
 *
 * FUENTE PIXEL (opcional)
 * ----------------------------------------------------------------------------
 * Si tienes instalado el plugin "CustomFont.js" (registra la fuente
 * earthbound-dialogue-gold.ttf como "EarthboundDialogue") y lo colocas
 * ANTES que este en el Gestor de Plugins, MusicNotification lo detecta
 * solo y dibuja todo el texto con esa fuente, nitido (sin el borrosillo
 * tipico del antialiasing del navegador en fuentes pixel-art).
 *
 * Si no tienes CustomFont.js, el plugin funciona igual con la fuente
 * normal del juego, o con la fuente que cargues tu mismo en
 * "Archivo de fuente pixel".
 *
 * Este plugin no depende obligatoriamente de ningun otro plugin.
 * ============================================================================
 */

(() => {
    "use strict";

    const pluginName = document.currentScript
        ? decodeURIComponent(document.currentScript.src.match(/([^/]+)\.js$/)[1])
        : "MusicNotification";

    const params = PluginManager.parameters(pluginName);

    const DEFAULT_COLOR = normalizeColor(params.defaultColor) || "#ffd966";
    const BG_COLOR = normalizeColor(params.bgColor) || "#0e0e16";
    const ICON_BG_COLOR = normalizeColor(params.iconBgColor) || "#1a1a28";
    const CORNER_COLOR = normalizeColor(params.cornerColor) || "#ffffff";
    const ARTIST_COLOR = normalizeColor(params.artistColor) || "#9ad0ff";
    const TITLE_TEXT = params.titleText || "SONANDO";

    const HOLD_FRAMES = Number(params.duration || 240);
    const SLIDE_FRAMES = Number(params.slideFrames || 20);
    const MARGIN_X = Number(params.marginX || 16);
    const MARGIN_Y = Number(params.marginY || 20);
    const BOX_WIDTH = Number(params.boxWidth || 300);
    const BOX_HEIGHT = Number(params.boxHeight || 70);

    const SE_NAME = params.seName || "";
    const SE_VOLUME = Number(params.seVolume || 60);
    const SE_PITCH = Number(params.sePitch || 100);

    const HAS_CUSTOM_FONT = typeof CustomFont !== "undefined" && !!CustomFont.sharpDrawText;

    if (!HAS_CUSTOM_FONT) {
        console.warn(
            "[MusicNotification] CustomFont.js no detectado (o cargado DESPUES " +
            "de este plugin en el Gestor de Plugins). El texto se dibujara con " +
            "drawText normal, que con una fuente pixel-art pequena se vera " +
            "borroso por el antialiasing del navegador, sin importar los ajustes " +
            "de escalado. Revisa que CustomFont este activado y colocado ANTES " +
            "que MusicNotification en la lista de plugins."
        );
    }

    const FONT_FAMILY =
        (params.fontFamily && params.fontFamily.trim()) ||
        (HAS_CUSTOM_FONT ? CustomFont.FAMILY : "rmmz-mainfont");
    const FONT_FILE = params.fontFile || "";

    const SHADOW_OFFSET = Number(params.shadowOffset || 4);
    const MARQUEE_SPEED = Number(params.marqueeSpeed || 1);
    const MARQUEE_GAP = 40;

    // Solo carga una fuente propia si el usuario puso un archivo Y no esta
    // usando ya CustomFont.js (que se encarga de cargar la suya).
    if (FONT_FILE && !HAS_CUSTOM_FONT) {
        FontManager.load(FONT_FAMILY, FONT_FILE);
    }

    function drawSharpText(bmp, text, x, y, w, h, align) {
        if (HAS_CUSTOM_FONT) {
            CustomFont.sharpDrawText(bmp, text, x, y, w, h, align);
        } else {
            bmp.drawText(text, x, y, w, h, align);
        }
    }

    function normalizeColor(c) {
        if (!c) return null;
        c = String(c).trim();
        if (!c) return null;
        if (c[0] !== "#") c = "#" + c;
        return c;
    }

    function blendColor(hex, amount) {
        const num = parseInt(hex.replace("#", ""), 16);
        let r = (num >> 16) & 0xff;
        let g = (num >> 8) & 0xff;
        let b = num & 0xff;
        r = Math.min(255, Math.round(r + (255 - r) * amount));
        g = Math.min(255, Math.round(g + (255 - g) * amount));
        b = Math.min(255, Math.round(b + (255 - b) * amount));
        return (
            "#" +
            [r, g, b]
                .map(v => v.toString(16).padStart(2, "0"))
                .join("")
        );
    }

    // Pixel de la nota musical, en una grilla de 8x8 (x, y, ancho, alto)
    const NOTE_PIXELS = [
        [4, 0, 1, 5],
        [5, 0, 1, 1],
        [5, 1, 1, 1],
        [6, 1, 1, 1],
        [2, 5, 3, 1],
        [1, 6, 4, 1],
        [1, 7, 3, 1]
    ];

    let currentNotification = null;

    class Sprite_MusicNotification extends Sprite {
        constructor(song, artist, colorHex) {
            super();
            this._song = song || "???";
            this._artist = artist || "";
            this._color = normalizeColor(colorHex) || DEFAULT_COLOR;
            this._count = 0;
            this._phase = "in";
            this._highlighted = false;

            this._textX = 12 + 40 + 10;
            this._textW = BOX_WIDTH - this._textX - 34 - 8;

            this._targetX = Graphics.width - BOX_WIDTH - MARGIN_X;
            this._hiddenX = Graphics.width + 10;

            this.x = this._hiddenX;
            this.y = MARGIN_Y;

            this.createShadow();
            this.createFrame();
            this.createTitle();
            this.createIcon();
            this.createSongText();
            this.createEqualizer();
            this.createSparkles();
            this.playSe();
        }

        createShadow() {
            if (SHADOW_OFFSET <= 0) return;
            const bmp = new Bitmap(BOX_WIDTH, BOX_HEIGHT);
            bmp.fillRect(0, 0, BOX_WIDTH, BOX_HEIGHT, "#000000");
            this._shadowSprite = new Sprite(bmp);
            this._shadowSprite.x = SHADOW_OFFSET;
            this._shadowSprite.y = SHADOW_OFFSET;
            this.addChild(this._shadowSprite);
        }

        createFrame() {
            this._frameSprite = new Sprite(new Bitmap(BOX_WIDTH, BOX_HEIGHT));
            this.addChild(this._frameSprite);
            this.redrawFrame(false);
        }

        redrawFrame(highlight) {
            const bmp = this._frameSprite.bitmap;
            const w = BOX_WIDTH;
            const h = BOX_HEIGHT;
            const borderColor = highlight ? blendColor(this._color, 0.35) : this._color;

            bmp.clear();
            bmp.fillRect(0, 0, w, h, borderColor);
            bmp.fillRect(4, 4, w - 8, h - 8, BG_COLOR);

            // Corchetes de esquina
            const cs = 10; // tamaño del corchete
            const ct = 3; // grosor
            bmp.fillRect(0, 0, cs, ct, CORNER_COLOR);
            bmp.fillRect(0, 0, ct, cs, CORNER_COLOR);
            bmp.fillRect(w - cs, 0, cs, ct, CORNER_COLOR);
            bmp.fillRect(w - ct, 0, ct, cs, CORNER_COLOR);
            bmp.fillRect(0, h - ct, cs, ct, CORNER_COLOR);
            bmp.fillRect(0, h - cs, ct, cs, CORNER_COLOR);
            bmp.fillRect(w - cs, h - ct, cs, ct, CORNER_COLOR);
            bmp.fillRect(w - ct, h - cs, ct, cs, CORNER_COLOR);
        }

        createTitle() {
            // Capa aparte y transparente: si se dibujara sobre el mismo
            // bitmap que el fondo solido, el clearRect() del dibujado nitido
            // dejaria un hueco transparente rectangular (se veria como una
            // caja negra por la sombra de detras).
            const bmp = new Bitmap(this._textW, 16);
            bmp.fontFace = FONT_FAMILY;
            bmp.outlineWidth = 0;
            bmp.fontSize = 12;
            bmp.textColor = this._color;
            drawSharpText(bmp, typeof PaulLanguage !== "undefined" ? PaulLanguage.text(TITLE_TEXT) : TITLE_TEXT, 0, 0, this._textW, 16, "left");

            this._titleSprite = new Sprite(bmp);
            this._titleSprite.x = this._textX;
            this._titleSprite.y = 6;
            this.addChild(this._titleSprite);
        }

        createSongText() {
            const bmp = new Bitmap(this._textW, 18);
            bmp.fontFace = FONT_FAMILY;
            bmp.fontSize = 14;
            bmp.outlineWidth = 0;

            const songW = bmp.measureTextWidth(this._song);
            const artistStr = this._artist ? "- " + this._artist : "";
            const artistW = artistStr ? bmp.measureTextWidth(artistStr) : 0;
            const gapW = artistStr ? 6 : 0;
            const fullW = songW + gapW + artistW;

            this._songSprite = new Sprite(bmp);
            this._songSprite.x = this._textX;
            this._songSprite.y = 28;
            this.addChild(this._songSprite);

            if (fullW <= this._textW) {
                // Cabe entero: se dibuja una sola vez, sin animacion
                this.drawSongPair(bmp, 0, songW, artistStr, artistW);
                this._marquee = false;
            } else {
                // No cabe: se activa el scroll infinito (estilo marquee)
                this._marquee = true;
                this._marqueeOffset = 0;
                this._marqueeSongW = songW;
                this._marqueeArtistStr = artistStr;
                this._marqueeArtistW = artistW;
                this._marqueeLoopW = fullW + MARQUEE_GAP;
            }
        }

        drawSongPair(bmp, x, songW, artistStr, artistW) {
            bmp.fontFace = FONT_FAMILY;
            bmp.fontSize = 14;
            bmp.outlineWidth = 0;
            bmp.textColor = "#ffffff";
            drawSharpText(bmp, this._song, x, 0, songW + 20, 18, "left");
            if (artistStr) {
                bmp.textColor = ARTIST_COLOR;
                drawSharpText(bmp, artistStr, x + songW + 6, 0, artistW + 20, 18, "left");
            }
        }

        updateSongMarquee() {
            if (!this._marquee || this._phase !== "hold") return;
            const bmp = this._songSprite.bitmap;
            bmp.clear();

            const offset = this._marqueeOffset;
            const loopW = this._marqueeLoopW;
            this.drawSongPair(bmp, -offset, this._marqueeSongW, this._marqueeArtistStr, this._marqueeArtistW);
            this.drawSongPair(bmp, -offset + loopW, this._marqueeSongW, this._marqueeArtistStr, this._marqueeArtistW);

            this._marqueeOffset += MARQUEE_SPEED;
            if (this._marqueeOffset >= loopW) this._marqueeOffset -= loopW;
        }

        createIcon() {
            const boxSize = 40;
            const scale = 3;
            const bmp = new Bitmap(boxSize, boxSize);
            bmp.fillRect(0, 0, boxSize, boxSize, this._color);
            bmp.fillRect(3, 3, boxSize - 6, boxSize - 6, ICON_BG_COLOR);

            const offset = (boxSize - 8 * scale) / 2;
            for (const [px, py, pw, ph] of NOTE_PIXELS) {
                bmp.fillRect(
                    offset + px * scale,
                    offset + py * scale,
                    pw * scale,
                    ph * scale,
                    this._color
                );
            }

            this._iconSprite = new Sprite(bmp);
            this._iconSprite.x = 12;
            this._iconSprite.y = (BOX_HEIGHT - boxSize) / 2;
            this._iconBaseY = this._iconSprite.y;
            this.addChild(this._iconSprite);
        }

        createEqualizer() {
            this._eqBars = [];
            const barCount = 4;
            const barWidth = 4;
            const gap = 3;
            const areaHeight = 18;
            const totalWidth = barCount * barWidth + (barCount - 1) * gap;
            const startX = BOX_WIDTH - 12 - totalWidth;
            const baseY = BOX_HEIGHT / 2 + areaHeight / 2;

            for (let i = 0; i < barCount; i++) {
                const bmp = new Bitmap(barWidth, areaHeight);
                bmp.fillRect(0, 0, barWidth, areaHeight, this._color);
                const spr = new Sprite(bmp);
                spr.anchor.x = 0;
                spr.anchor.y = 1;
                spr.x = startX + i * (barWidth + gap);
                spr.y = baseY;
                spr.scale.y = 0.3;
                spr._phaseOffset = Math.random() * Math.PI * 2;
                spr._speed = 0.15 + Math.random() * 0.12;
                this._eqBars.push(spr);
                this.addChild(spr);
            }
        }

        createSparkles() {
            this._sparkles = [];
            const cycleLen = 72;
            for (let i = 0; i < 3; i++) {
                const bmp = new Bitmap(4, 4);
                bmp.fillRect(0, 0, 4, 4, this._color);
                const spr = new Sprite(bmp);
                spr.anchor.x = 0.5;
                spr.anchor.y = 0.5;
                spr.visible = false;
                spr._timer = -i * (cycleLen / 3);
                this._sparkles.push(spr);
                this.addChild(spr);
            }
        }

        playSe() {
            if (SE_NAME) {
                AudioManager.playSe({
                    name: SE_NAME,
                    volume: SE_VOLUME,
                    pitch: SE_PITCH,
                    pan: 0
                });
            }
        }

        update() {
            super.update();
            this._count++;
            this.updateMovement();
            this.updateIconBounce();
            this.updateEqualizer();
            this.updateSparkles();
            this.updateFlicker();
            this.updateSongMarquee();
            this.updatePhase();
        }

        updateMovement() {
            if (this._phase === "in") {
                const t = Math.min(this._count / SLIDE_FRAMES, 1);
                const stepped = Math.floor(t * 12) / 12;
                this.x = this._hiddenX + (this._targetX - this._hiddenX) * stepped;
                if (t >= 1) {
                    this._phase = "hold";
                    this._count = 0;
                    this.x = this._targetX;
                }
            } else if (this._phase === "out") {
                const t = Math.min(this._count / SLIDE_FRAMES, 1);
                const stepped = Math.floor(t * 10) / 10;
                this.x = this._targetX + (this._hiddenX - this._targetX) * stepped;
            }
        }

        updatePhase() {
            if (this._phase === "hold" && this._count >= HOLD_FRAMES) {
                this._phase = "out";
                this._count = 0;
            } else if (this._phase === "out" && this._count >= SLIDE_FRAMES) {
                this.finish();
            }
        }

        updateIconBounce() {
            if (!this._iconSprite) return;
            const step = Math.floor(this._count / 6) % 4;
            const offsets = [0, -2, -4, -2];
            this._iconSprite.y = this._iconBaseY + offsets[step];
        }

        updateEqualizer() {
            for (const bar of this._eqBars) {
                const v = 0.3 + Math.abs(Math.sin(this._count * bar._speed + bar._phaseOffset)) * 0.7;
                bar.scale.y = v;
            }
        }

        updateSparkles() {
            const cycleLen = 72;
            for (const s of this._sparkles) {
                s._timer++;
                const t = ((s._timer % cycleLen) + cycleLen) % cycleLen;
                const p = t / cycleLen;
                if (p > 0.6 || this._phase !== "hold") {
                    s.visible = false;
                    continue;
                }
                s.visible = true;
                const localP = p / 0.6;
                s.opacity = 255 * (1 - localP);
                s.x = this._iconSprite.x + 20 + localP * 14;
                s.y = this._iconSprite.y + 20 - localP * 20;
            }
        }

        updateFlicker() {
            if (this._phase !== "hold") return;
            const shouldHighlight = Math.floor(this._count / 20) % 2 === 1;
            if (shouldHighlight !== this._highlighted) {
                this._highlighted = shouldHighlight;
                this.redrawFrame(shouldHighlight);
            }
        }

        finish() {
            if (this.parent) this.parent.removeChild(this);
            this.destroy();
            if (currentNotification === this) currentNotification = null;
        }

        destroy() {
            if (this._shadowSprite && this._shadowSprite.bitmap) this._shadowSprite.bitmap.destroy();
            if (this._frameSprite && this._frameSprite.bitmap) this._frameSprite.bitmap.destroy();
            if (this._titleSprite && this._titleSprite.bitmap) this._titleSprite.bitmap.destroy();
            if (this._songSprite && this._songSprite.bitmap) this._songSprite.bitmap.destroy();
            if (this._iconSprite && this._iconSprite.bitmap) this._iconSprite.bitmap.destroy();
            for (const bar of this._eqBars || []) {
                if (bar.bitmap) bar.bitmap.destroy();
            }
            for (const s of this._sparkles || []) {
                if (s.bitmap) s.bitmap.destroy();
            }
            super.destroy();
        }
    }

    PluginManager.registerCommand(pluginName, "showNotification", args => {
        const song = args.song || "???";
        const artist = args.artist || "";
        const color = normalizeColor(args.color) || DEFAULT_COLOR;

        // Si ya hay una notificacion igual en curso (mismo tema, no saliendo
        // todavia), no hacemos nada: esto permite llamar al comando desde un
        // evento en Proceso paralelo (sin ninguna espera) sin que se reinicie
        // 60 veces por segundo y nunca llegue a animarse.
        if (
            currentNotification &&
            currentNotification._phase !== "out" &&
            currentNotification._song === song &&
            currentNotification._artist === artist &&
            currentNotification._color === color
        ) {
            return;
        }

        if (currentNotification) {
            currentNotification.finish();
        }

        const scene = SceneManager._scene;
        if (scene) {
            const sprite = new Sprite_MusicNotification(song, artist, color);
            scene.addChild(sprite);
            currentNotification = sprite;
        }
    });

    PluginManager.registerCommand(pluginName, "hideNotification", () => {
        if (currentNotification && currentNotification._phase !== "out") {
            currentNotification._phase = "out";
            currentNotification._count = 0;
        }
    });
})();
