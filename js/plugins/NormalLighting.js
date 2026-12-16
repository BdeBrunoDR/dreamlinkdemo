//=============================================================================
// NormalLighting.js  (RPG Maker MZ)  v1.0
//=============================================================================
/*:
 * @target MZ
 * @plugindesc v1.0 Iluminación con normal maps (efecto 3D en personajes), luces ilimitadas, parpadeo, ambiente de color y oscurecimiento del mapa.
 *
 * @param ambient
 * @text Luz ambiente por defecto
 * @desc Brillo donde no llega ninguna luz: 0 = negro, 1 = sin oscurecer. Solo se aplica si hay luces o un ambiente definido.
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 0.35
 *
 * @param ambientColor
 * @text Color del ambiente (hex)
 * @desc Tinte de la luz ambiente. ffffff = neutro. Ej.: 6677bb para una noche azulada.
 * @type string
 * @default ffffff
 *
 * @param lightHeight
 * @text Altura de las luces (px)
 * @desc Altura por defecto de las luces sobre el suelo. Menos altura = más contraste en el relieve; más = luz más plana.
 * @type number
 * @min 1
 * @default 96
 *
 * @param normalStrength
 * @text Intensidad del relieve
 * @desc 1 = normal map tal cual. Más de 1 exagera el relieve, menos lo suaviza.
 * @type number
 * @decimals 2
 * @min 0
 * @default 1.00
 *
 * @param specular
 * @text Brillo especular
 * @desc Reflejos brillantes en el relieve. 0 = desactivado. Prueba con 0.3 - 0.6.
 * @type number
 * @decimals 2
 * @min 0
 * @default 0
 *
 * @param shininess
 * @text Dureza del brillo
 * @desc Más alto = reflejos más pequeños y duros (solo si el brillo especular es mayor que 0).
 * @type number
 * @min 1
 * @default 24
 *
 * @param maxLights
 * @text Luces por sprite (1-8)
 * @desc Cuántas luces como máximo iluminan a la vez a cada personaje (las más influyentes). Más luces = más carga de GPU.
 * @type number
 * @min 1
 * @max 8
 * @default 4
 *
 * @param mapShading
 * @text Oscurecer también el mapa
 * @desc Aplica la luz ambiente y las luces al mapa entero (suelo, paredes y personajes), no solo a los personajes.
 * @type boolean
 * @on Sí
 * @off No
 * @default false
 *
 * @param enableSwitch
 * @text Interruptor de activación
 * @desc Si eliges un interruptor, la iluminación solo funciona mientras esté activado. 0 = siempre activa.
 * @type switch
 * @default 0
 *
 * @command SetLight
 * @text Luz fija
 * @desc Coloca una luz en una casilla del mapa. Si el id ya existe, la mueve o la cambia.
 * @arg id
 * @text Id de luz (1-99)
 * @type number
 * @min 1
 * @max 99
 * @default 1
 * @arg x
 * @text X (casilla)
 * @type number
 * @default 0
 * @arg y
 * @text Y (casilla)
 * @type number
 * @default 0
 * @arg color
 * @text Color (hex)
 * @type string
 * @default ffddaa
 * @arg radius
 * @text Radio (px)
 * @type number
 * @min 1
 * @default 240
 * @arg intensity
 * @text Intensidad
 * @desc 1 = normal, 0.5 = mitad, 2 = doble.
 * @type number
 * @decimals 2
 * @min 0
 * @default 1.00
 * @arg flicker
 * @text Parpadeo (0-1)
 * @desc 0 = luz estable. 0.15 = vela suave, 0.4 = fuego.
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 0
 * @arg height
 * @text Altura (px, 0 = la del plugin)
 * @type number
 * @min 0
 * @default 0
 *
 * @command FollowLight
 * @text Luz que sigue
 * @desc Una luz que sigue al jugador o a un evento. La del jugador se mantiene al cambiar de mapa.
 * @arg id
 * @text Id de luz (1-99)
 * @type number
 * @min 1
 * @max 99
 * @default 1
 * @arg target
 * @text Objetivo
 * @type select
 * @option Jugador
 * @value player
 * @option Este evento
 * @value this
 * @option Evento por id
 * @value event
 * @default player
 * @arg eventId
 * @text Id del evento (si "Evento por id")
 * @type number
 * @default 1
 * @arg color
 * @text Color (hex)
 * @type string
 * @default ffddaa
 * @arg radius
 * @text Radio (px)
 * @type number
 * @min 1
 * @default 240
 * @arg intensity
 * @text Intensidad
 * @type number
 * @decimals 2
 * @min 0
 * @default 1.00
 * @arg flicker
 * @text Parpadeo (0-1)
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 0
 * @arg height
 * @text Altura (px, 0 = la del plugin)
 * @type number
 * @min 0
 * @default 0
 *
 * @command ClearLight
 * @text Quitar luz
 * @arg id
 * @text Id de luz (1-99)
 * @type number
 * @min 1
 * @max 99
 * @default 1
 *
 * @command ClearAllLights
 * @text Quitar todas las luces
 * @desc Quita las luces creadas con comandos (no las de etiquetas <Light>).
 *
 * @command SetAmbient
 * @text Cambiar luz ambiente
 * @desc Cambia el brillo y el tinte del ambiente, con transición opcional. Se guarda en la partida.
 * @arg level
 * @text Nivel (0-1)
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 0.35
 * @arg color
 * @text Color (hex, vacío = no cambiar)
 * @type string
 * @default
 * @arg frames
 * @text Duración de la transición (frames)
 * @desc 0 = cambio instantáneo. 60 = 1 segundo.
 * @type number
 * @min 0
 * @default 0
 *
 * @command ResetAmbient
 * @text Quitar ambiente
 * @desc Vuelve a la luz ambiente por defecto del plugin (y sin oscurecer si no hay luces).
 * @arg frames
 * @text Duración de la transición (frames)
 * @type number
 * @min 0
 * @default 0
 *
 * @help
 * ============================================================================
 * NORMAL MAPS
 * ============================================================================
 * Para cada hoja "Actor1.png" crea "Actor1_n.png" en img/characters/.
 * Normal map estándar: R = x (derecha), G = y (arriba), B = z (hacia ti).
 * Puede tener otra resolución que la hoja siempre que mantenga las mismas
 * proporciones y la misma disposición de frames.
 * Las hojas sin normal map se iluminan como una superficie plana (el plugin
 * lo genera por código, no hace falta crear nada).
 * Solo funciona en WebGL.
 *
 * ============================================================================
 * LUCES POR COMANDO DE PLUGIN
 * ============================================================================
 * Luz fija, Luz que sigue (jugador / evento), Quitar luz, Quitar todas.
 * Puedes tener hasta 99 luces. Cada personaje usa las más influyentes
 * (parámetro "Luces por sprite").
 * - Radio: alcance en píxeles, medido sobre el suelo.
 * - Intensidad: multiplica el color de la luz.
 * - Parpadeo: 0 = estable, 0.15 = vela, 0.4 = fuego.
 * - Altura: altura de esa luz sobre el suelo (0 = la del parámetro).
 * Las luces se guardan en la partida. Al cambiar de mapa se quitan, excepto
 * las que siguen al jugador.
 *
 * ============================================================================
 * LUCES POR ETIQUETA EN EVENTOS (antorchas, lámparas...)
 * ============================================================================
 * Escribe en la nota del evento, o en un Comentario de la página activa:
 *
 *   <Light: color radio intensidad parpadeo altura>
 *
 * Todos los valores son opcionales y van en ese orden. Ejemplos:
 *   <Light: ff8800 180>
 *   <Light: ff8800 180 1 0.3>
 *
 * En la nota, la luz siempre está encendida. En un Comentario, se enciende y
 * apaga con la página del evento (por ejemplo, con un interruptor).
 * Un evento borrado (Borrar evento temporalmente) deja de emitir luz.
 *
 * ============================================================================
 * LUZ AMBIENTE
 * ============================================================================
 * - Parámetros "Luz ambiente" y "Color del ambiente".
 * - Comando "Cambiar luz ambiente" (con transición) y "Quitar ambiente".
 * - Etiqueta en la nota de un mapa:   <NLAmbient: 0.3>
 *   o con tinte:                      <NLAmbient: 0.3 6677bb>
 *   Se aplica al entrar en ese mapa y se quita al salir a otro sin etiqueta.
 * Sin luces ni ambiente definido, el plugin no toca nada.
 * Con las luces apagándose o encendiéndose el ambiente cambia suavemente.
 *
 * ============================================================================
 * OSCURECER TAMBIÉN EL MAPA (opcional)
 * ============================================================================
 * Con el parámetro "Oscurecer también el mapa" en Sí, la luz ambiente y las
 * luces se aplican a todo el mapa y no solo a los personajes. Los
 * personajes mantienen su efecto de relieve por encima.
 * Si con ese modo notas algún problema, ponlo en No.
 *
 * ============================================================================
 * OTROS
 * ============================================================================
 * - Brillo especular y relieve ajustables en los parámetros.
 * - Interruptor de activación para apagar todo el sistema.
 * - Si el shader falla en algún equipo, el plugin se desactiva y avisa en la
 *   consola (F8) en lugar de colgar el juego.
 */
(() => {
    "use strict";
    const NAME = "NormalLighting";
    const P = PluginManager.parameters(NAME);

    const num = (v, d) => { const n = parseFloat(v); return isNaN(n) ? d : n; };
    const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

    function parseColor(hex, fallback) {
        const s = String(hex === undefined || hex === null ? "" : hex).trim().replace("#", "");
        if (!/^[0-9a-fA-F]{6}$/.test(s)) return (fallback || [1, 1, 1]).slice();
        const c = parseInt(s, 16);
        return [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
    }

    const AMBIENT = clamp(num(P.ambient, 0.35), 0, 1);
    const AMBIENT_COLOR = parseColor(P.ambientColor, [1, 1, 1]);
    const LIGHT_Z = Math.max(num(P.lightHeight, 96), 1);
    const STRENGTH = Math.max(num(P.normalStrength, 1), 0);
    const SPECULAR = Math.max(num(P.specular, 0), 0);
    const SHININESS = Math.max(num(P.shininess, 24), 1);
    const MAX = clamp(Math.round(num(P.maxLights, 4)), 1, 8);
    const MAP_SHADING = P.mapShading === "true";
    const ENABLE_SWITCH = Math.max(Math.round(num(P.enableSwitch, 0)), 0);
    const MAX_ID = 99;
    const SHADE_SCALE = 2; // el oscurecimiento del mapa se dibuja a media resolución
    const DEFAULT_LIGHT_COLOR = [1, 0.867, 0.667];

    let broken = false; // se pone a true si el shader no se puede crear

    // ---- Estado (se guarda en la partida, dentro de $gameSystem) -----------
    // lights[id] = { type: "fixed"|"follow", x, y (casillas), target, eventId,
    //                color [r,g,b], radius, intensity, flicker, height }
    function data() {
        const s = $gameSystem;
        if (!s._nlData) s._nlData = { lights: {}, ambient: null, color: null, fromMap: false };
        return s._nlData;
    }

    function makeLight(args, base) {
        base.color = parseColor(args.color, DEFAULT_LIGHT_COLOR);
        base.radius = Math.max(num(args.radius, 240), 1);
        base.intensity = Math.max(num(args.intensity, 1), 0);
        base.flicker = clamp(num(args.flicker, 0), 0, 1);
        base.height = Math.max(num(args.height, 0), 0);
        return base;
    }
    const lightId = args => clamp(Math.round(num(args.id, 1)), 1, MAX_ID);

    // ---- Luz ambiente (valor actual con transición) ------------------------
    let ambCur = null;     // [r,g,b] actual
    let ambFrames = 0;     // transición lineal en curso (frames restantes)
    let ambSnap = false;   // cambiar al instante en el próximo frame

    function ambientTarget() {
        const d = data();
        const lv = (d.ambient === null || d.ambient === undefined) ? AMBIENT : d.ambient;
        const c = d.color || AMBIENT_COLOR;
        return [lv * c[0], lv * c[1], lv * c[2]];
    }
    function updateAmbient(on) {
        const t = on ? ambientTarget() : [1, 1, 1];
        if (!ambCur || ambSnap) {
            ambCur = t.slice(); ambSnap = false; ambFrames = 0;
            return;
        }
        if (ambFrames > 0) {
            for (let i = 0; i < 3; i++) ambCur[i] += (t[i] - ambCur[i]) / ambFrames;
            ambFrames--;
        } else {
            for (let i = 0; i < 3; i++) {
                const diff = t[i] - ambCur[i];
                ambCur[i] = Math.abs(diff) < 0.003 ? t[i] : ambCur[i] + diff * 0.1;
            }
        }
    }
    const isWhite = v => v[0] > 0.995 && v[1] > 0.995 && v[2] > 0.995;

    function setAmbientTransition(frames) {
        const fr = Math.round(num(frames, 0));
        if (fr > 0) ambFrames = fr; else ambSnap = true;
    }

    // ---- Comandos de plugin -------------------------------------------------
    PluginManager.registerCommand(NAME, "SetLight", args => {
        data().lights[lightId(args)] = makeLight(args, {
            type: "fixed", x: num(args.x, 0), y: num(args.y, 0)
        });
    });
    PluginManager.registerCommand(NAME, "FollowLight", function(args) {
        let eventId = 0;
        if (args.target === "this") eventId = this.eventId();
        else if (args.target === "event") eventId = Math.round(num(args.eventId, 0));
        data().lights[lightId(args)] = makeLight(args, {
            type: "follow",
            target: args.target === "player" ? "player" : "event",
            eventId: eventId
        });
    });
    PluginManager.registerCommand(NAME, "ClearLight", args => {
        delete data().lights[lightId(args)];
    });
    PluginManager.registerCommand(NAME, "ClearAllLights", () => {
        const d = data();
        for (const k of Object.keys(d.lights)) delete d.lights[k];
    });
    PluginManager.registerCommand(NAME, "SetAmbient", args => {
        const d = data();
        d.ambient = clamp(num(args.level, AMBIENT), 0, 1);
        if (String(args.color || "").trim() !== "") d.color = parseColor(args.color);
        d.fromMap = false;
        setAmbientTransition(args.frames);
    });
    PluginManager.registerCommand(NAME, "ResetAmbient", args => {
        const d = data();
        d.ambient = null; d.color = null; d.fromMap = false;
        setAmbientTransition(args.frames);
    });

    // ---- Cambio de mapa / carga de partida ---------------------------------
    function clearMapLights() {
        const d = data();
        for (const k of Object.keys(d.lights)) {
            const l = d.lights[k];
            if (!(l.type === "follow" && l.target === "player")) delete d.lights[k];
        }
    }
    const NOTE_AMBIENT = /<NLAmbient:\s*([\d.]+)(?:\s+#?([0-9a-fA-F]{6}))?\s*>/i;

    const _mapSetup = Game_Map.prototype.setup;
    Game_Map.prototype.setup = function(mapId) {
        _mapSetup.call(this, mapId);
        if (!$gameSystem) return;
        clearMapLights();
        const d = data();
        const m = NOTE_AMBIENT.exec(($dataMap && $dataMap.note) || "");
        if (m) {
            d.ambient = clamp(parseFloat(m[1]), 0, 1);
            d.color = m[2] ? parseColor(m[2]) : null;
            d.fromMap = true;
        } else if (d.fromMap) {
            d.ambient = null; d.color = null; d.fromMap = false;
        }
        ambCur = null; ambFrames = 0; ambSnap = false; cacheFrame = -1;
    };

    const _setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        _setupNewGame.call(this);
        ambCur = null; ambFrames = 0; ambSnap = false; cacheFrame = -1;
    };
    const _extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        _extractSaveContents.call(this, contents);
        ambCur = null; ambFrames = 0; ambSnap = false; cacheFrame = -1;
    };

    // ---- Luces de eventos: <Light: color radio intensidad parpadeo altura> -
    const LIGHT_TAG = /<Light:\s*([^>]*)>/i;

    function parseEventLight(ev) {
        let text = "";
        if (ev._pageIndex >= 0) {
            const list = ev.list();
            if (list) {
                for (const cmd of list) {
                    if (cmd.code === 108 || cmd.code === 408) text += cmd.parameters[0] + "\n";
                }
            }
        }
        let m = LIGHT_TAG.exec(text);
        if (!m) m = LIGHT_TAG.exec((ev.event() && ev.event().note) || "");
        if (!m) return null;
        const t = m[1].trim().split(/\s+/);
        return makeLight(
            { color: t[0], radius: t[1], intensity: t[2], flicker: t[3], height: t[4] },
            { type: "follow", target: "event", eventId: ev.eventId() }
        );
    }

    const _setupPage = Game_Event.prototype.setupPage;
    Game_Event.prototype.setupPage = function() {
        _setupPage.call(this);
        this._nlLight = parseEventLight(this);
    };

    // ---- Luces activas en pantalla (se calculan una vez por frame) ---------
    let cacheFrame = -1;
    let active = [];            // { sx, sy, col[3], radius, power, height }
    let lightingActive = false; // ¿hay algo que dibujar este frame?

    function enabled() {
        return ENABLE_SWITCH <= 0 || $gameSwitches.value(ENABLE_SWITCH);
    }

    function addActive(l, key, sx, sy, time) {
        let f = 1;
        if (l.flicker > 0) {
            const p = key * 12.9898;
            const w = Math.sin(time * 0.21 + p) * 0.5
                    + Math.sin(time * 0.53 + p * 1.7) * 0.3
                    + Math.sin(time * 1.10 + p * 2.3) * 0.2;
            f = 1 + l.flicker * w * 0.5;
        }
        const k = l.intensity * f;
        const radius = l.radius * f;
        if (sx + radius < 0 || sx - radius > Graphics.width ||
            sy + radius < 0 || sy - radius > Graphics.height) return;
        const col = [l.color[0] * k, l.color[1] * k, l.color[2] * k];
        active.push({
            sx: sx, sy: sy, col: col, radius: radius,
            power: Math.max(col[0], col[1], col[2]),
            height: l.height > 0 ? l.height : LIGHT_Z
        });
    }

    function refreshLights() {
        if (cacheFrame === Graphics.frameCount) return;
        cacheFrame = Graphics.frameCount;
        active = [];
        if (!$gameMap || !$gameSystem || !$gameSwitches) { lightingActive = false; return; }
        const on0 = enabled();
        const d = data();
        const th = $gameMap.tileHeight(), tw = $gameMap.tileWidth();
        const time = Graphics.frameCount;
        if (on0) {
            for (const id of Object.keys(d.lights)) {
                const l = d.lights[id];
                let sx, sy;
                if (l.type === "fixed") {
                    sx = ($gameMap.adjustX(l.x) + 0.5) * tw;
                    sy = ($gameMap.adjustY(l.y) + 0.5) * th;
                } else {
                    const ch = l.target === "player" ? $gamePlayer : $gameMap.event(l.eventId);
                    if (!ch) continue;
                    sx = ch.screenX();
                    sy = ch.screenY() - th / 2; // screenY() son los pies
                }
                addActive(l, Number(id), sx, sy, time);
            }
            for (const ev of $gameMap.events()) {
                if (ev._nlLight === undefined) ev._nlLight = parseEventLight(ev);
                const l = ev._nlLight;
                if (l && !ev._erased) {
                    addActive(l, 100 + ev.eventId(), ev.screenX(), ev.screenY() - th / 2, time);
                }
            }
        }
        const on = on0 && (active.length > 0 || d.ambient !== null);
        updateAmbient(on);
        lightingActive = on || !isWhite(ambCur);
    }

    // ---- Shader -------------------------------------------------------------
    const FRAG = `
        precision highp float;
        varying vec2 vTextureCoord;
        uniform sampler2D uSampler;
        uniform sampler2D uNormal;
        uniform vec4 inputSize;
        uniform vec4 outputFrame;
        uniform vec4 uFrame;                 // x, y, w, h del frame en el normal map (0..1)
        uniform vec3 uLightVec[${MAX}];      // del sprite a cada luz (px), z = altura
        uniform vec3 uLightColor[${MAX}];    // color * intensidad
        uniform float uRadius[${MAX}];       // 0 = luz apagada
        uniform vec3 uAmbient;
        uniform float uStrength;
        uniform float uSpecular;
        uniform float uShine;
        uniform float uRelative;             // 1 = el mapa ya aplica la luz plana
        void main() {
            vec2 local = vTextureCoord * inputSize.xy / outputFrame.zw;
            vec4 c = texture2D(uSampler, vTextureCoord);
            vec4 nt = texture2D(uNormal, uFrame.xy + local * uFrame.zw);
            vec3 n = vec3(0.0, 0.0, 1.0);
            if (nt.a > 0.01) {
                n = nt.rgb / nt.a * 2.0 - 1.0;   // quitar el alfa premultiplicado
                n.xy *= uStrength;
                if (length(n) < 0.1) n = vec3(0.0, 0.0, 1.0);
                n = normalize(n);
            }
            vec3 lit = uAmbient;
            vec3 flatLit = uAmbient;
            vec3 spec = vec3(0.0);
            for (int i = 0; i < ${MAX}; i++) {
                if (uRadius[i] <= 0.0) continue;
                vec3 L = uLightVec[i];
                float atten = clamp(1.0 - length(L.xy) / uRadius[i], 0.0, 1.0);
                vec3 Ld = normalize(L);
                lit += uLightColor[i] * max(dot(n, Ld), 0.0) * atten;
                flatLit += uLightColor[i] * Ld.z * atten;
                if (uSpecular > 0.0) {
                    vec3 h = normalize(Ld + vec3(0.0, 0.0, 1.0));
                    spec += uLightColor[i] * pow(max(dot(n, h), 0.0), uShine) * atten;
                }
            }
            vec3 shade = lit;
            if (uRelative > 0.5) shade = lit / max(flatLit, vec3(0.02));
            shade = min(shade, vec3(4.0));
            gl_FragColor = vec4(c.rgb * shade + spec * uSpecular * c.a, c.a); // c ya viene premultiplicado
        }
    `;

    function makeFilter() {
        try {
            const f = new PIXI.Filter(null, FRAG, {
                uNormal: PIXI.Texture.EMPTY,
                uFrame: [0, 0, 1, 1],
                uLightVec: new Array(MAX * 3).fill(0),
                uLightColor: new Array(MAX * 3).fill(0),
                uRadius: new Array(MAX).fill(0),
                uAmbient: [1, 1, 1],
                uStrength: STRENGTH,
                uSpecular: SPECULAR,
                uShine: SHININESS,
                uRelative: 0
            });
            f.padding = 0;
            f.autoFit = false; // que no recorte el filtro en el borde de la pantalla (desalinearía el relieve)
            f._nlVec = new Array(MAX * 3).fill(0);
            f._nlCol = new Array(MAX * 3).fill(0);
            f._nlRad = new Array(MAX).fill(0);
            return f;
        } catch (e) {
            broken = true;
            console.error("[NormalLighting] No se pudo crear el shader; el plugin se desactiva.", e);
            return null;
        }
    }

    // ---- Carga de normal maps ----------------------------------------------
    // Se usa Bitmap.load directamente (no ImageManager.loadBitmap): ImageManager
    // lanza un error fatal si un archivo de su caché no existe, y aquí es
    // normal que muchas hojas no tengan _n.png.
    const normalCache = {};

    // Normal map plano (todo apunta hacia ti): 1x1 px, color #8080FF.
    let flatBitmap = null;
    function flatNormal() {
        if (!flatBitmap) {
            flatBitmap = new Bitmap(1, 1);
            flatBitmap.fillRect(0, 0, 1, 1, "#8080ff");
        }
        return flatBitmap;
    }

    // En NW.js (juego de escritorio sin cifrar) se comprueba el archivo sin
    // hacer ninguna petición, así que no sale el aviso ERR_FILE_NOT_FOUND.
    // En navegador devuelve null (no se puede saber sin pedirlo).
    function normalFileExists(name) {
        if (!Utils.isNwjs() || Utils.hasEncryptedImages()) return null;
        try {
            const fs = require("fs"), path = require("path");
            const base = path.dirname(process.mainModule.filename);
            return fs.existsSync(path.join(base, "img", "characters", name + "_n.png"));
        } catch (e) {
            return null;
        }
    }

    function getNormalBitmap(name) {
        if (!normalCache[name]) {
            if (normalFileExists(name) === false) {
                normalCache[name] = flatNormal();
            } else {
                const bmp = Bitmap.load("img/characters/" + Utils.encodeURI(name) + "_n.png");
                bmp.smooth = false; // los normal maps de pixel art deben verse nítidos
                normalCache[name] = bmp;
            }
        }
        return normalCache[name];
    }

    // ---- Enganche en Sprite_Character --------------------------------------
    // Se añade/quita nuestro filtro sin pisar los demás (p. ej. el ColorFilter
    // de MZ para los destellos de animaciones).
    function nlAttach(sprite, f) {
        const arr = sprite._filters;
        if (arr && arr.indexOf(f) >= 0) return;
        sprite.filters = arr ? arr.concat([f]) : [f];
    }
    function nlDetach(sprite) {
        const f = sprite._nlFilter, arr = sprite._filters;
        if (!f || !arr || arr.indexOf(f) < 0) return;
        const rest = arr.filter(x => x !== f);
        sprite.filters = rest.length ? rest : null;
    }

    const cand = [];
    function pickLights(cx, cy) {
        cand.length = 0;
        for (const l of active) {
            const dx = l.sx - cx, dy = l.sy - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist >= l.radius) continue;
            cand.push({ l: l, dx: dx, dy: dy, w: (1 - dist / l.radius) * l.power });
        }
        if (cand.length > MAX) {
            cand.sort((a, b) => b.w - a.w);
            cand.length = MAX;
        }
        return cand;
    }

    const _update = Sprite_Character.prototype.update;
    Sprite_Character.prototype.update = function() {
        _update.call(this);
        if (!broken) this.updateNormalLighting();
    };

    Sprite_Character.prototype.updateNormalLighting = function() {
        refreshLights();
        const ch = this._character;
        if (!lightingActive || !ambCur || !this.bitmap || !ch) { nlDetach(this); return; }
        if (!this.visible) return;
        const name = ch.characterName();
        if (!name || ch.isTile()) { nlDetach(this); return; }

        // Cargar el normal map si cambió la hoja
        if (this._nlName !== name) {
            this._nlName = name;
            this._nlBitmap = getNormalBitmap(name);
        }
        let nb = this._nlBitmap;
        if (nb && nb.isError()) { // no existe el _n.png: usar uno plano
            nb = this._nlBitmap = normalCache[name] = flatNormal();
        }
        if (!nb || !nb.isReady() || nb.width === 0) { nlDetach(this); return; } // aún cargando

        // Frame actual. En la hierba alta MZ pone el frame principal con ancho
        // 0 y dibuja con dos mitades (_upperBody / _lowerBody): se usa la unión.
        let fr = this._frame;
        if (fr.width === 0 && this._upperBody && this._lowerBody) {
            const a = this._upperBody._frame, b = this._lowerBody._frame;
            fr = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y),
                   width: Math.max(a.width, b.width), height: a.height + b.height };
        }
        if (fr.width === 0 || fr.height === 0) { nlDetach(this); return; }

        const cs = pickLights(this.x, this.y - fr.height / 2);
        // Con el mapa oscurecido, los sprites fuera del alcance de las luces
        // no necesitan filtro (más rendimiento).
        if (MAP_SHADING && cs.length === 0) { nlDetach(this); return; }

        if (!this._nlFilter) {
            this._nlFilter = makeFilter();
            if (!this._nlFilter) return;
        }
        const f = this._nlFilter;
        const u = f.uniforms;
        const isFlat = nb === flatBitmap;

        u.uNormal = nb.baseTexture;
        const sw = this.bitmap.width, sh = this.bitmap.height;
        u.uFrame = isFlat ? [0, 0, 1, 1]
            : [fr.x / sw, fr.y / sh, fr.width / sw, fr.height / sh]; // relativo a la hoja: el normal map puede tener otra resolución
        u.uAmbient = [ambCur[0], ambCur[1], ambCur[2]];
        u.uRelative = MAP_SHADING ? 1 : 0;

        const vec = f._nlVec, col = f._nlCol, rad = f._nlRad;
        vec.fill(0); col.fill(0); rad.fill(0);
        for (let i = 0; i < cs.length; i++) {
            const c = cs[i], l = c.l;
            vec[i * 3] = c.dx;
            vec[i * 3 + 1] = -c.dy; // y invertida (normal map: verde = arriba)
            vec[i * 3 + 2] = l.height;
            col[i * 3] = l.col[0];
            col[i * 3 + 1] = l.col[1];
            col[i * 3 + 2] = l.col[2];
            rad[i] = l.radius;
        }
        u.uLightVec = vec;
        u.uLightColor = col;
        u.uRadius = rad;

        nlAttach(this, f);
    };

    // ---- Oscurecimiento del mapa (opcional) --------------------------------
    // Una capa a media resolución con mezcla MULTIPLY: se rellena con la luz
    // ambiente y se suman degradados radiales por cada luz.
    function rgbStr(r, g, b) {
        const q = v => Math.round(clamp(v, 0, 1) * 255);
        return "rgb(" + q(r) + "," + q(g) + "," + q(b) + ")";
    }

    function Sprite_NLShade() {
        this.initialize(...arguments);
    }
    Sprite_NLShade.prototype = Object.create(Sprite.prototype);
    Sprite_NLShade.prototype.constructor = Sprite_NLShade;

    Sprite_NLShade.prototype.initialize = function() {
        Sprite.prototype.initialize.call(this);
        const w = Math.ceil(Graphics.width / SHADE_SCALE);
        const h = Math.ceil(Graphics.height / SHADE_SCALE);
        this.bitmap = new Bitmap(w, h);
        this.bitmap.smooth = true;
        this.scale.x = this.scale.y = SHADE_SCALE;
        this.blendMode = PIXI.BLEND_MODES.MULTIPLY;
        this.visible = false;
    };

    Sprite_NLShade.prototype.update = function() {
        Sprite.prototype.update.call(this);
        refreshLights();
        this.visible = lightingActive && !broken && !!ambCur;
        if (!this.visible) return;
        const bmp = this.bitmap, ctx = bmp.context, S = SHADE_SCALE;
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = rgbStr(ambCur[0], ambCur[1], ambCur[2]);
        ctx.fillRect(0, 0, bmp.width, bmp.height);
        ctx.globalCompositeOperation = "lighter";
        for (const l of active) {
            const cx = l.sx / S, cy = l.sy / S, R = l.radius / S;
            const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
            // mismo falloff que el shader para una superficie plana
            for (let k = 0; k <= 6; k++) {
                const t = k / 6;
                const f = (1 - t) * l.height /
                    Math.sqrt(t * t * l.radius * l.radius + l.height * l.height);
                g.addColorStop(t, rgbStr(l.col[0] * f, l.col[1] * f, l.col[2] * f));
            }
            ctx.fillStyle = g;
            ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        }
        ctx.globalCompositeOperation = "source-over";
        bmp.baseTexture.update();
    };

    const _createLowerLayer = Spriteset_Map.prototype.createLowerLayer;
    Spriteset_Map.prototype.createLowerLayer = function() {
        _createLowerLayer.call(this);
        if (MAP_SHADING) {
            this._nlShade = new Sprite_NLShade();
            this._baseSprite.addChild(this._nlShade);
        }
    };
})();
