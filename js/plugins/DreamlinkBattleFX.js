//=============================================================================
// DreamlinkBattleFX.js
// Secciones (en este orden): BattleKaraokeSubtitles, PixelatedEffects, NoDamagePopups, BattleAnimationFix, LowHpEffect
//=============================================================================

/*:
 * @target MZ
 * @plugindesc Efectos de batalla: subtítulos karaoke, animaciones pixeladas, sin números de daño, arreglo de animaciones y efecto de vida baja. v1.0.0
 * @author Kris
 * @base DreamlinkBase
 * @orderAfter DreamlinkBase
 *
 * @param dataFolder
 * @text [BattleKaraokeSubtitles] Carpeta de datos de letras
 * @desc Carpeta (relativa a la raíz del proyecto) donde están los JSON de letras, uno por BGM.
 * @type string
 * @default data/karaoke/
 *
 * @param fontSize
 * @text [BattleKaraokeSubtitles] Tamaño de fuente
 * @type number
 * @default 36
 *
 * @param unsungColor
 * @text [BattleKaraokeSubtitles] Color texto no cantado
 * @default #ffffff
 *
 * @param sungColor
 * @text [BattleKaraokeSubtitles] Color texto ya cantado
 * @default #7ef9a2
 *
 * @param activeColor
 * @text [BattleKaraokeSubtitles] Color palabra/sílaba activa
 * @default #ffd23f
 *
 * @param outlineColor
 * @text [BattleKaraokeSubtitles] Color del contorno
 * @default #12121f
 *
 * @param outlineWidth
 * @text [BattleKaraokeSubtitles] Grosor del contorno
 * @type number
 * @default 4
 *
 * @param yPosition
 * @text [BattleKaraokeSubtitles] Posición Y en pantalla
 * @type number
 * @default 40
 *
 * @param useCustomFont
 * @text [BattleKaraokeSubtitles] Usar fuente EarthboundDialogue
 * @desc Requiere el plugin CustomFont.js cargado antes que este.
 * @type boolean
 * @default true
 *
 * @param pixelSize
 * @text [PixelatedEffects] Tamaño del píxel
 * @desc Tamaño de cada "píxel grande" en píxeles reales del juego (2, 3, 4, 6...).
 * @type number
 * @min 1
 * @default 4
 *
 * @param alphaThreshold
 * @text [PixelatedEffects] Umbral de transparencia
 * @desc 0 = desactivado. Con 0.5, los bordes semitransparentes pasan a ser opacos o invisibles (aspecto más "duro").
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 0
 *
 * @param colorLevels
 * @text [PixelatedEffects] Niveles de color
 * @desc 0 = desactivado. Reduce los colores por canal (p. ej. 6 = aspecto de paleta limitada).
 * @type number
 * @min 0
 * @default 0
 *
 * @param flipY
 * @text [PixelatedEffects] Voltear Y
 * @desc Actívalo si el efecto se ve boca abajo o desplazado verticalmente.
 * @type boolean
 * @default true
 *
 * @param onlyAnimations
 * @text [PixelatedEffects] Solo estas animaciones (IDs)
 * @desc Lista de IDs de animación afectadas. Vacía = todas.
 * @type number[]
 * @default []
 *
 * @param hideActors
 * @text [NoDamagePopups] Ocultar en aliados
 * @type boolean
 * @default true
 *
 * @param hideEnemies
 * @text [NoDamagePopups] Ocultar en enemigos
 * @type boolean
 * @default true
 *
 * @param animationScale
 * @text [BattleAnimationFix] Escala de animaciones (%)
 * @desc Multiplica el tamaño de todas las animaciones. 100 = el que tengan en la base de datos. Súbelo si con sprites grandes se ven pequeñas.
 * @type number
 * @min 10
 * @default 100
 *
 * @param threshold
 * @text [LowHpEffect] Umbral de vida baja (%)
 * @type number
 * @min 1
 * @max 99
 * @default 15
 *
 * @param actorId
 * @text [LowHpEffect] Quién se vigila
 * @desc 0 = líder del grupo, -1 = cualquier miembro vivo, >0 = ID de actor concreto.
 * @type number
 * @min -1
 * @default 0
 *
 * @param battleOnly
 * @text [LowHpEffect] Solo en batalla
 * @type boolean
 * @default true
 *
 * @param maxOpacity
 * @text [LowHpEffect] Opacidad máxima del rojo (0-255)
 * @type number
 * @min 0
 * @max 255
 * @default 140
 *
 * @param pulseBpm
 * @text [LowHpEffect] BPM de respaldo del latido (0 = sin latido)
 * @desc Con una canción de SongChartManager el latido va a sus beats reales; este BPM solo se usa si no hay lista de beats.
 * @type number
 * @decimals 1
 * @min 0
 * @default 166.8
 *
 * @param pulseDepth
 * @text [LowHpEffect] Profundidad del latido (%)
 * @type number
 * @min 0
 * @max 100
 * @default 25
 *
 * @param muffleFreq
 * @text [LowHpEffect] Frecuencia de corte al máximo (Hz)
 * @desc Más bajo = más amortiguado. Normal: 20000.
 * @type number
 * @min 100
 * @max 20000
 * @default 700
 *
 * @param muffleQ
 * @text [LowHpEffect] Resonancia del filtro (Q)
 * @type number
 * @decimals 1
 * @min 0.1
 * @default 0.7
 *
 * @param fadeFrames
 * @text [LowHpEffect] Frames de transición
 * @type number
 * @min 1
 * @default 30
 *
 * @command setEnabled
 * @text [LowHpEffect] Activar/desactivar efecto
 * @desc Útil para cinemáticas o escenas concretas.
 *
 * @arg enabled
 * @text Activado
 * @type boolean
 * @default true
 *
 * @help DreamlinkBattleFX.js
 * ============================================================================
 * Plugin agrupado. Contiene las secciones: BattleKaraokeSubtitles, PixelatedEffects, NoDamagePopups, BattleAnimationFix, LowHpEffect.
 * Todos los parámetros llevan delante el nombre de su sección entre corchetes.
 * ============================================================================
 *
 * ----------------------------------------------------------------------------
 *  [BattleKaraokeSubtitles]
 * ----------------------------------------------------------------------------
 * ---------------------------------------------------------------------------
 * QUÉ HACE
 * ---------------------------------------------------------------------------
 * Al entrar en una batalla, el plugin comprueba si el BGM que suena tiene un
 * archivo de letra asociado en la carpeta configurada (por defecto
 * "data/karaoke/"). El archivo debe llamarse igual que el BGM, en minúsculas
 * no hace falta — se compara tal cual el nombre del archivo de audio.
 *
 * Ejemplo: si el BGM de batalla es "Battle1.ogg", el plugin buscará
 * "data/karaoke/Battle1.json".
 *
 * Si lo encuentra, muestra la letra en la parte superior de la pantalla de
 * batalla, sincronizada en tiempo real con la reproducción del audio,
 * resaltando la palabra (o sílaba) que "toca" en cada instante, con el
 * estilo karaoke: gris/blanco lo que no ha sonado, verde lo ya cantado,
 * amarillo y con un ligero efecto de "pop" la palabra activa.
 *
 * Si no encuentra archivo de letra para ese BGM, simplemente no muestra nada
 * — no hace falta tener letra para todas las canciones.
 *
 * ---------------------------------------------------------------------------
 * FORMATO DEL ARCHIVO JSON
 * ---------------------------------------------------------------------------
 * {
 *   "lines": [
 *     {
 *       "words": [
 *         { "text": "Hola",  "start": 0.0, "end": 0.5 },
 *         { "text": "mundo", "start": 0.5, "end": 1.0 }
 *       ]
 *     },
 *     {
 *       "words": [
 *         {
 *           "text": "Mutiny",
 *           "end": 1.9,
 *           "syllables": [
 *             { "text": "Mu", "start": 0.1 },
 *             { "text": "ti", "start": 0.2 },
 *             { "text": "ny", "start": 0.3 }
 *           ]
 *         }
 *       ]
 *     }
 *   ]
 * }
 *
 * - Cada "line" es un grupo de palabras que aparecen juntas en pantalla (una
 *   frase). Se muestra mientras el tiempo de reproducción esté dentro de su
 *   rango (desde el "start" de su primera palabra/sílaba hasta el "end" de
 *   la última).
 * - Cada palabra normal lleva "start" y "end" en segundos, relativos al
 *   inicio del BGM.
 * - Para que una palabra se coloree sílaba a sílaba (en vez de de un tirón),
 *   añade un array "syllables": cada sílaba tiene su propio "start" (el
 *   "end" de cada sílaba es el "start" de la siguiente, o el "end" de la
 *   palabra para la última). En pantalla se ve la palabra completa unida,
 *   sin guiones — solo cambia el color de cada trozo según le toca sonar,
 *   igual que en el prototipo probado antes de hacer el plugin.
 *
 * ---------------------------------------------------------------------------
 * NOTETAG OPCIONAL EN ENEMIGOS
 * ---------------------------------------------------------------------------
 * Si por algún motivo quieres forzar un archivo de letra distinto al nombre
 * del BGM (por ejemplo, reutilizar la misma letra para varias pistas), pon
 * esto en las notas de cualquier enemigo del combate (los Troops de MZ no
 * tienen campo de notas):
 *
 *   <karaoke: NombreDelArchivoSinExtension>
 *
 * NOTA: los tiempos del JSON son segundos desde el inicio del audio. Si la
 * primera línea empieza en el segundo 120, no verás nada hasta que el BGM
 * llegue ahí (o empieza el BGM en esa posición con AudioManager.playBgm).
 *
 * ---------------------------------------------------------------------------
 * REQUIERE
 * ---------------------------------------------------------------------------
 * Este plugin puede usar CustomFont.js (debe ir ANTES en el gestor de
 * plugins) para dibujar el texto con la fuente pixel-art sin antialiasing.
 * Si useCustomFont está desactivado, usa la fuente por defecto de MZ.
 *
 * ----------------------------------------------------------------------------
 *  [PixelatedEffects]
 * ----------------------------------------------------------------------------
 * Aplica un filtro de pixelado a las animaciones Effekseer (las de
 * Animaciones de la base de datos de MZ), para que encajen con un juego
 * de estilo pixel art.
 *
 * Instalación:
 *   1. Copia este archivo en js/plugins/
 *   2. Actívalo en el Gestor de plugins.
 *
 * Si el efecto sale boca abajo, desactiva el parámetro "Voltear Y".
 * No tiene comandos de plugin.
 *
 * ----------------------------------------------------------------------------
 *  [NoDamagePopups]
 * ----------------------------------------------------------------------------
 * Quita los "numeritos" (daño, curación, MISS...) que aparecen sobre
 * actores y enemigos durante las batallas. El daño se aplica igual;
 * solo se deja de mostrar el popup.
 *
 * Instalación: copia en js/plugins/ y actívalo. No tiene comandos.
 *
 * Nota: esto no toca el registro de mensajes de batalla (el texto
 * "X recibe 12 de daño"). Si también quieres ocultar eso, dímelo.
 *
 * ----------------------------------------------------------------------------
 *  [BattleAnimationFix]
 * ----------------------------------------------------------------------------
 * Arregla dos problemas que hacen que las animaciones (Effekseer) no se
 * vean en el combate de este proyecto:
 *
 * 1) Posición con sprites ampliados.
 *    VisuMZ_0_CoreEngine reemplaza el cálculo de dónde se coloca una
 *    animación sobre su objetivo y usa "alto x escala" del sprite; después
 *    el motor vuelve a aplicar esa escala. Con sprites a escala 1 no se
 *    nota, pero con enemigos ampliados (BattleFrontStage) la animación
 *    sale decenas de veces más arriba de lo debido, fuera de la pantalla.
 *    Este plugin repite ese cálculo usando el tamaño sin escalar. Respeta
 *    las etiquetas de nombre de animación del Core Engine: <Head>, <Foot>,
 *    <Left>, <Right>, <Anchor: x, y>, <Offset: x, y>...
 *
 * 2) Animaciones sobre Paul.
 *    BattleFrontStage no crea Sprite_Actor (Paul es un sprite propio), así
 *    que el motor no encontraba a quién enganchar la animación y no se
 *    dibujaba nada cuando el objetivo era un aliado. Ahora se enlaza con el
 *    sprite de Paul que corresponde a cada actor.
 *
 * El plugin se engancha al terminar de cargar todos los plugins, así que
 * el orden en el Gestor de plugins da igual.
 *
 * ----------------------------------------------------------------------------
 *  [LowHpEffect]
 * ----------------------------------------------------------------------------
 * El glitch y el filtro de audio empiezan cuando la barra del jugador
 * entra en rojo y aumentan gradualmente.
 * Orden de plugins: indiferente.
 */

//=============================================================================
// Sección: BattleKaraokeSubtitles
//=============================================================================

var Imported = Imported || {};
Imported.BattleKaraokeSubtitles = true;

var KaraokeSubtitles = KaraokeSubtitles || {};

(() => {
    "use strict";

    const PLUGIN_NAME = "DreamlinkBattleFX";
    const params = PluginManager.parameters(PLUGIN_NAME);

    const DATA_FOLDER = String(params.dataFolder || "data/karaoke/").replace(/\/?$/, "/");
    const FONT_SIZE = Number(params.fontSize || 36);
    const UNSUNG_COLOR = String(params.unsungColor || "#ffffff");
    const SUNG_COLOR = String(params.sungColor || "#7ef9a2");
    const ACTIVE_COLOR = String(params.activeColor || "#ffd23f");
    const OUTLINE_COLOR = String(params.outlineColor || "#12121f");
    const OUTLINE_WIDTH = Number(params.outlineWidth || 4);
    const Y_POSITION = Number(params.yPosition || 40);
    const USE_CUSTOM_FONT = String(params.useCustomFont) !== "false";

    //-------------------------------------------------------------------
    // Carga y caché de archivos de letra
    //-------------------------------------------------------------------
    KaraokeSubtitles._cache = {};
    KaraokeSubtitles._loadingPromises = {};

    KaraokeSubtitles.flattenLine = function (line) {
        // Convierte una "line" del JSON en una lista plana de tramos
        // (palabra entera, o cada sílaba) con start/end y a qué palabra
        // visual pertenecen, para poder pintarlos por separado pero
        // mostrarlos unidos.
        const chunks = [];
        line.words.forEach((word, wordIndex) => {
            if (Array.isArray(word.syllables) && word.syllables.length > 0) {
                word.syllables.forEach((syl, i) => {
                    const next = word.syllables[i + 1];
                    chunks.push({
                        text: syl.text,
                        start: syl.start,
                        end: next ? next.start : word.end,
                        wordIndex: wordIndex
                    });
                });
            } else {
                chunks.push({
                    text: word.text,
                    start: word.start,
                    end: word.end,
                    wordIndex: wordIndex
                });
            }
        });
        return chunks;
    };

    KaraokeSubtitles.prepareLine = function (line) {
        const chunks = KaraokeSubtitles.flattenLine(line);
        const lineStart = chunks.length ? chunks[0].start : 0;
        const lineEnd = chunks.length ? chunks[chunks.length - 1].end : 0;
        return { chunks, lineStart, lineEnd };
    };

    KaraokeSubtitles.prepareData = function (raw) {
        const lines = (raw.lines || []).map(KaraokeSubtitles.prepareLine);
        return { lines };
    };

    KaraokeSubtitles.keyForBgm = function (bgmName) {
        return bgmName;
    };

    KaraokeSubtitles.pathFor = function (fileKey) {
        return DATA_FOLDER + fileKey + ".json";
    };

    // XMLHttpRequest en vez de fetch(): fetch no soporta file:// y el juego
    // en NW.js se carga desde ahí (SongChartManager hace lo mismo con XHR).
    KaraokeSubtitles.fetchJson = function (url, onOk, onFail) {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", url);
        xhr.overrideMimeType("application/json; charset=utf-8");
        xhr.onload = () => {
            // status 0 es lo normal al leer archivos locales vía file://
            if (xhr.status === 0 || (xhr.status >= 200 && xhr.status < 300)) {
                let raw;
                try {
                    raw = JSON.parse(xhr.responseText);
                } catch (e) {
                    onFail("no existe o no es JSON válido");
                    return;
                }
                onOk(raw);
            } else {
                onFail("status " + xhr.status);
            }
        };
        xhr.onerror = () => onFail("error de red");
        xhr.send();
    };

    KaraokeSubtitles.loadForKey = function (fileKey) {
        if (KaraokeSubtitles._cache[fileKey] !== undefined) {
            return Promise.resolve(KaraokeSubtitles._cache[fileKey]);
        }
        if (KaraokeSubtitles._loadingPromises[fileKey]) {
            return KaraokeSubtitles._loadingPromises[fileKey];
        }

        const path = KaraokeSubtitles.pathFor(fileKey);
        const promise = new Promise(resolve => {
            KaraokeSubtitles.fetchJson(path, raw => {
                try {
                    const prepared = KaraokeSubtitles.prepareData(raw);
                    KaraokeSubtitles._cache[fileKey] = prepared;
                    resolve(prepared);
                } catch (e) {
                    console.warn(`BattleKaraokeSubtitles: formato de letra inválido en ${path}: ${e.message}`);
                    KaraokeSubtitles._cache[fileKey] = null;
                    resolve(null);
                }
            }, reason => {
                // No hay letra para esta canción: lo cacheamos como null para
                // no reintentar la petición cada vez que empieza la batalla.
                console.warn(`BattleKaraokeSubtitles: sin letra para "${fileKey}" (${path}): ${reason}`);
                KaraokeSubtitles._cache[fileKey] = null;
                resolve(null);
            });
        });

        KaraokeSubtitles._loadingPromises[fileKey] = promise;
        return promise;
    };

    //-------------------------------------------------------------------
    // Determinar qué archivo de letra corresponde al BGM/troop actual
    //-------------------------------------------------------------------
    KaraokeSubtitles.currentFileKey = function () {
        // Los Troops de MZ no tienen campo de notas, así que el notetag
        // <karaoke: Nombre> se lee de los enemigos del combate.
        if ($gameTroop) {
            for (const member of $gameTroop.members()) {
                const data = member.enemy();
                if (data && data.meta && data.meta.karaoke) {
                    return String(data.meta.karaoke).trim();
                }
            }
        }
        const bgm = AudioManager._currentBgm;
        if (bgm && bgm.name) return bgm.name;
        return null;
    };

    //-------------------------------------------------------------------
    // Sprite que dibuja los subtítulos
    //-------------------------------------------------------------------
    function Sprite_KaraokeSubtitles() {
        this.initialize(...arguments);
    }

    Sprite_KaraokeSubtitles.prototype = Object.create(Sprite.prototype);
    Sprite_KaraokeSubtitles.prototype.constructor = Sprite_KaraokeSubtitles;

    Sprite_KaraokeSubtitles.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this.bitmap = new Bitmap(Graphics.boxWidth, FONT_SIZE * 2 + 16);
        this.x = 0;
        this.y = Y_POSITION;
        this._data = null;
        this._fileKey = null;
        this._lastDrawnSignature = null;
        this._checkedKey = null;
    };

    Sprite_KaraokeSubtitles.prototype.update = function () {
        Sprite.prototype.update.call(this);
        this.refreshDataIfNeeded();
        this.refreshDisplay();
    };

    Sprite_KaraokeSubtitles.prototype.refreshDataIfNeeded = function () {
        const key = KaraokeSubtitles.currentFileKey();
        if (key === this._checkedKey) return;
        this._checkedKey = key;
        this._fileKey = key;
        this._data = null;
        if (!key) return;

        KaraokeSubtitles.loadForKey(key).then(data => {
            if (this._fileKey === key) {
                this._data = data;
            }
        });
    };

    Sprite_KaraokeSubtitles.prototype.currentTime = function () {
        // AudioManager no expone directamente el tiempo de reproducción del
        // BGM en todas las versiones de MZ, así que usamos el WebAudio
        // subyacente cuando está disponible.
        const buffer = AudioManager._bgmBuffer;
        if (buffer && typeof buffer.seek === "function") {
            try {
                return buffer.seek();
            } catch (e) {
                return 0;
            }
        }
        return 0;
    };

    Sprite_KaraokeSubtitles.prototype.findActiveLine = function (t) {
        if (!this._data) return null;
        return this._data.lines.find(l => t >= l.lineStart && t < l.lineEnd) || null;
    };

    Sprite_KaraokeSubtitles.prototype.refreshDisplay = function () {
        if (!this._data) {
            if (this._lastDrawnSignature !== null) {
                this.bitmap.clear();
                this._lastDrawnSignature = null;
            }
            return;
        }

        const t = this.currentTime();
        const line = this.findActiveLine(t);

        if (!line) {
            if (this._lastDrawnSignature !== "none") {
                this.bitmap.clear();
                this._lastDrawnSignature = "none";
            }
            return;
        }

        this.drawLine(line, t);
    };

    Sprite_KaraokeSubtitles.prototype.chunkState = function (chunk, t) {
        if (t >= chunk.end) return "sung";
        if (t >= chunk.start) return "active";
        return "unsung";
    };

    Sprite_KaraokeSubtitles.prototype.buildDisplayText = function (line) {
        // Reconstruye el texto visible uniendo sílabas de la misma palabra
        // sin separador, y separando palabras distintas con un espacio.
        let text = "";
        line.chunks.forEach((chunk, i) => {
            text += chunk.text;
            const next = line.chunks[i + 1];
            if (next && next.wordIndex !== chunk.wordIndex) {
                text += " ";
            }
        });
        return text;
    };

    Sprite_KaraokeSubtitles.prototype.drawLine = function (line, t) {
        // Firma simple para evitar redibujar si nada cambió desde el frame
        // anterior (optimiza, ya que se llama cada frame).
        const states = line.chunks.map(c => this.chunkState(c, t)).join(",");
        const signature = line.lineStart + "|" + states;
        if (signature === this._lastDrawnSignature) return;
        this._lastDrawnSignature = signature;

        const bmp = this.bitmap;
        bmp.clear();
        bmp.fontSize = FONT_SIZE;
        bmp.outlineWidth = OUTLINE_WIDTH;
        bmp.outlineColor = OUTLINE_COLOR;
        if (USE_CUSTOM_FONT && typeof CustomFont !== "undefined" && CustomFont.FAMILY) {
            bmp.fontFace = CustomFont.FAMILY;
        }

        const fullText = this.buildDisplayText(line);
        const totalWidth = bmp.measureTextWidth(fullText);
        let cursorX = Math.round((bmp.width - totalWidth) / 2);

        line.chunks.forEach((chunk, i) => {
            const state = this.chunkState(chunk, t);
            bmp.textColor =
                state === "sung" ? SUNG_COLOR :
                state === "active" ? ACTIVE_COLOR :
                UNSUNG_COLOR;

            const chunkWidth = bmp.measureTextWidth(chunk.text);

            if (USE_CUSTOM_FONT && typeof CustomFont !== "undefined" && CustomFont.sharpDrawText) {
                CustomFont.sharpDrawText(bmp, chunk.text, cursorX, 0, chunkWidth + 4, bmp.height, "left", true);
            } else {
                bmp.drawText(chunk.text, cursorX, 0, chunkWidth + 4, bmp.height, "left");
            }

            cursorX += chunkWidth;

            const next = line.chunks[i + 1];
            if (next && next.wordIndex !== chunk.wordIndex) {
                cursorX += bmp.measureTextWidth(" ");
            }
        });
    };

    KaraokeSubtitles.Sprite = Sprite_KaraokeSubtitles;

    //-------------------------------------------------------------------
    // Enganche en Scene_Battle: añadir el sprite al entrar en batalla
    //-------------------------------------------------------------------
    const _Scene_Battle_createDisplayObjects = Scene_Battle.prototype.createDisplayObjects;
    Scene_Battle.prototype.createDisplayObjects = function () {
        _Scene_Battle_createDisplayObjects.call(this);
        this._karaokeSubtitleSprite = new Sprite_KaraokeSubtitles();
        this.addChild(this._karaokeSubtitleSprite);
    };

})();


//=============================================================================
// Sección: PixelatedEffects
//=============================================================================

(() => {
    "use strict";

    const pluginName = "DreamlinkBattleFX";
    const params = PluginManager.parameters(pluginName);

    const PIXEL_SIZE = Math.max(1, Number(params.pixelSize || 4));
    const ALPHA_THRESHOLD = Number(params.alphaThreshold || 0);
    const COLOR_LEVELS = Number(params.colorLevels || 0);
    const FLIP_Y = String(params.flipY) !== "false";
    let ONLY_IDS = [];
    try {
        ONLY_IDS = JSON.parse(params.onlyAnimations || "[]").map(Number);
    } catch (e) {
        ONLY_IDS = [];
    }

    const FRAGMENT = `
        varying vec2 vTextureCoord;
        uniform sampler2D uSampler;
        uniform vec4 filterArea;
        uniform float pixelSize;
        uniform float alphaThreshold;
        uniform float colorLevels;
        uniform float flipY;

        void main(void) {
            vec2 uv = vTextureCoord;
            if (flipY > 0.5) {
                uv.y = 1.0 - uv.y;
            }
            vec2 size = filterArea.xy;
            vec2 px = uv * size;
            vec2 snapped = (floor(px / pixelSize) + 0.5) * pixelSize;
            vec4 c = texture2D(uSampler, snapped / size);

            // Pasar a color sin premultiplicar para procesar
            vec3 rgb = c.a > 0.0 ? c.rgb / c.a : c.rgb;
            float a = c.a;

            if (alphaThreshold > 0.0) {
                a = a < alphaThreshold ? 0.0 : 1.0;
            }
            if (colorLevels > 1.0) {
                rgb = floor(rgb * colorLevels + 0.5) / colorLevels;
            }

            gl_FragColor = vec4(rgb * a, a);
        }
    `;

    class PixelateFilter extends PIXI.Filter {
        constructor() {
            super(undefined, FRAGMENT, {
                pixelSize: PIXEL_SIZE,
                alphaThreshold: ALPHA_THRESHOLD,
                colorLevels: COLOR_LEVELS,
                flipY: FLIP_Y ? 1.0 : 0.0
            });
        }
    }

    const _Sprite_Animation_setup = Sprite_Animation.prototype.setup;
    Sprite_Animation.prototype.setup = function(targets, animation, mirror, delay) {
        _Sprite_Animation_setup.apply(this, arguments);
        const id = animation && animation.id;
        if (ONLY_IDS.length === 0 || ONLY_IDS.includes(id)) {
            // Effekseer dibuja directamente en el framebuffer, así que el
            // área del filtro tiene que cubrir toda la pantalla.
            this.filterArea = new PIXI.Rectangle(0, 0, Graphics.width, Graphics.height);
            this.filters = [new PixelateFilter()];
        }
    };
})();

//=============================================================================
// Sección: NoDamagePopups
//=============================================================================

(() => {
    "use strict";

    const params = PluginManager.parameters("DreamlinkBattleFX");
    const HIDE_ACTORS = String(params.hideActors) !== "false";
    const HIDE_ENEMIES = String(params.hideEnemies) !== "false";

    function shouldHide(sprite) {
        const battler = sprite._battler;
        if (!battler) return false;
        return battler.isActor() ? HIDE_ACTORS : HIDE_ENEMIES;
    }

    // Se anula solo la creación del sprite del número; la lógica de
    // setupDamagePopup (limpiar la petición y el resultado) sigue igual.
    function patch(klass) {
        if (!Object.prototype.hasOwnProperty.call(klass.prototype, "createDamageSprite")) {
            return;
        }
        const original = klass.prototype.createDamageSprite;
        klass.prototype.createDamageSprite = function() {
            if (shouldHide(this)) return;
            original.apply(this, arguments);
        };
    }

    patch(Sprite_Battler);
    patch(Sprite_Actor);
    patch(Sprite_Enemy);
})();

//=============================================================================
// Sección: BattleAnimationFix
//=============================================================================

(() => {
    "use strict";

    const params = PluginManager.parameters("DreamlinkBattleFX");
    const SCALE_MULT = Math.max(0.1, Number(params.animationScale || 100) / 100);

    let installed = false;

    function install() {
        if (installed) return;
        installed = true;

        // -----------------------------------------------------------------
        // 1) Posición del efecto sobre el objetivo
        // -----------------------------------------------------------------
        const _targetSpritePosition = Sprite_Animation.prototype.targetSpritePosition;

        Sprite_Animation.prototype.targetSpritePosition = function(sprite) {
            const scaleY = Math.abs(sprite.scale.y);
            // Sprites a escala normal: se deja el cálculo que hubiera (motor
            // o Core Engine), así no cambia nada en el resto del juego.
            if (Math.abs(scaleY - 1) < 0.001 && Math.abs(Math.abs(sprite.scale.x) - 1) < 0.001) {
                return _targetSpritePosition.call(this, sprite);
            }

            const name = (this._animation && this._animation.name) || "";
            // Tamaño SIN escalar: el worldTransform ya aplica la escala.
            const w = sprite._frame ? sprite._frame.width : sprite.width;
            const h = sprite._frame ? sprite._frame.height : sprite.height;

            let px = 0;
            let py = -h / 2;
            if (/<(?:HEAD|HEADER|TOP)>/i.test(name)) py = -h;
            if (/<(?:FOOT|FOOTER|BOTTOM)>/i.test(name)) py = 0;
            if (this._animation && this._animation.alignBottom) py = 0;
            if (/<LEFT>/i.test(name)) px = -w / 2;
            if (/<RIGHT>/i.test(name)) px = w / 2;

            let m;
            if ((m = name.match(/<ANCHOR X:[ ](\d+\.?\d*)>/i))) px = Number(m[1]) * w;
            if ((m = name.match(/<ANCHOR Y:[ ](\d+\.?\d*)>/i))) py = (1 - Number(m[1])) * -h;
            if ((m = name.match(/<ANCHOR:[ ](\d+\.?\d*),[ ](\d+\.?\d*)>/i))) {
                px = Number(m[1]) * w;
                py = (1 - Number(m[2])) * -h;
            }
            if ((m = name.match(/<OFFSET X:[ ]([\+\-]\d+)>/i))) px += Number(m[1]);
            if ((m = name.match(/<OFFSET Y:[ ]([\+\-]\d+)>/i))) py += Number(m[1]);
            if ((m = name.match(/<OFFSET:[ ]([\+\-]\d+),[ ]([\+\-]\d+)>/i))) {
                px += Number(m[1]);
                py += Number(m[2]);
            }

            sprite.updateTransform();
            const point = sprite.worldTransform.apply(new Point(px, py));
            // Los sacos ocupan la mitad superior de su sprite; el centro
            // geométrico cae demasiado arriba para los efectos de impacto.
            if (sprite._battler && sprite._battler.isEnemy && sprite._battler.isEnemy()) {
                point.y += Graphics.height * 0.35;
            }
            return point;
        };

        // -----------------------------------------------------------------
        // 2) Animaciones sobre Paul (sprites de BattleFrontStage)
        // -----------------------------------------------------------------
        const _findTargetSprite = Spriteset_Battle.prototype.findTargetSprite;
        Spriteset_Battle.prototype.findTargetSprite = function(target) {
            const found = _findTargetSprite.call(this, target);
            if (found) return found;
            if (target && target.isActor && target.isActor() && this._frontPartySprites) {
                const id = target.actorId();
                return this._frontPartySprites.find(s => s._frontActorId === id) || null;
            }
            return null;
        };

        // -----------------------------------------------------------------
        // 3) Escala global de las animaciones (opcional)
        // -----------------------------------------------------------------
        if (SCALE_MULT !== 1) {
            const _updateEffectGeometry = Sprite_Animation.prototype.updateEffectGeometry;
            Sprite_Animation.prototype.updateEffectGeometry = function() {
                _updateEffectGeometry.call(this);
                if (this._handle && this._animation) {
                    const s = (this._animation.scale / 100) * SCALE_MULT;
                    this._handle.setScale(s, s, s);
                }
            };
        }
    }

    // Después de cargar todos los plugins (así vamos por encima del Core Engine).
    const _Scene_Boot_start = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function() {
        install();
        _Scene_Boot_start.call(this);
    };
})();

//=============================================================================
// Sección: LowHpEffect
//=============================================================================

(() => {
    "use strict";

    const NAME = "DreamlinkBattleFX";
    const P = PluginManager.parameters(NAME);
    const cfg = {
        threshold: Number(P.threshold || 25) / 100,
        actorId: Number(P.actorId || 0),
        battleOnly: P.battleOnly !== "false",
        maxOpacity: Number(P.maxOpacity || 140),
        pulseBpm: Number(P.pulseBpm || 166.8),
        pulseDepth: Number(P.pulseDepth || 25) / 100,
        muffleFreq: Math.max(100, Number(P.muffleFreq || 700)),
        muffleQ: Number(P.muffleQ || 0.7),
        fadeFrames: Math.max(1, Number(P.fadeFrames || 30))
    };
    const OPEN_FREQ = 20000;

    const state = { enabled: true, level: 0, time: 0 };

    const setEnabledCommand = args => {
        state.enabled = args.enabled === "true";
    };
    PluginManager.registerCommand(NAME, "setEnabled", setEnabledCommand);
    // Compatibilidad: los eventos antiguos guardan el nombre del plugin original.
    PluginManager.registerCommand("LowHpEffect", "setEnabled", setEnabledCommand);

    //-------------------------------------------------------------------------
    // Lógica: ¿qué intensidad toca ahora mismo?
    //-------------------------------------------------------------------------

    function watchedRate() {
        if (!$gameParty) return null;
        if (cfg.actorId === 0) {
            const leader = $gameParty.leader();
            return leader ? leader.hpRate() : null;
        }
        if (cfg.actorId < 0) {
            const alive = $gameParty.members().filter(a => a.isAlive());
            return alive.length ? Math.min(...alive.map(a => a.hpRate())) : 0;
        }
        const actor = $gameActors.actor(cfg.actorId);
        return actor ? actor.hpRate() : null;
    }

    function targetLevel() {
        if (!state.enabled || !$gameParty) return 0;
        if (cfg.battleOnly && !$gameParty.inBattle()) return 0;
        const rate = watchedRate();
        if (rate === null || rate > cfg.threshold) return 0;
        // Arranca en cero justo bajo el umbral y crece gradualmente hasta
        // intensidad máxima al agotarse la vida.
        return Math.max(0, Math.min(1, 1 - rate / cfg.threshold));
    }

    function freqForLevel(level) {
        return OPEN_FREQ * Math.pow(cfg.muffleFreq / OPEN_FREQ, level);
    }

    function updateState() {
        state.time++;
        const target = targetLevel();
        const step = 1 / cfg.fadeFrames;
        if (state.level < target) state.level = Math.min(target, state.level + step);
        else if (state.level > target) state.level = Math.max(target, state.level - step);

        if (state.level !== appliedLevel) {
            appliedLevel = state.level;
            const f = freqForLevel(state.level);
            for (const node of filters) node.frequency.value = f;
        }
    }

    let appliedLevel = -1;

    const _Scene_Base_update = Scene_Base.prototype.update;
    Scene_Base.prototype.update = function () {
        updateState();
        _Scene_Base_update.call(this);
    };

    //-------------------------------------------------------------------------
    // Audio: filtro paso-bajo solo en los buffers de BGM
    //-------------------------------------------------------------------------

    // Todo lo que se conecte al destino de un AudioContext (BGM, BGS, ME, SE,
    // y contextos propios de otros plugins) pasa antes por un filtro paso-bajo.
    // No depende de cómo el core de MZ arme su cadena de nodos.
    const filters = new Set();
    const filterByContext = new WeakMap();
    const _connect = AudioNode.prototype.connect;
    const _disconnect = AudioNode.prototype.disconnect;

    function filterFor(ctx) {
        let f = filterByContext.get(ctx);
        if (!f) {
            f = ctx.createBiquadFilter();
            f.type = "lowpass";
            f.frequency.value = freqForLevel(state.level);
            f.Q.value = cfg.muffleQ;
            _connect.call(f, ctx.destination);
            filterByContext.set(ctx, f);
            filters.add(f);
            console.log(NAME + ": filtro de audio global creado");
        }
        return f;
    }

    AudioNode.prototype.connect = function (dest, ...rest) {
        if (typeof AudioDestinationNode !== "undefined" && dest instanceof AudioDestinationNode) {
            _connect.call(this, filterFor(this.context), ...rest);
            return dest;
        }
        return _connect.call(this, dest, ...rest);
    };

    AudioNode.prototype.disconnect = function (dest, ...rest) {
        if (typeof AudioDestinationNode !== "undefined" && dest instanceof AudioDestinationNode) {
            return _disconnect.call(this, filterFor(this.context), ...rest);
        }
        return _disconnect.call(this, dest, ...rest);
    };

    // Por si el core ya había conectado su ganancia maestra antes de cargar este plugin.
    if (typeof WebAudio !== "undefined" && WebAudio._masterGainNode && WebAudio._context) {
        try {
            _disconnect.call(WebAudio._masterGainNode);
            WebAudio._masterGainNode.connect(WebAudio._context.destination);
        } catch (e) { console.warn(NAME, e); }
    }

    //-------------------------------------------------------------------------
    // Visual: viñeta roja con latido, por debajo de las ventanas
    //-------------------------------------------------------------------------

    // 1 justo en el beat, cayendo a 0 hasta el siguiente. Usa los beats reales
    // de la canción (SongChartManager) leyendo la posición real del BGM, igual
    // que BattleFrontStage; si no hay lista, cae al BPM de respaldo.
    function beatIntensity() {
        if (cfg.pulseBpm <= 0 && !songBeats()) return 1;
        const buffer = AudioManager._bgmBuffer;
        const playing = buffer && buffer.isPlaying();
        const pos = playing ? buffer.seek() : state.time / 60;
        const beats = playing ? songBeats() : null;
        let frac;
        if (beats && pos >= beats[0] && pos < beats[beats.length - 1]) {
            let lo = 0, hi = beats.length - 1;
            while (hi - lo > 1) {
                const mid = (lo + hi) >> 1;
                if (beats[mid] <= pos) lo = mid; else hi = mid;
            }
            frac = (pos - beats[lo]) / (beats[hi] - beats[lo]);
        } else {
            const dur = 60 / (cfg.pulseBpm || 166.8);
            frac = (pos % dur) / dur;
        }
        const k = 1 - Math.max(0, Math.min(1, frac));
        return k * k;
    }

    function songBeats() {
        if (typeof BattleFlowHook === "undefined" || typeof SongChartManager === "undefined") return null;
        const name = BattleFlowHook._activeSongName;
        if (!name || !$gameParty || !$gameParty.inBattle()) return null;
        const beats = SongChartManager.beats(name);
        return beats && beats.length > 1 ? beats : null;
    }

    // Glitch sutil de imagen: pequeños cortes horizontales y separación RGB
    // que aparecen en ráfagas cuando la viñeta de vida baja está activa.
    const LOW_HP_GLITCH_FRAGMENT = `
        precision mediump float;
        varying vec2 vTextureCoord;
        uniform sampler2D uSampler;
        uniform float uTime;
        uniform float uStrength;

        float noise(float value) {
            return fract(sin(value * 127.1) * 43758.5453);
        }

        void main(void) {
            float frame = floor(uTime * 12.0);
            float burst = step(0.74, noise(frame + 4.17)) * clamp(uStrength, 0.0, 1.0);
            float row = floor(vTextureCoord.y * 180.0);
            float slice = step(0.955, noise(row + frame * 91.7)) * burst;
            float offset = (noise(row * 2.3 + frame * 17.1) - 0.5) * 0.024 * slice;

            vec2 uv = vTextureCoord;
            uv.x = clamp(uv.x + offset, 0.001, 0.999);
            vec4 base = texture2D(uSampler, uv);

            float split = 0.003 * burst;
            float red = texture2D(uSampler, vec2(clamp(uv.x + split, 0.001, 0.999), uv.y)).r;
            float blue = texture2D(uSampler, vec2(clamp(uv.x - split, 0.001, 0.999), uv.y)).b;
            vec3 color = vec3(red, base.g, blue);
            color *= 1.0 - 0.12 * slice;
            gl_FragColor = vec4(color, base.a);
        }
    `;

    function updateLowHpGlitch(scene, level) {
        const spriteset = scene && scene._spriteset;
        if (!spriteset || typeof PIXI === "undefined" || !PIXI.Filter) return;

        if (!scene._lowHpGlitchFilter) {
            scene._lowHpGlitchFilter = new PIXI.Filter(null, LOW_HP_GLITCH_FRAGMENT, {
                uTime: 0,
                uStrength: 0
            });
        }
        const filter = scene._lowHpGlitchFilter;
        filter.uniforms.uTime = state.time / 60;
        filter.uniforms.uStrength = level;

        const current = spriteset.filters || [];
        if (level > 0.001) {
            if (!current.includes(filter)) spriteset.filters = current.concat(filter);
        } else if (current.includes(filter)) {
            const remaining = current.filter(item => item !== filter);
            spriteset.filters = remaining.length ? remaining : null;
        }
    }

    class Sprite_LowHpOverlay extends Sprite {
        constructor() {
            super(new Bitmap(Graphics.width, Graphics.height));
            const bmp = this.bitmap;
            const ctx = bmp.context;
            const w = bmp.width;
            const h = bmp.height;
            const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) / 2);
            g.addColorStop(0, "rgba(200,0,0,0.12)");
            g.addColorStop(0.6, "rgba(200,0,0,0.35)");
            g.addColorStop(1, "rgba(170,0,0,0.9)");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
            bmp._baseTexture.update();
            this.visible = false;
        }

        update() {
            super.update();
            const level = state.level;
            updateLowHpGlitch(this.parent, level);
            this.visible = level > 0.001;
            if (!this.visible) return;
            const pulse = 1 - cfg.pulseDepth + cfg.pulseDepth * beatIntensity();
            this.opacity = Math.max(0, Math.min(255, cfg.maxOpacity * level * pulse));
        }
    }

    const _Scene_Base_createWindowLayer = Scene_Base.prototype.createWindowLayer;
    Scene_Base.prototype.createWindowLayer = function () {
        if (this instanceof Scene_Battle || (!cfg.battleOnly && this instanceof Scene_Map)) {
            this._lowHpOverlay = new Sprite_LowHpOverlay();
            this.addChild(this._lowHpOverlay);
        }
        _Scene_Base_createWindowLayer.call(this);
    };
})();
