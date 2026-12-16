//=============================================================================
// DreamlinkRhythm.js
// Secciones (en este orden): SongChartManager, ComboPhase, DodgePhase, BattleFlowHook, BattleFeel
//=============================================================================

/*:
 * @target MZ
 * @plugindesc Sistema de ritmo: charts, fase de combo, fase de esquivar, enlace con el combate y sensación de golpe. v1.0.0
 * @author Kris
 * @base DreamlinkBase
 * @orderAfter DreamlinkBase
 * @base DreamlinkBattleStage
 * @orderAfter DreamlinkBattleStage
 *
 * @param bpm
 * @text [ComboPhase] BPM del patrón
 * @type number
 * @decimals 1
 * @default 166.8
 *
 * @param comboHitWindow
 * @text [ComboPhase] Ventana de acierto (seg)
 * @type number
 * @decimals 2
 * @default 0.28
 *
 * @param comboNoteSpeed
 * @text [ComboPhase] Velocidad de notas (px/seg)
 * @type number
 * @default 550
 *
 * @param finalNoteSpeed
 * @text [ComboPhase] Velocidad de la nota final (px/seg)
 * @desc Más lenta, solo para la nota final invisible.
 * @type number
 * @default 260
 *
 * @param dodgeHitWindow
 * @text [DodgePhase] Ventana de acierto (seg)
 * @type number
 * @decimals 2
 * @min 0.05
 * @default 0.25
 *
 * @param dodgeNoteSpeed
 * @text [DodgePhase] Velocidad de notas (px/seg)
 * @type number
 * @default 700
 *
 * @param reactionTime
 * @text [DodgePhase] Tiempo de reacción antes de la primera nota (seg)
 * @type number
 * @decimals 2
 * @default 1.0
 *
 * @param dodgeDuration
 * @text [DodgePhase] Duración de la fase de esquivar (seg)
 * @type number
 * @decimals 2
 * @default 10.0
 *
 * @param comboMinMultiplier
 * @text [BattleFlowHook] Multiplicador de daño con combo en 0 aciertos
 * @type number
 * @decimals 2
 * @default 0.5
 *
 * @param comboMaxMultiplier
 * @text [BattleFlowHook] Multiplicador de daño con combo perfecto
 * @type number
 * @decimals 2
 * @default 1.5
 *
 * @param dodgeMinMultiplier
 * @text [BattleFlowHook] Multiplicador de daño recibido si esquivas todo
 * @type number
 * @decimals 2
 * @default 0.3
 *
 * @param dodgeMaxMultiplier
 * @text [BattleFlowHook] Multiplicador de daño recibido si fallas todo
 * @type number
 * @decimals 2
 * @default 1.6
 *
 * @help DreamlinkRhythm.js
 * ============================================================================
 * Plugin agrupado. Contiene las secciones: SongChartManager, ComboPhase, DodgePhase, BattleFlowHook, BattleFeel.
 * Todos los parámetros llevan delante el nombre de su sección entre corchetes.
 * ============================================================================
 *
 * ----------------------------------------------------------------------------
 *  [SongChartManager]
 * ----------------------------------------------------------------------------
 * Formato de charts/NOMBRE.txt (chart de esquivar), idéntico al original,
 * con una 4ª columna OPCIONAL para combates de varios enemigos:
 *
 *   # comentarios con almohadilla, se ignoran
 *   1.573,z,izq
 *   2.255,z,izq
 *
 *   # con carril (para DodgePhase.js en modo 2 enemigos):
 *   1.573,z,izq,enem1
 *   1.900,der,der,enem2
 *
 * Si no pones la 4ª columna, la nota se asigna a "enem1" por defecto — los
 * charts de un solo enemigo que ya tienes no necesitan cambiarse.
 *
 * Formato de charts/NOMBRE_beats.txt (lista de beats), uno por línea:
 *
 *   0.046
 *   0.406
 *   0.766
 *
 * API para otros plugins:
 *   SongChartManager.load(nombre)         -> carga chart + beats (una sola vez)
 *   SongChartManager.isReady(nombre)      -> true cuando el chart ya se puede usar
 *   SongChartManager.beatsReady(nombre)   -> true cuando la lista de beats ya se puede usar
 *   SongChartManager.status(nombre)       -> "unloaded" | "loading" | "ready" | "error"
 *   SongChartManager.chart(nombre)        -> array de {time,key,side}
 *   SongChartManager.beats(nombre)        -> array de números (segundos)
 *   SongChartManager.nextBeats(nombre, desdeSegundos, cuantos) -> los próximos N beats reales a partir de un tiempo
 *
 * No hace falta llamar a nada a mano si usas la notetag <song: NOMBRE> del
 * enemigo (BattleFlowHook.js se encarga de cargar todo al empezar la batalla).
 *
 * ----------------------------------------------------------------------------
 *  [ComboPhase]
 * ----------------------------------------------------------------------------
 * Uso desde otro plugin (ver BattleFlowHook.js):
 *
 *   ComboPhase.start(function(hits, total) {
 *       // hits/total -> úsalo para escalar el daño del ataque
 *   });
 *
 * El ataque básico muestra el primer golpe de referencia, cuenta 3-2-1-¡YA!
 * y oculta el último golpe para que se ejecute por ritmo. Las habilidades
 * tienen una partitura previa estática, muestran solo su primer golpe y usan
 * acentos de audio para las respuestas siguientes. Para asignar un patrón a
 * una habilidad, usa <PaulRhythm: charged|flurry|feint|steady>.
 *
 * ----------------------------------------------------------------------------
 *  [DodgePhase]
 * ----------------------------------------------------------------------------
 * Este plugin añade una fase de esquivar por ritmo dentro de Scene_Battle,
 * inspirada en Undertale/Deltarune, adaptada del proyecto original en Godot.
 *
 * USO:
 *   Llama al siguiente comando de plugin desde un evento común o desde un
 *   hook de IA de enemigo (ver sección "Integración" más abajo):
 *
 *     DodgePhase.start(chartJson)
 *
 *   donde chartJson es un array de notas con este formato (idéntico al
 *   chart.txt del proyecto original):
 *
 *     [
 *       { "time": 1.0, "key": "izq", "side": "izq" },
 *       { "time": 1.8, "key": "der", "side": "der" },
 *       { "time": 2.4, "key": "z",   "side": "izq" }
 *     ]
 *
 *   "time" está en segundos desde que arranca el BGM de la fase.
 *   "key" es la tecla esperada: "izq", "der" o "z".
 *   "side" es por qué lado de la pantalla entra la nota visualmente.
 *
 * INTEGRACIÓN CON EL FLUJO DE COMBATE:
 *   Al terminar la fase se dispara el evento interruptor (switch) configurado
 *   en DodgePhase.RESULT_SWITCH_ID (ver constantes abajo) y se guardan los
 *   resultados en $gameSystem._dodgePhaseResult = { hits, total, received }.
 *   Desde ahí puedes leer ese resultado en un evento común para aplicar daño,
 *   tal como en el proyecto original DodgePhase.gd emite la señal
 *   "dodge_phase_finished(hits, total, received)".
 *
 * NOTA SOBRE PRECISIÓN DE AUDIO:
 *   A diferencia de Godot (que usa AudioServer.get_output_latency() para
 *   compensar la latencia real del audio), el navegador/NW.js no expone un
 *   valor equivalente de forma fiable. Este plugin mide el tiempo transcurrido
 *   con performance.now() desde que arranca el BGM. Si notas las notas
 *   "adelantadas" o "atrasadas" en tu build final, ajusta hitWindow un poco
 *   más generoso (0.25–0.30) para compensar, tal como se discutió.
 *
 * MODO MULTI-CARRIL (combates contra varios enemigos):
 *   Si el chart que le pasas a DodgePhase.start() trae notas con distintos
 *   valores de "lane" (ver SongChartManager.js, columna 4 del .txt), la fase
 *   monta automáticamente un carril por cada valor distinto — no hace falta
 *   avisar a este plugin de cuántos enemigos hay. Con un solo enemigo (todas
 *   las notas en "enem1", o sin esa columna) el comportamiento es EXACTAMENTE
 *   el de siempre, carril único centrado.
 *
 *   Con 2+ carriles se apilan en vertical (uno arriba, otro abajo...), cada
 *   uno con su propia guía y su propio círculo, y cada uno decide su centro
 *   de forma TOTALMENTE independiente — un carril puede irse a la izquierda
 *   mientras el otro está en el centro o a la derecha, cada uno con su
 *   lógica de ráfaga izq/der/centro de siempre. Cuando un centro cambia de
 *   sitio hace un "punch" de escala más una chispa amarilla de salida y
 *   otra de llegada. Solo se mantiene compartido el aviso de frenazo de
 *   notas cuando 2 carriles piden lados contrarios a la vez (ver
 *   _updateDodgeOppositionFx), como señal de que el cruce es más brusco.
 *
 *   Solo el carril ACTIVO puede acertar notas (se ve resaltado — el resto
 *   sale atenuado y más pequeño). Se cambia con ↑/↓ (arriba/abajo no se usan
 *   para ninguna nota, así que quedan libres para esto). El propio círculo
 *   (el mismo de siempre, sin sprites nuevos) crece o encoge suavemente
 *   hacia su nuevo tamaño/opacidad al cambiar, en vez de saltar de golpe.
 *   Qué carril acierta notas cambia igual de rápido que antes (al momento);
 *   solo el aspecto se anima. El cambio tiene coste real: una nota del
 *   carril que abandonas sigue su reloj igual y falla si nadie la atiende a
 *   tiempo, así que hay que anticipar el cambio, no usarlo de rescate de
 *   última hora.
 *
 *   El callback onMiss (2º argumento de DodgePhase.start) recibe ahora el
 *   carril ("enem1"/"enem2"/...) de la nota fallada como argumento, para que
 *   quien lo escuche pueda repartir el daño por enemigo si quiere — sigue
 *   siendo opcional, un onMiss de un solo enemigo que lo ignore (como el que
 *   ya tienes en BattleFlowHook.js) sigue funcionando tal cual.
 *
 * Free to use and modify.
 *
 * ----------------------------------------------------------------------------
 *  [BattleFlowHook]
 * ----------------------------------------------------------------------------
 * No tiene parámetros de uso directo: una vez activo (después de
 * BattleFrontStage, ComboPhase y DodgePhase en el gestor de plugins) engancha
 * el ataque físico normal, tanto del actor como de los enemigos.
 *
 * FLUJO DEL JUGADOR: Atacar -> elegir objetivo -> (la ventana se cierra) ->
 * AQUÍ se juega ComboPhase -> se resuelve el golpe con el daño escalado según
 * el resultado. No hay un ataque "por defecto" sin minijuego: el ataque
 * físico normal del actor SIEMPRE pasa por ComboPhase; no hay forma de
 * saltárselo (ni con Guardar/Objeto, que no lo tocan, ni con el propio
 * Atacar).
 *
 * Si quieres que un enemigo en concreto tenga un patrón de esquivar
 * específico en vez del generado por defecto, añade esta notetag en su caja
 * de notas:
 *
 *   <dodgeChart>
 *   [{"time":1.0,"key":"izq","side":"izq"},{"time":1.8,"key":"der","side":"der"}]
 *   </dodgeChart>
 *
 * Si no la pones, se genera un patrón por defecto aleatorio de 4-6 notas.
 *
 * COMBATES CON VARIOS ENEMIGOS (ataque combinado):
 *   Mientras haya 2 o más enemigos vivos, los DOS PRIMEROS (por orden en el
 *   troop) atacan a la vez en un único DodgePhase de 2 carriles, en vez de
 *   turnos separados. Un tercer enemigo o más, si lo hay, sigue con su
 *   esquiva individual de siempre hasta que le toque ser uno de los dos
 *   primeros (según van muriendo los demás). En cuanto solo queda 1 enemigo
 *   vivo, vuelve a ser la esquiva normal de un solo carril.
 *
 *   El chart de 2 carriles se carga solo, con el mismo nombre de la canción
 *   activa (<song: NOMBRE> de cualquier enemigo del troop) más "Multi" —
 *   por ejemplo, si la canción es RedCliffBattle.ogg (con su
 *   charts/RedCliffBattle.txt normal para el caso de 1 enemigo), el chart de
 *   2 carriles va en charts/RedCliffBattleMulti.txt, con la 4ª columna
 *   (enem1/enem2) de SongChartManager.js. No hace falta ningún notetag
 *   nuevo — se deduce solo del nombre de la canción.
 *
 *   El daño de cada carril sale del ataque de SU enemigo (cada uno con su
 *   propio makeDamageValue), repartido entre sus propias notas — fallar
 *   notas del enem1 duele según pegue el enem1, fallar las del enem2 según
 *   pegue el enem2, con independencia del otro carril.
 *
 * ----------------------------------------------------------------------------
 *  [BattleFeel]
 * ----------------------------------------------------------------------------
 * NOTA DE ORDEN: puede ir en cualquier posición respecto a los demás
 * plugins de batalla — ya no depende de ser el último (eso solo hacía falta
 * para el hit-stop, que se quitó). Se deja al final del listado por
 * costumbre, sin problema.
 *
 * API para otros plugins:
 *   BattleFeel.shakeForGrade(grade)                   // "GENIAL"|"PERFECTO" | "REGULAR" | "FALLO"
 *   BattleFeel.flashScreen(colorRGB, peakAlpha, frames) // destello de color a pantalla completa
 *   BattleFeel.spawnHitBurst(container, x, y, colorHex, radius) // chispa de impacto pixel-art
 */

//=============================================================================
// Sección: SongChartManager
//=============================================================================

var SongChartManager = SongChartManager || {};

(() => {
    "use strict";

    const _cache = {}; // nombre -> { status, chart, beatsStatus, beats }

    function parseChartText(text) {
        const notes = [];
        const lines = text.split(/\r?\n/);
        for (const raw of lines) {
            const line = raw.trim();
            if (!line || line.startsWith("#")) continue;
            const parts = line.split(",");
            if (parts.length < 3) continue;
            const time = parseFloat(parts[0]);
            if (isNaN(time)) continue;
            // 4ª columna opcional: a qué enemigo/carril pertenece la nota
            // ("enem1", "enem2"...). Si no se pone, "enem1" — así los charts
            // viejos de un solo enemigo siguen funcionando tal cual, sin
            // tocarlos.
            const lane = parts.length >= 4 && parts[3].trim() ? parts[3].trim() : "enem1";
            notes.push({
                time: time,
                key: parts[1].trim(),
                side: parts[2].trim(),
                lane: lane
            });
        }
        notes.sort((a, b) => a.time - b.time);
        return notes;
    }

    function parseBeatsText(text) {
        const beats = [];
        for (const raw of text.split(/\r?\n/)) {
            const line = raw.trim();
            if (!line || line.startsWith("#")) continue;
            const v = parseFloat(line);
            if (!isNaN(v)) beats.push(v);
        }
        beats.sort((a, b) => a - b);
        return beats;
    }

    function fetchText(url, onOk, onFail) {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", url);
        xhr.overrideMimeType("text/plain; charset=utf-8");
        xhr.onload = () => {
            // status 0 pasa al cargar desde file:// en NW.js/Electron; se
            // trata igual que un 200 (típico de XHR a archivos locales).
            if (xhr.status === 0 || (xhr.status >= 200 && xhr.status < 300)) {
                onOk(xhr.responseText);
            } else {
                onFail(`status ${xhr.status}`);
            }
        };
        xhr.onerror = () => onFail("error de red");
        xhr.send();
    }

    SongChartManager.load = function (name) {
        if (_cache[name]) return; // ya se está cargando o ya está listo
        _cache[name] = { status: "loading", chart: [], beatsStatus: "loading", beats: [] };

        fetchText(
            `charts/${name}.txt`,
            text => {
                _cache[name].chart = parseChartText(text);
                _cache[name].status = "ready";
            },
            reason => {
                console.warn(`SongChartManager: no se pudo cargar charts/${name}.txt (${reason})`);
                _cache[name].status = "error";
            }
        );

        fetchText(
            `charts/${name}_beats.txt`,
            text => {
                _cache[name].beats = parseBeatsText(text);
                _cache[name].beatsStatus = "ready";
            },
            reason => {
                // No es fatal: ComboPhase.js cae a un BPM fijo si no hay beats.
                console.warn(`SongChartManager: no se pudo cargar charts/${name}_beats.txt (${reason}), se usará BPM fijo de emergencia.`);
                _cache[name].beatsStatus = "error";
            }
        );
    };

    SongChartManager.isReady = function (name) {
        return !!(_cache[name] && _cache[name].status === "ready");
    };

    SongChartManager.beatsReady = function (name) {
        return !!(_cache[name] && _cache[name].beatsStatus === "ready" && _cache[name].beats.length > 0);
    };

    SongChartManager.status = function (name) {
        return _cache[name] ? _cache[name].status : "unloaded";
    };

    SongChartManager.chart = function (name) {
        return _cache[name] ? _cache[name].chart : [];
    };

    SongChartManager.beats = function (name) {
        return _cache[name] ? _cache[name].beats : [];
    };

    // Los próximos "count" beats a partir de (e incluyendo) songTime,
    // saltándonos "beatsAhead" beats de más — calcado de
    // BeatTimes.get_beats(song_time, count, beats_ahead) del original. Si la
    // lista no llega tan lejos, rellena con beats sintéticos a 60/166.8 BPM
    // para no romper al que lo llama.
    SongChartManager.nextBeats = function (name, songTime, count, beatsAhead) {
        beatsAhead = beatsAhead || 0;
        const beats = SongChartManager.beats(name);
        let idx = beats.findIndex(b => b >= songTime);
        if (idx === -1) idx = beats.length;
        idx += beatsAhead;

        const result = [];
        for (let i = idx; i < beats.length && result.length < count; i++) {
            result.push(beats[i]);
        }
        const fallbackStep = 60.0 / 166.8;
        let last = result.length > 0 ? result[result.length - 1] : songTime;
        while (result.length < count) {
            last += fallbackStep;
            result.push(last);
        }
        return result;
    };
})();

//=============================================================================
// Sección: ComboPhase
//=============================================================================

var ComboPhase = ComboPhase || {};

(() => {
    "use strict";

    const pluginName = "DreamlinkRhythm";
    const params = PluginManager.parameters(pluginName);
    const BPM = Number(params.bpm || 166.8); // solo de emergencia, si no hay beats reales cargados
    const HIT_WINDOW = Number(params.comboHitWindow || 0.28);
    const NOTE_SPEED = Number(params.comboNoteSpeed || 440);
    const FINAL_NOTE_SPEED = Number(params.finalNoteSpeed || 260); // más lenta solo para la nota final invisible
    // RPG Maker asigna Alt al mismo símbolo que Ctrl por defecto. Separarlos
    // permite usar Alt como tecla de vista previa sin cambiar los controles Z.
    Input.keyMapper[18] = "alt";
    const _Input_shouldPreventDefault = Input._shouldPreventDefault;
    Input._shouldPreventDefault = function (keyCode) {
        return keyCode === 18 || _Input_shouldPreventDefault.call(this, keyCode);
    };

    const ATTACK_PATTERNS = [
        { id: "classic", name: "Atacar", en: "Attack", color: "#ffe633", tint: [255, 225, 90, 70], offsets: [0, 4], zoom: 1.0 },
        { id: "charged", name: "Golpe cargado", en: "Heavy hitter", desc: "Gran daño · aturde con 2 perfectos", descEn: "High damage · stuns on 2 perfects", color: "#ffb347", tint: [255, 130, 30, 90], offsets: [4, 7], min: 0.35, max: 1.7, zoom: 1.0 },
        { id: "flurry", name: "Ráfaga", en: "Flurry", desc: "5 golpes rápidos · menor daño · ceguera si se clavan", descEn: "5 quick hits · lower damage · blind on perfect", color: "#75e6ff", tint: [50, 210, 255, 90], offsets: [4, 4.5, 5, 5.5, 6], min: 0.55, max: 1.3, zoom: 0.82 },
        { id: "feint", name: "Finta y gancho", en: "Feint & hook", desc: "Pausa + remate · aturde si se clavan los 3", descEn: "Pause, then hook · stuns on 3 perfects", color: "#d59aff", tint: [190, 80, 255, 90], offsets: [4, 6, 7], min: 0.5, max: 1.55, zoom: 0.9 },
        { id: "steady", name: "Ritmo constante", en: "Steady rhythm", desc: "4 golpes · daño estable · sin estado extra", descEn: "4 hits · steady damage · no status bonus", color: "#9dff9a", tint: [100, 255, 100, 90], offsets: [4, 5, 6, 7], min: 0.65, max: 1.45, zoom: 0.78 }
    ];

    function patternRestOffsets(offsets) {
        const gaps = offsets.slice(1).map((offset, index) => offset - offsets[index]);
        const hasFractionalBeat = offsets.some(offset => Math.abs(offset - Math.round(offset)) > 0.02);
        const restStep = hasFractionalBeat && gaps.length ? Math.min(...gaps) : 1;
        const rests = [];
        for (let beat = offsets[0] + restStep; beat < offsets[offsets.length - 1] - 0.02; beat += restStep) {
            if (!offsets.some(offset => Math.abs(offset - beat) < 0.02)) rests.push(beat);
        }
        return rests;
    }

    // --- Guía de carril / posición del círculo central: solo 3 posiciones
    // fijas, calcado del build nuevo de Godot (igual que DodgePhase.js).
    const LANE_OFFSET    = 130.0;
    const LANE_LOOKAHEAD = 0.5; // corto a propósito: con 2.0s (el valor de la esquiva) casi siempre veía las 2 notas del combo a la vez (separadas ~1.4s) y se quedaba en el centro por "empate" — con esto cada nota decide el carril por su cuenta
    const LANE_BURST_MIN = 1; // el combo solo tiene 2 notas; con el umbral de 2 (igual que la esquiva) casi nunca se cumplía y el centro no se movía nunca
    const LANE_MOVE_TIME = 8; // frames (~0.14s a 60fps)
    const LANE_LEFT = -1, LANE_CENTER = 0, LANE_RIGHT = 1;

    function makeBeltMark(direction) {
        const sprite = new Sprite(new Bitmap(24, 20));
        const ctx = sprite.bitmap.context;
        const rows = [
            { x: 12, y: 1 }, { x: 8, y: 5 }, { x: 4, y: 9 },
            { x: 8, y: 13 }, { x: 12, y: 17 }
        ];
        for (const row of rows) {
            // Las marcas del lado izquierdo miran a la derecha y viceversa:
            // todas apuntan hacia el centro del carril.
            const x = direction < 0 ? 20 - row.x : row.x;
            ctx.fillStyle = "rgba(7, 16, 28, 0.72)";
            ctx.fillRect(x + 1, row.y + 1, 4, 3);
        }
        for (const row of rows) {
            const x = direction < 0 ? 20 - row.x : row.x;
            ctx.fillStyle = "rgba(112, 224, 255, 0.48)";
            ctx.fillRect(x, row.y, 4, 3);
            ctx.fillStyle = "rgba(202, 245, 255, 0.24)";
            ctx.fillRect(x, row.y, 3, 1);
        }
        sprite.bitmap.smooth = false;
        sprite.bitmap._baseTexture.update();
        return sprite;
    }

    function makeBelt(width, y) {
        const belt = new Sprite();
        belt.x = Graphics.width / 2;
        belt.y = y;
        belt._marks = [];
        const spacingBase = 62;
        const count = Math.max(3, Math.ceil((Graphics.width / 2 + LANE_OFFSET - 28) / spacingBase) + 1);
        for (const direction of [-1, 1]) {
            for (let i = 0; i < count; i++) {
                const mark = makeBeltMark(direction);
                mark._direction = direction;
                mark._index = i;
                mark._count = count;
                belt.addChild(mark);
                belt._marks.push(mark);
            }
        }
        belt._updateFlow = function (time, targetX) {
            targetX = Number.isFinite(targetX) ? targetX : Graphics.width / 2;
            this.x = targetX;
            const offset = (time * 118) % spacingBase;
            const loopLength = count * spacingBase;
            for (const mark of this._marks) {
                const sideLength = mark._direction < 0 ? targetX - 28 : Graphics.width - targetX - 28;
                const distance = (mark._index * spacingBase + offset) % loopLength;
                const centerX = mark._direction < 0 ? 28 + distance : Graphics.width - 28 - distance;
                mark.x = centerX - targetX - 12;
                mark.y = -10;
                mark.visible = sideLength > 0 && distance < sideLength;
                mark.opacity = 105 + Math.round(35 * (1 - distance / Math.max(1, Graphics.width)));
            }
        };
        belt._updateFlow(0);
        return belt;
    }

    //-------------------------------------------------------------------------
    // Sprite_ComboNote — nota visual (círculo de color según tecla)
    //-------------------------------------------------------------------------
    function Sprite_ComboNote(entry) {
        this.initialize(entry);
    }
    Sprite_ComboNote.prototype = Object.create(Sprite.prototype);
    Sprite_ComboNote.prototype.constructor = Sprite_ComboNote;
    Sprite_ComboNote.prototype.initialize = function (entry) {
        Sprite.prototype.initialize.call(this);
        this.key = entry.key;
        this.side = entry.side;
        this.targetTime = entry.time;
        this.isFinal = !!entry.final;
        this.hitWindow = entry.hitWindow || HIT_WINDOW;
        this.anchor.x = 0.5;
        this.anchor.y = 0.5;
        this.bitmap = ImageManager.loadPicture("NotaZ");
        this.bitmap.addLoadListener(bmp => { bmp.smooth = false; });
        if (entry.tint) this.setBlendColor(entry.tint);
        this.scale.set(5.85, 5.85);
        // Todas las notas se muestran, incluida la final: también comunica
        // claramente el último momento en que hay que pulsar.
        this.opacity = entry.visual ? 220 : 0;
    };

    //-------------------------------------------------------------------------
    // Enganche a Scene_Battle: capa propia + fases
    //-------------------------------------------------------------------------
    const _Scene_Battle_createDisplayObjects = Scene_Battle.prototype.createDisplayObjects;
    Scene_Battle.prototype.createDisplayObjects = function () {
        _Scene_Battle_createDisplayObjects.call(this);
        this._createComboLayer();
    };

    Scene_Battle.prototype._createComboLayer = function () {
        this._comboContainer = new Sprite();
        this._comboContainer.visible = false;
        this.addChild(this._comboContainer);

        this._comboPreviewGray = new Sprite(new Bitmap(Graphics.width, Graphics.height));
        this._comboPreviewGray.bitmap.fillAll("#808080");
        this._comboPreviewGray.opacity = 0;
        this._comboPreviewGray.visible = true;
        this._comboPreviewGrayTarget = 0;
        this._comboPreviewMusicLevel = 1;
        this._comboPreviewMusicTarget = 1;
        this._comboPreviewSavedBgm = null;
        if (this._spriteset) this._spriteset.addChild(this._comboPreviewGray);

        this._comboStreakHud = new Sprite(new Bitmap(Math.round(320), Math.round(46)));
        this._comboStreakHud.anchor.set(0.5, 0.5);
        this._comboStreakHud.x = Math.round(176);
        this._comboStreakHud.y = Math.round(140);
        this._comboStreakHud.visible = false;
        this.addChild(this._comboStreakHud);

        // Partitura compacta y estática: enseña la forma del ritmo que viene,
        // pero no un marcador que persiga el tiempo durante la ejecución.
        this._comboNotation = new Sprite(new Bitmap(Math.round(520), Math.round(78)));
        this._comboNotation.anchor.set(0.5, 0.5);
        this._comboNotation.x = Graphics.width / 2;
        this._comboNotation.y = Math.round(82);
        this._comboNotation.visible = false;
        this.addChild(this._comboNotation);

        // Vista previa de habilidades: se abre con Alt mientras se elige una
        // habilidad rítmica. La secuencia usa los beats reales, pero no aplica
        // daño ni consume recursos; la tecla Z solo se ilumina en cada pulso.
        this._comboSkillPreview = new Sprite(new Bitmap(Math.round(600), Math.round(150)));
        this._comboSkillPreview.anchor.set(0.5, 0.5);
        this._comboSkillPreview.x = Graphics.width / 2;
        this._comboSkillPreview.y = Graphics.height * 0.56;
        this._comboSkillPreview.visible = false;
        this._comboSkillPreview._lit = false;
        this._comboSkillPreviewCueIndex = -1;
        this.addChild(this._comboSkillPreview);
        this._comboSkillPreviewHint = new Sprite(new Bitmap(Math.round(520), Math.round(48)));
        this._comboSkillPreviewHint.anchor.set(0.5, 0.5);
        this._comboSkillPreviewHint.x = Graphics.width / 2;
        this._comboSkillPreviewHint.y = Graphics.height * 0.56;
        this._comboSkillPreviewHint.visible = false;
        this._comboSkillPreviewHint._lastText = "";
        this.addChild(this._comboSkillPreviewHint);
        this._comboNotes = [];
        this._comboLaneCenterX = Graphics.width / 2;
        this._comboLaneState = LANE_CENTER;
        this._comboLaneMoveTimer = null;
        this._comboLaneMoveFrom = this._comboLaneCenterX;
        this._comboLaneMoveTo = this._comboLaneCenterX;

        // Guía del carril: degradado oscuro hacia el centro y transparente en
        // los bordes — calcado de _setup_lane_guide() del original.
        const laneW = Graphics.width + LANE_OFFSET * 2 + 100;
        const laneH = Math.round(130);
        this._comboLane = new Sprite(new Bitmap(laneW, laneH));
        const grad = this._comboLane.bitmap.context.createLinearGradient(0, 0, laneW, 0);
        grad.addColorStop(0.0, "rgba(0,0,0,0)");
        grad.addColorStop(0.5, "rgba(0,0,0,0.55)");
        grad.addColorStop(1.0, "rgba(0,0,0,0)");
        this._comboLane.bitmap.context.fillStyle = grad;
        this._comboLane.bitmap.context.fillRect(0, 0, laneW, laneH);
        this._comboLane.bitmap._baseTexture.update();
        this._comboLane.anchor.x = 0.5;
        this._comboLane.anchor.y = 0.5;
        this._comboLane.x = this._comboLaneCenterX;
        this._comboLane.y = Graphics.height / 2;
        this._comboContainer.addChild(this._comboLane);

        this._comboBelt = makeBelt(laneW, Graphics.height / 2);
        this._comboContainer.addChildAt(this._comboBelt, 1);

        this._comboCenter = new Sprite();
        this._comboCenter.bitmap = ImageManager.loadPicture("NotaVacia");
        this._comboCenter.bitmap.addLoadListener(bmp => { bmp.smooth = false; });
        this._comboCenter.scale.set(4.6, 4.6);
        this._comboCenter.anchor.x = 0.5;
        this._comboCenter.anchor.y = 0.5;
        this._comboCenter.x = this._comboLaneCenterX;
        this._comboCenter.y = Graphics.height / 2;
        this._comboCenter.opacity = 130; // ancla tenue, sin regalar el timing
        this._comboCenter.setBlendColor([255, 225, 90, 70]); // ligero tinte amarillo, a juego con DodgePhase.js
        this._comboContainer.addChild(this._comboCenter);
        this._comboCenterHitTimer = 0;
        this._comboCenterBaseTint = [255, 225, 90, 70];

        // Aro de impacto explícito: el jugador sigue la nota hasta este punto.
        this._comboTargetRing = new Sprite(new Bitmap(Math.round(132), Math.round(132)));
        this._comboTargetRing.anchor.set(0.5, 0.5);
        this._comboTargetRing.x = this._comboLaneCenterX;
        this._comboTargetRing.y = Graphics.height / 2;
        const ringCtx = this._comboTargetRing.bitmap.context;
        ringCtx.strokeStyle = "rgba(255,255,255,0.94)";
        ringCtx.lineWidth = 5;
        ringCtx.beginPath();
        ringCtx.arc(66, 66, 56, 0, Math.PI * 2);
        ringCtx.stroke();
        ringCtx.strokeStyle = "rgba(255,230,90,0.72)";
        ringCtx.lineWidth = 2;
        ringCtx.beginPath();
        ringCtx.arc(66, 66, 47, 0, Math.PI * 2);
        ringCtx.stroke();
        this._comboTargetRing.bitmap._baseTexture.update();
        this._comboTargetRing.opacity = 75;
        this._comboContainer.addChild(this._comboTargetRing);

        this._comboFeedback = new Sprite(new Bitmap(Math.round(460), Math.round(72)));
        this._comboFeedback.anchor.x = 0.5;
        this._comboFeedback.anchor.y = 0.5;
        this._comboFeedback.x = Graphics.width * 0.62;
        this._comboFeedback.y = Graphics.height * 0.32;
        this._comboContainer.addChild(this._comboFeedback);

        this._comboCountdown = new Sprite(new Bitmap(Graphics.width, Math.round(140)));
        this._comboCountdown.anchor.x = 0.5;
        this._comboCountdown.anchor.y = 0.5;
        this._comboCountdown.x = Graphics.width / 2;
        this._comboCountdown.y = Graphics.height / 2;
        this._comboContainer.addChild(this._comboCountdown);
    };

    ComboPhase.start = function (onFinish, targetEnemy, patternId) {
        const scene = SceneManager._scene;
        if (!scene || !(scene instanceof Scene_Battle)) return;
        scene._startComboPhase(onFinish, targetEnemy, patternId);
    };

    Scene_Battle.prototype._comboSkillPattern = function (skill) {
        const id = skill && skill.meta && skill.meta.PaulRhythm;
        return id ? ATTACK_PATTERNS.find(pattern => pattern.id === String(id).trim().toLowerCase()) : null;
    };

    Scene_Battle.prototype._startComboSkillPreview = function (skill, pattern) {
        if (!this._comboSkillPreview || !skill || !pattern) return;
        const now = this._comboSongTime();
        const songName = typeof BattleFlowHook !== "undefined" ? BattleFlowHook._activeSongName : null;
        let beats;
        if (songName && typeof SongChartManager !== "undefined" && SongChartManager.beatsReady(songName)) {
            // El mismo margen de cuenta atrás que usa el ataque real.
            beats = SongChartManager.nextBeats(songName, now, 9, 0);
        } else {
            const beat = 60.0 / BPM;
            const firstBeat = Math.ceil(now / beat) * beat;
            beats = Array.from({ length: 9 }, (_, index) => firstBeat + beat * index);
        }
        const beatAt = offset => {
            const index = Math.floor(offset);
            const fraction = offset - index;
            return beats[index] + ((beats[index + 1] - beats[index]) * fraction);
        };

        this._comboSkillPreviewSkillId = skill.id;
        this._comboSkillPreviewPattern = pattern;
        this._comboSkillPreviewEvents = pattern.offsets.map(beatAt);
        this._comboSkillPreviewBeatQueue = beats.slice(0, Math.min(beats.length, Math.ceil(pattern.offsets[pattern.offsets.length - 1]) + 1));
        this._comboSkillPreviewBeatIndex = 0;
        this._comboSkillPreviewEnd = this._comboSkillPreviewEvents[this._comboSkillPreviewEvents.length - 1] + 0.55;
        this._comboSkillPreviewCueIndex = -1;
        this._comboSkillPreview._lit = false;
        this._comboSkillPreview.visible = true;
        this._comboPreviewGrayTarget = 118;
        this._comboPreviewMusicTarget = 0.28;
        if (!this._comboPreviewSavedBgm && AudioManager._currentBgm && AudioManager._bgmBuffer) {
            this._comboPreviewSavedBgm = {
                name: AudioManager._currentBgm.name,
                volume: AudioManager._currentBgm.volume,
                pitch: AudioManager._currentBgm.pitch,
                pan: AudioManager._currentBgm.pan
            };
        }
        this._drawComboSkillPreview();
    };

    Scene_Battle.prototype._closeComboSkillPreview = function () {
        this._comboSkillPreviewActive = false;
        this._comboSkillPreviewSkillId = null;
        this._comboPreviewGrayTarget = 0;
        this._comboPreviewMusicTarget = 1;
        if (this._comboSkillPreview) this._comboSkillPreview.visible = false;
    };

    Scene_Battle.prototype._updateComboPreviewAtmosphere = function () {
        const gray = this._comboPreviewGray;
        if (gray) {
            const difference = this._comboPreviewGrayTarget - gray.opacity;
            if (Math.abs(difference) <= 1) gray.opacity = this._comboPreviewGrayTarget;
            else gray.opacity += difference * 0.16;
        }

        const saved = this._comboPreviewSavedBgm;
        if (!saved) return;
        const difference = this._comboPreviewMusicTarget - this._comboPreviewMusicLevel;
        if (Math.abs(difference) <= 0.005) this._comboPreviewMusicLevel = this._comboPreviewMusicTarget;
        else this._comboPreviewMusicLevel += difference * 0.16;

        const current = AudioManager._currentBgm;
        if (current && AudioManager._bgmBuffer && current.name === saved.name) {
            AudioManager.updateBgmParameters({
                name: saved.name,
                volume: saved.volume * this._comboPreviewMusicLevel,
                pitch: saved.pitch,
                pan: saved.pan
            });
            if (this._comboPreviewMusicTarget === 1 && this._comboPreviewMusicLevel === 1) {
                AudioManager.updateBgmParameters(saved);
                this._comboPreviewSavedBgm = null;
            }
        } else if (!current || current.name !== saved.name) {
            // No restaures el volumen anterior sobre otra canción que haya
            // empezado durante la vista previa.
            this._comboPreviewSavedBgm = null;
            this._comboPreviewMusicLevel = 1;
        }
    };

    Scene_Battle.prototype._restoreComboPreviewAtmosphere = function () {
        const saved = this._comboPreviewSavedBgm;
        if (saved && AudioManager._currentBgm && AudioManager._bgmBuffer && AudioManager._currentBgm.name === saved.name) {
            AudioManager.updateBgmParameters(saved);
        }
        this._comboPreviewSavedBgm = null;
        this._comboPreviewMusicLevel = 1;
        this._comboPreviewMusicTarget = 1;
        this._comboPreviewGrayTarget = 0;
    };

    Scene_Battle.prototype._drawComboSkillPreview = function () {
        const sprite = this._comboSkillPreview;
        const pattern = this._comboSkillPreviewPattern;
        if (!sprite || !pattern) return;
        const bmp = sprite.bitmap;
        const ctx = bmp.context;
        const lit = !!sprite._lit;
        bmp.clear();

        ctx.fillStyle = "rgba(5, 8, 16, 0.94)";
        ctx.fillRect(0, 0, bmp.width, bmp.height);
        ctx.strokeStyle = pattern.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(1.5, 1.5, bmp.width - 3, bmp.height - 3);

        const english = typeof PaulLanguage !== "undefined" && PaulLanguage.current() === "en";
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = "#ffffff";
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 3;
        bmp.fontSize = 17;
        bmp.drawText(english ? "ATTACK PREVIEW" : "VISTA PREVIA DEL ATAQUE", 16, 8, 410, 25, "left");
        bmp.fontSize = 21;
        bmp.textColor = pattern.color;
        const skillName = this._comboSkillPreviewSkillName || (english ? pattern.en : pattern.name);
        bmp.drawText(skillName, 16, 34, 410, 28, "left");

        // Línea de tiempo con golpes, silencios y el pulso que está sonando.
        const offsets = pattern.offsets;
        const minBeat = offsets[0];
        const maxBeat = offsets[offsets.length - 1];
        const span = Math.max(1, maxBeat - minBeat);
        const left = 28;
        const right = 442;
        const y = 108;
        const xAt = beat => left + ((beat - minBeat) / span) * (right - left);
        ctx.strokeStyle = "rgba(255,255,255,0.32)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();

        const minGap = offsets.slice(1).reduce((best, value, index) => Math.min(best, value - offsets[index]), 1);
        const restStep = minGap < 0.95 ? minGap : 1;
        ctx.strokeStyle = "rgba(255,255,255,0.78)";
        ctx.lineWidth = 3;
        for (let beat = minBeat + restStep; beat < maxBeat - 0.02; beat += restStep) {
            if (!offsets.some(offset => Math.abs(offset - beat) < 0.02)) {
                const x = xAt(beat);
                ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.stroke();
            }
        }

        const cueIndex = this._comboSkillPreviewCueIndex;
        offsets.forEach((offset, index) => {
            const x = xAt(offset);
            const isCurrent = index === cueIndex;
            ctx.fillStyle = isCurrent ? "#ffffff" : pattern.color;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = isCurrent ? 4 : 2;
            ctx.beginPath(); ctx.arc(x, y, isCurrent ? 9 : 7, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(x + 6, y - 2); ctx.lineTo(x + 6, y - 26); ctx.stroke();
        });

        // Botón de referencia Z: gris entre golpes, iluminado durante la
        // ventana para pulsar, igual que las señales de los ataques tándem.
        const bx = 490, by = 48, bw = 78, bh = 78;
        if (lit) {
            ctx.save();
            ctx.shadowColor = "#34ffad";
            ctx.shadowBlur = 22;
            ctx.fillStyle = "#087d5b";
            ctx.fillRect(bx, by, bw, bh);
            ctx.restore();
        } else {
            ctx.fillStyle = "#30333b";
            ctx.fillRect(bx, by, bw, bh);
        }
        ctx.strokeStyle = lit ? "#8dffd2" : "#737782";
        ctx.lineWidth = lit ? 4 : 2;
        ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
        bmp.fontSize = 40;
        bmp.textColor = lit ? "#ffffff" : "#888b94";
        bmp.drawText("Z", bx, by + 4, bw, bh - 8, "center");
        bmp._baseTexture.update();
    };

    Scene_Battle.prototype._updateComboSkillPreview = function () {
        const win = this._skillWindow;
        const preview = this._comboSkillPreview;
        const hint = this._comboSkillPreviewHint;
        if (!preview || !win || !win.visible || !win.active) {
            if (this._comboSkillPreviewActive) this._closeComboSkillPreview();
            if (hint) hint.visible = false;
            return;
        }

        const skill = win.item();
        const pattern = this._comboSkillPattern(skill);
        if (hint) {
            const english = typeof PaulLanguage !== "undefined" && PaulLanguage.current() === "en";
            const text = pattern ? (english ? "Press ALT for preview." : "Presiona ALT para previsualizar") : "";
            hint.visible = !!text && !this._comboSkillPreviewActive;
            if (text && hint._lastText !== text) {
                hint._lastText = text;
                const bmp = hint.bitmap;
                const ctx = bmp.context;
                bmp.clear();
                ctx.fillStyle = "rgba(5, 8, 16, 0.9)";
                ctx.fillRect(0, 0, bmp.width, bmp.height);
                ctx.strokeStyle = pattern.color;
                ctx.lineWidth = 2;
                ctx.strokeRect(1, 1, bmp.width - 2, bmp.height - 2);
                bmp.fontFace = CustomFont.FAMILY;
                bmp.fontSize = 21;
                bmp.textColor = "#ffffff";
                bmp.outlineColor = "#000000";
                bmp.outlineWidth = 3;
                bmp.drawText(text, 8, 2, bmp.width - 16, bmp.height - 4, "center");
                bmp._baseTexture.update();
            }
        }
        if (this._comboSkillPreviewActive && (!skill || skill.id !== this._comboSkillPreviewSkillId)) {
            this._closeComboSkillPreview();
        }

        if (Input.isTriggered("alt")) {
            if (this._comboSkillPreviewActive) {
                this._closeComboSkillPreview();
            } else {
                if (pattern) {
                    this._comboSkillPreviewActive = true;
                    this._comboSkillPreviewSkillName = skill.name;
                    this._startComboSkillPreview(skill, pattern);
                }
            }
        }
        if (hint) hint.visible = !!pattern && !this._comboSkillPreviewActive;

        if (!this._comboSkillPreviewActive || !this._comboSkillPreviewEvents) return;
        const now = this._comboSongTime();
        if (now >= this._comboSkillPreviewEnd) {
            this._closeComboSkillPreview();
            return;
        }
        const beatQueue = this._comboSkillPreviewBeatQueue || [];
        while (this._comboSkillPreviewBeatIndex < beatQueue.length && now >= beatQueue[this._comboSkillPreviewBeatIndex]) {
            const beatIndex = this._comboSkillPreviewBeatIndex++;
            AudioManager.playSe({
                name: "Cursor1",
                volume: beatIndex % 4 === 0 ? 100 : 88,
                pitch: beatIndex % 4 === 0 ? 125 : 92,
                pan: 0
            });
        }
        let cueIndex = -1;
        let lit = false;
        for (let i = 0; i < this._comboSkillPreviewEvents.length; i++) {
            const diff = now - this._comboSkillPreviewEvents[i];
            if (diff >= -0.10 && diff <= 0.12) {
                cueIndex = i;
                lit = true;
                break;
            }
            if (diff > 0.12) cueIndex = i;
        }
        if (cueIndex !== this._comboSkillPreviewCueIndex || lit !== preview._lit) {
            const newHitCue = lit && !preview._lit;
            this._comboSkillPreviewCueIndex = cueIndex;
            preview._lit = lit;
            if (newHitCue) {
                AudioManager.playSe({ name: "Blow1", volume: 88, pitch: 100, pan: 0 });
            }
            this._drawComboSkillPreview();
        }
    };

    // Mientras corre la demostración, Z no debe confirmar accidentalmente
    // la habilidad. Cancelar cierra la vista y deja la lista lista para seguir.
    const _Window_BattleSkill_processOk = Window_BattleSkill.prototype.processOk;
    Window_BattleSkill.prototype.processOk = function () {
        const scene = SceneManager._scene;
        if (scene && scene._comboSkillPreviewActive) return;
        _Window_BattleSkill_processOk.call(this);
    };
    const _Window_BattleSkill_processCancel = Window_BattleSkill.prototype.processCancel;
    Window_BattleSkill.prototype.processCancel = function () {
        const scene = SceneManager._scene;
        if (scene && scene._comboSkillPreviewActive) {
            scene._closeComboSkillPreview();
            SoundManager.playCancel();
            return;
        }
        _Window_BattleSkill_processCancel.call(this);
    };

    Scene_Battle.prototype._startComboPhase = function (onFinish, targetEnemy, patternId) {
        this._comboOnFinish = onFinish;
        // Enemigo realmente atacado por esta acción — se usa para que el
        // golpe (punchEnemy) sacuda al enemigo correcto en combates contra
        // 2+ enemigos, en vez de caer siempre sobre el mismo por defecto.
        // Opcional: si no se pasa, punchEnemy cae a su comportamiento de
        // siempre (primer sprite de enemigo).
        this._comboTargetEnemy = targetEnemy || null;
        this._comboHits = 0;
        this._comboPerfectHits = 0;
        this._comboNoteIndex = 0;
        this._comboNotes = [];
        this._comboPattern = ATTACK_PATTERNS.find(p => p.id === patternId) || ATTACK_PATTERNS[0];
        this._comboCenterBaseTint = this._comboPattern.tint;
        this._comboCenterHitTimer = 0;
        this._comboFallbackStartMs = null; // reset del reloj de emergencia
        this._comboLastSongTime = null; // para detectar el loop del BGM

        this._comboLaneCenterX = Graphics.width / 2;
        this._comboLaneState = LANE_CENTER;
        this._comboLaneMoveTimer = null;
        if (this._comboCenter) this._comboCenter.x = this._comboLaneCenterX;
        if (this._comboLane) this._comboLane.x = this._comboLaneCenterX;
        if (this._comboTargetRing) this._comboTargetRing.x = this._comboLaneCenterX;

        this._recomputeComboTiming();
        if (this._comboPattern.id !== "classic") {
            const language = typeof PaulLanguage !== "undefined" ? PaulLanguage.current() : "es";
            this._showComboPatternIntro(language === "en" ? this._comboPattern.en : this._comboPattern.name,
                language === "en" ? this._comboPattern.descEn : this._comboPattern.desc,
                this._comboPattern.color);
            this._comboFeedbackHideAt = performance.now() + 2400;
        }
        this._drawComboNotation();
        if (this._comboNotation) this._comboNotation.visible = true;
        if (this._comboCenter) this._comboCenter.setBlendColor(this._comboPattern.tint);

        this._comboActive = true;
        this._firstComboNoteShaken = false; // <-- AÑADE ESTA LÍNEA AQUÍ
        this._comboContainer.visible = true;
        if (this._comboCenter) this._comboCenter.opacity = 130;
    };

    // Calcula (o recalcula) la cuenta atrás y las notas. En vez de una
    // rejilla calculada por BPM (que se va desincronizando de un mp3 real),
    // usamos 5 tiempos consecutivos de la lista real de golpes medidos sobre
    // la canción — igual que BeatTimes.get_beats() del original. Si no hay
    // canción activa o su lista de beats no cargó, caemos al BPM fijo como
    // red de seguridad.
    Scene_Battle.prototype._recomputeComboTiming = function () {
        const now = this._comboSongTime();
        const songName = (typeof BattleFlowHook !== "undefined") ? BattleFlowHook._activeSongName : null;

        let beats;
        if (songName && typeof SongChartManager !== "undefined" && SongChartManager.beatsReady(songName)) {
            // Cuenta atrás de cuatro pulsos y una frase de ataque de hasta
            // cuatro pulsos; el ataque básico comienza justo en el pulso YA.
            beats = SongChartManager.nextBeats(songName, now, 9, 3);
        } else {
            const beat = 60.0 / BPM;
            const start0 = Math.ceil(now / beat) * beat;
            beats = Array.from({ length: 9 }, (_, i) => start0 + beat * i);
        }

        const pattern = this._comboPattern || ATTACK_PATTERNS[0];
        const beatAt = offset => {
            const index = Math.floor(offset);
            const fraction = offset - index;
            return beats[index] + ((beats[index + 1] - beats[index]) * fraction);
        };
        const b1 = beats[1], b2 = beats[2], b3 = beats[3], b4 = beats[4];

        this._comboCountdownSteps = [
            { time: b1, text: "3", color: "#ff6666" },
            { time: b2, text: "2", color: "#ffb333" },
            { time: b3, text: "1", color: "#ffe633" },
            { time: b4, text: "¡YA!", color: "#33ff88" }
        ];
        this._comboCountdownIndex = 0;

        this._comboQueue = pattern.offsets.map((offset, index, list) => ({
            time: beatAt(offset),
            key: "z",
            side: Math.random() < 0.5 ? "izq" : "der",
            tint: pattern.tint,
            visual: index === 0,
            hitWindow: pattern.id === "classic" ? HIT_WINDOW : Math.min(HIT_WINDOW, 0.16),
            final: index === list.length - 1
        }));
        // Las notas posteriores reciben su acento habitual; cada silencio
        // visible recibe el pulso suave del metrónomo. En el ataque básico,
        // la cuenta atrás ya toca esos mismos tres pulsos.
        const noteCues = pattern.id === "classic"
            ? []
            : this._comboQueue.slice(1).map((entry, index) => ({
                time: entry.time,
                final: entry.final,
                pitch: index % 2 === 0 ? 112 : 128
            }));
        const restCues = patternRestOffsets(pattern.offsets)
            .filter(offset => !(pattern.id === "classic" && offset <= 3.02))
            .map(offset => ({ time: beatAt(offset), metronome: true }));
        this._comboAudioCueQueue = noteCues.concat(restCues).sort((a, b) => a.time - b.time);
        this._comboAudioCueIndex = 0;
        this._comboNoteIndex = 0;
    };

    // Mismo mecanismo que _checkDodgeLoop: si el BGM hace loop a medio
    // combo, seek() salta hacia atrás de golpe y la cuenta atrás/notas en
    // curso (ancladas al tiempo absoluto de antes del loop) dejan de tener
    // sentido. Reiniciamos el timing entero desde la nueva posición sin
    // perder los aciertos ya conseguidos.
    Scene_Battle.prototype._checkComboLoop = function (songTime) {
        if (this._comboLastSongTime !== null && songTime < this._comboLastSongTime - 0.5) {
            for (const note of this._comboNotes) {
                note.parent && note.parent.removeChild(note);
            }
            this._comboNotes = [];
            this._recomputeComboTiming();
        }
        this._comboLastSongTime = songTime;
    };

    // Posición real de reproducción del BGM (igual que DodgePhase.js). Si no
    // hay música sonando (pruebas sin audio), cae a un reloj propio.
    Scene_Battle.prototype._comboSongTime = function () {
        if (AudioManager._bgmBuffer && AudioManager._bgmBuffer.isPlaying()) {
            return AudioManager._bgmBuffer.seek();
        }
        if (!this._comboFallbackStartMs) this._comboFallbackStartMs = performance.now();
        return (performance.now() - this._comboFallbackStartMs) / 1000;
    };

    Scene_Battle.prototype._comboTravelTime = function (isFinal) {
        const speed = isFinal ? FINAL_NOTE_SPEED : NOTE_SPEED;
        return (Graphics.width / 2) / speed;
    };

    const _Scene_Battle_update2 = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _Scene_Battle_update2.call(this);
        if (this._comboActive) this._updateComboPhase();
        this._updateRhythmComboDisplay();
        this._updateComboSkillPreview();
        this._updateComboPreviewAtmosphere();
    };

    const _Scene_Battle_terminate = Scene_Battle.prototype.terminate;
    Scene_Battle.prototype.terminate = function () {
        this._restoreComboPreviewAtmosphere();
        _Scene_Battle_terminate.call(this);
    };

    Scene_Battle.prototype._rhythmComboActor = function() {
        const subject = BattleManager._subject;
        return subject && subject.isActor && subject.isActor() ? subject : $gameParty.leader();
    };

    Scene_Battle.prototype._updateRhythmComboDisplay = function() {
        if (!this._comboStreakHud) return;
        const actor = this._rhythmComboActor();
        const equipped = typeof BattleFlowHook !== "undefined" &&
            BattleFlowHook.hasRhythmComboGear && BattleFlowHook.hasRhythmComboGear(actor);
        this._comboStreakHud.visible = !!equipped;
        if (!equipped) return;

        const streak = Math.max(0, Number(actor._rhythmComboStreak || 0));
        const multiplier = BattleFlowHook.rhythmComboDamageMultiplier(actor);
        const english = typeof PaulLanguage !== "undefined" && PaulLanguage.current() === "en";
        const text = english
            ? `STREAK x${streak}  DAMAGE x${multiplier.toFixed(2)}`
            : `RACHA x${streak}  DAÑO x${multiplier.toFixed(2)}`;
        if (this._comboStreakHud._lastText === text) return;
        this._comboStreakHud._lastText = text;

        const bmp = this._comboStreakHud.bitmap;
        const ctx = bmp.context;
        bmp.clear();
        ctx.fillStyle = "rgba(0,0,0,0.78)";
        ctx.fillRect(0, 0, bmp.width, bmp.height);
        ctx.strokeStyle = "#ffd94d";
        ctx.lineWidth = 3;
        ctx.strokeRect(1.5, 1.5, bmp.width - 3, bmp.height - 3);
        bmp.fontFace = CustomFont.FAMILY;
        bmp.fontSize = 17;
        bmp.textColor = "#ffffff";
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 2;
        bmp.drawText(text, 8, 0, bmp.width - 16, bmp.height, "center");
        bmp._baseTexture.update();
    };

    Scene_Battle.prototype._updateComboPhase = function () {
        const t = this._comboSongTime();
        this._comboBelt._updateFlow(t, this._comboLaneCenterX);
        this._checkComboLoop(t);

        if (
            this._comboCountdownIndex < this._comboCountdownSteps.length &&
            t >= this._comboCountdownSteps[this._comboCountdownIndex].time
        ) {
            const step = this._comboCountdownSteps[this._comboCountdownIndex];
            this._showComboCountdown(step.text, step.color);
            this._comboCountdownIndex++;
        }

        this._spawnComboNotes(t);
        this._playComboAudioCues(t);
        this._moveComboNotes(t);
        this._checkComboMissed(t);
        this._handleComboInput();
        this._updateComboLaneState(t);
        this._updateComboLaneAnim();
        this._updateComboCenterHitFx();
        this._updateComboContainerZoom();

        if (
            this._comboCountdownIndex >= this._comboCountdownSteps.length &&
            this._comboNoteIndex >= this._comboQueue.length &&
            this._comboNotes.length === 0
        ) {
            this._endComboPhase();
        }
    };

    // Mismo sistema que DodgePhase.js: 3 posiciones fijas para el centro,
    // según haya o no una "ráfaga" de notas del mismo lado a la vista.
    //
    // PEDIDO: esta lógica de mover el centro dinámicamente según la
    // dirección de las notas entrantes ya NO se aplica al atacar — solo
    // debe pasar al defender/esquivar (DodgePhase.js, que tiene su propia
    // copia de esta función y no se toca). Aquí el carril se queda siempre
    // centrado; dejamos el resto de la maquinaria (_comboLaneXAtTime,
    // _updateComboLaneState, etc.) intacta porque simplemente no hay nada
    // que anime si el "lado deseado" nunca cambia de LANE_CENTER.
    Scene_Battle.prototype._comboLaneSideAtTime = function (referenceTime) {
        return LANE_CENTER;
    };

    Scene_Battle.prototype._updateComboCenterHitFx = function () {
        if (!this._comboCenter) return;
        if (this._comboCenterHitTimer > 0) this._comboCenterHitTimer--;
        const progress = 1 - this._comboCenterHitTimer / 12;
        const pulse = this._comboCenterHitTimer > 0 ? Math.sin(progress * Math.PI) : 0;
        const scale = 4.6 * (1 + pulse * 0.045);
        this._comboCenter.scale.set(scale, scale);
        this._comboCenter.setBlendColor(pulse > 0
            ? [255, 255, 255, Math.round(150 * pulse)]
            : this._comboCenterBaseTint);
        if (this._comboTargetRing) {
            this._comboTargetRing.opacity = 75 + Math.round(100 * pulse);
            const ringScale = 1 + pulse * 0.06;
            this._comboTargetRing.scale.set(ringScale, ringScale);
        }
    };

    Scene_Battle.prototype._comboLaneXForSide = function (side) {
        const centerX = Graphics.width / 2;
        if (side === LANE_LEFT) return centerX - LANE_OFFSET;
        if (side === LANE_RIGHT) return centerX + LANE_OFFSET;
        return centerX;
    };

    Scene_Battle.prototype._comboLaneXAtTime = function (referenceTime) {
        return this._comboLaneXForSide(this._comboLaneSideAtTime(referenceTime));
    };

    Scene_Battle.prototype._updateComboLaneState = function (songTime) {
        const desired = this._comboLaneSideAtTime(songTime);
        if (desired === this._comboLaneState) return;
        this._comboLaneState = desired;
        this._comboAnimateLaneTo(this._comboLaneXForSide(desired));
    };

    Scene_Battle.prototype._comboAnimateLaneTo = function (targetX) {
        this._comboLaneMoveFrom = this._comboLaneCenterX;
        this._comboLaneMoveTo = targetX;
        this._comboLaneMoveTimer = 0;
    };

    Scene_Battle.prototype._updateComboLaneAnim = function () {
        if (this._comboLaneMoveTimer === null) return;
        this._comboLaneMoveTimer++;
        const p = Math.min(this._comboLaneMoveTimer / LANE_MOVE_TIME, 1.0);
        const eased = 1 - Math.pow(1 - p, 2);
        this._comboLaneCenterX = this._comboLaneMoveFrom + (this._comboLaneMoveTo - this._comboLaneMoveFrom) * eased;
        this._comboCenter.x = this._comboLaneCenterX;
        this._comboLane.x = this._comboLaneCenterX;
        if (p >= 1.0) this._comboLaneMoveTimer = null;
    };

    Scene_Battle.prototype._showComboCountdown = function (text, color) {
        const bmp = this._comboCountdown.bitmap;
        bmp.clear();
        const displayText = typeof PaulLanguage !== "undefined" ? PaulLanguage.text(text) : text;
        bmp.fontSize = text === "¡YA!" ? 90 : 72;
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = color;
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 12;
        bmp.drawText(displayText, 0, 0, bmp.width, bmp.height, "center");
        this._comboCountdown.opacity = 255;
        this._comboCountdownHideAt = performance.now() + (text === "¡YA!" ? 500 : 350);

        if (text === "¡YA!" && this._comboPattern?.id === "classic") {
            // El ataque básico conserva su zoom y su golpe final originales.
            AudioManager.playSe({ name: "Attack1", volume: 90, pitch: 150, pan: 0 });
            this._comboZoomPunch();
        } else if (text === "¡YA!") {
            // El gran impacto llega con la última nota, no antes; el cuarto
            // pulso solo marca la salida de la cuenta atrás.
            AudioManager.playSe({ name: "Attack1", volume: 70, pitch: 135, pan: 0 });
        } else {
            AudioManager.playSe({ name: "Cursor1", volume: 88, pitch: 120, pan: 0 });
            this._comboZoomStep(this._comboCountdownIndex);
        }
    };

    Scene_Battle.prototype._comboZoomStep = function (step) {
        const zoomSteps = [1.12, 1.32, 1.55];
        const intensity = this._comboPattern ? this._comboPattern.zoom : 1;
        const z = 1 + (zoomSteps[Math.min(step, zoomSteps.length - 1)] - 1) * intensity;
        const cx = Graphics.width / 2;
        const cy = Graphics.height / 2;
        $gameScreen.startZoom(cx, cy, z, 6); // transición suave de 6 frames
    };

    Scene_Battle.prototype._comboZoomPunch = function () {
        const cx = Graphics.width / 2;
        const cy = Graphics.height / 2;
        const intensity = this._comboPattern ? this._comboPattern.zoom : 1;
        $gameScreen.setZoom(cx, cy, 1.35 + 0.5 * intensity);
        this._comboReleaseZoomAt = performance.now() + 60;
    };

    Scene_Battle.prototype._comboReleaseZoom = function () {
        const cx = Graphics.width / 2;
        const cy = Graphics.height / 2;
        $gameScreen.startZoom(cx, cy, 1.0, 10); // vuelta suave a la normalidad
    };

    // El zoom de $gameScreen (startZoom/setZoom) lo aplica el motor SOLO al
    // spriteset de batalla (Spriteset_Base.updatePosition escala y desplaza
    // ESE sprite concreto) — nuestro _comboContainer cuelga directamente de
    // Scene_Battle, un hermano del spriteset, así que el zoom-punch no le
    // llegaba y las notas/carril/centro se quedaban del mismo tamaño
    // mientras el fondo y el enemigo sí daban el golpe de cámara. Aquí
    // replicamos a mano, frame a frame, la misma cuenta que hace el motor
    // internamente para el spriteset, para que el combo "respire" con la
    // cámara.
    Scene_Battle.prototype._updateComboContainerZoom = function () {
        if (!this._comboContainer) return;
        const screen = $gameScreen;
        const zoomScale = screen.zoomScale();
        this._comboContainer.scale.x = zoomScale;
        this._comboContainer.scale.y = zoomScale;
        this._comboContainer.x = Math.round(-screen.zoomX() * (zoomScale - 1));
        this._comboContainer.y = Math.round(-screen.zoomY() * (zoomScale - 1));
    };

    Scene_Battle.prototype._spawnComboNotes = function (songTime) {
        while (this._comboNoteIndex < this._comboQueue.length) {
            const entry = this._comboQueue[this._comboNoteIndex];
            const travel = this._comboTravelTime(entry.final);
            if (songTime >= entry.time - travel) {
                const note = new Sprite_ComboNote(entry);
                note.x = entry.side === "izq" ? -50 : Graphics.width + 50;
                note.y = Graphics.height / 2;
                // Punto de llegada fijado ahora mismo (según el lado
                // dominante previsto), igual que en DodgePhase.js — así la
                // nota viaja en línea recta aunque el carril se mueva
                // mientras ya está en pantalla.
                note.laneTargetX = this._comboLaneXAtTime(entry.time);
                this._comboContainer.addChild(note);
                this._comboNotes.push(note);
                this._comboNoteIndex++;
            } else {
                break;
            }
        }
    };

    Scene_Battle.prototype._moveComboNotes = function (songTime) {
        const centerY = Graphics.height / 2;
        for (const note of this._comboNotes) {
            const travel = this._comboTravelTime(note.isFinal);
            const overshoot = travel > 0 ? note.hitWindow / travel : 0;
            const raw = (note.targetTime - songTime) / travel;
            const t = Math.max(-overshoot, Math.min(1.0, raw));
            const edgeX = note.side === "izq" ? -50 : Graphics.width + 50;
            const targetX = note.laneTargetX !== undefined ? note.laneTargetX : Graphics.width / 2;
            note.x = targetX + (edgeX - targetX) * t;
            note.y = centerY;
        }

        // Auto-liberar el zoom-punch tras el golpe final (temporizador simple)
        if (this._comboReleaseZoomAt && performance.now() >= this._comboReleaseZoomAt) {
            this._comboReleaseZoom();
            this._comboReleaseZoomAt = null;
        }
        if (this._comboCountdownHideAt && performance.now() >= this._comboCountdownHideAt) {
            this._comboCountdown.opacity = 0;
            this._comboCountdownHideAt = null;
        }
        if (this._comboFeedbackHideAt && performance.now() >= this._comboFeedbackHideAt) {
            this._comboFeedback.opacity = 0;
            this._comboFeedbackHideAt = null;
        }
    };

    Scene_Battle.prototype._checkComboMissed = function (songTime) {
        this._comboNotes = this._comboNotes.filter(note => {
            if (songTime - note.targetTime > note.hitWindow) {
                this._registerComboMiss(note);
                return false;
            }
            return true;
        });
    };

    const INPUT_BUFFER_MS = 100; // margen de gracia si pulsas un poco pronto

    Scene_Battle.prototype._handleComboInput = function () {
        // Solo la tecla "z" (aceptar) se usa para golpear en el combo,
        // igual que el "z"/"accept" del original.
        if (Input.isTriggered("ok")) {
            const earlyBuffer = this._comboPattern?.id === "classic" ? INPUT_BUFFER_MS : 35;
            this._comboBufferedUntil = performance.now() + earlyBuffer;
        }

        if (this._comboBufferedUntil) {
            if (this._tryComboHit()) {
                this._comboBufferedUntil = null; // conectó, ya no hace falta el margen
            } else if (performance.now() >= this._comboBufferedUntil) {
                // se agotó el margen sin encontrar ninguna nota -> ahora sí, fallo
                this._comboBufferedUntil = null;
                this._registerComboMiss(null);
            }
        }
    };

    // Devuelve true si conectó con alguna nota, false si no había ninguna en
    // rango todavía (el llamador decide si eso ya es un fallo definitivo).
    Scene_Battle.prototype._tryComboHit = function () {
        const songTime = this._comboSongTime();
        let bestNote = null;
        let bestDiff = Infinity;
        for (const note of this._comboNotes) {
            if (note.key !== "z") continue;
            const diff = Math.abs(note.targetTime - songTime);
            if (diff < bestDiff) {
                bestDiff = diff;
                bestNote = note;
            }
        }
        if (bestNote && bestDiff <= bestNote.hitWindow) {
            this._registerComboHit(bestNote, bestDiff);
            return true;
        }
        return false;
    };

    Scene_Battle.prototype._registerComboHit = function (note, diff) {
        this._comboNotes = this._comboNotes.filter(n => n !== note);
        const hitX = note.x, hitY = note.y;
        note.parent && note.parent.removeChild(note);
        this._comboHits++;
        const comboActor = this._rhythmComboActor();
        if (typeof BattleFlowHook !== "undefined" &&
            BattleFlowHook.hasRhythmComboGear && BattleFlowHook.hasRhythmComboGear(comboActor)) {
            comboActor._rhythmComboStreak = Math.max(0, Number(comboActor._rhythmComboStreak || 0)) + 1;
        }

        const grade = diff < note.hitWindow * 0.35 ? "GENIAL" : "REGULAR";
        if (grade === "GENIAL") this._comboPerfectHits++;
        const color = grade === "GENIAL" ? (this._comboPattern?.color || "#ffd933") : "#99d9ff";
        this._comboCenterHitTimer = 12;
        this._showComboFeedback(grade, color);
        const isFinal = note.isFinal;
        AudioManager.playSe({ name: grade === "GENIAL" ? "hitsound" : "okhitsound", volume: 90, pitch: 100, pan: 0 });

        BattleFrontStage.bouncePaul(isFinal);
        BattleFrontStage.punchEnemy(grade, this._comboTargetEnemy);

        if (typeof BattleFeel !== "undefined") {
            BattleFeel.shakeForGrade(grade);
            BattleFeel.spawnHitBurst(this._comboContainer, hitX, hitY, color, 22);
        }

        if (isFinal) {
            AudioManager.playSe({ name: "Attack3", volume: 55, pitch: 100, pan: 0 });
            if (this._comboPattern?.id !== "classic") this._comboZoomPunch();
        }
    };

    Scene_Battle.prototype._registerComboMiss = function (note) {
        if (!note) {
            const songTime = this._comboSongTime();
            let nearest = null;
            let nearestDiff = Infinity;
            for (const candidate of this._comboNotes) {
                const diff = Math.abs(candidate.targetTime - songTime);
                if (diff < nearestDiff && diff <= candidate.hitWindow) {
                    nearest = candidate;
                    nearestDiff = diff;
                }
            }
            note = nearest;
            if (note) this._comboNotes = this._comboNotes.filter(candidate => candidate !== note);
        }
        if (note) {
            if (typeof BattleFeel !== "undefined" && BattleFeel.spawnNoteDissolve) {
                BattleFeel.spawnNoteDissolve(this._comboContainer, note);
            }
            note.parent && note.parent.removeChild(note);
        }
        const comboActor = this._rhythmComboActor();
        if (typeof BattleFlowHook !== "undefined" &&
            BattleFlowHook.hasRhythmComboGear && BattleFlowHook.hasRhythmComboGear(comboActor)) {
            comboActor._rhythmComboStreak = 0;
        }
        this._showComboFeedback("FALLO", "#ff4d4d");
        AudioManager.playSe({ name: "Buzzer1", volume: 45, pitch: 100, pan: 0 });
        if (typeof BattleFeel !== "undefined") {
            BattleFeel.shakeForGrade("FALLO");
            BattleFeel.flashScreen("#ff1a1a", 0.4, 13);
        }
        if (note && note.isFinal) this._comboReleaseZoom();
    };

    Scene_Battle.prototype._showComboFeedback = function (text, color) {
        const bmp = this._comboFeedback.bitmap;
        bmp.clear();
        bmp.fontSize = 32;
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = color;
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 6;
        bmp.drawText(typeof PaulLanguage !== "undefined" ? PaulLanguage.text(text) : text, 0, 0, bmp.width, bmp.height, "center");
        this._comboFeedback.opacity = 255;
        this._comboFeedbackHideAt = performance.now() + 400;
    };

    Scene_Battle.prototype._showComboPatternIntro = function (name, description, color) {
        const bmp = this._comboFeedback.bitmap;
        bmp.clear();
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = color;
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 5;
        bmp.fontSize = 30;
        bmp.drawText(name, 0, 0, bmp.width, 36, "center");
        bmp.fontSize = 17;
        bmp.textColor = "#ffffff";
        bmp.outlineWidth = 3;
        bmp.drawText(description, 0, 36, bmp.width, 30, "center");
        this._comboFeedback.opacity = 255;
    };

    Scene_Battle.prototype._drawComboNotation = function () {
        if (!this._comboNotation || !this._comboPattern) return;
        const bmp = this._comboNotation.bitmap;
        const ctx = bmp.context;
        const pattern = this._comboPattern;
        const offsets = pattern.offsets;
        const minBeat = offsets[0];
        const span = Math.max(1, offsets[offsets.length - 1] - minBeat);
        const left = 54;
        const right = bmp.width - 26;
        const beatWidth = Math.min(92, (right - left) / span);
        const phraseWidth = span * beatWidth;
        const phraseLeft = (left + right - phraseWidth) / 2;
        const beatX = beat => phraseLeft + (beat - minBeat) * beatWidth;
        bmp.clear();
        ctx.fillStyle = "rgba(0,0,0,0.62)";
        ctx.fillRect(0, 0, bmp.width, bmp.height);
        ctx.strokeStyle = pattern.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, bmp.width - 2, bmp.height - 2);

        ctx.strokeStyle = "rgba(255,255,255,0.34)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const y = 33 + i * 7;
            ctx.beginPath();
            ctx.moveTo(left, y);
            ctx.lineTo(right, y);
            ctx.stroke();
        }

        const english = typeof PaulLanguage !== "undefined" && PaulLanguage.current() === "en";
        bmp.fontFace = CustomFont.FAMILY;
        bmp.fontSize = 13;
        bmp.textColor = "#ffffff";
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 2;
        bmp.drawText(english ? "RHYTHM" : "RITMO", 6, 5, 48, 20, "left");

        // El guion ocupa cada subdivisión en la que no hay golpe. Cuando el
        // patrón usa subdivisiones irregulares (p. ej. swing en tresillo),
        // se conserva el espacio temporal real entre notas y silencios.
        ctx.strokeStyle = "rgba(255,255,255,0.95)";
        ctx.lineWidth = 4;
        for (const beat of patternRestOffsets(offsets)) {
            const x = beatX(beat);
            ctx.beginPath();
            ctx.moveTo(x - 6, 49);
            ctx.lineTo(x + 6, 49);
            ctx.stroke();
        }

        const points = offsets.map((offset, index) => ({
            x: beatX(offset),
            y: index % 2 === 0 ? 51 : 44,
            eighth: index + 1 < offsets.length && offsets[index + 1] - offset <= 0.5
        }));
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        for (const point of points) {
            ctx.beginPath();
            ctx.ellipse(point.x, point.y, 7, 4.5, -0.32, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(point.x + 6, point.y - 1);
            ctx.lineTo(point.x + 6, 25);
            ctx.stroke();
            if (point.eighth) {
                ctx.beginPath();
                ctx.moveTo(point.x + 6, 25);
                ctx.quadraticCurveTo(point.x + 22, 29, point.x + 14, 39);
                ctx.stroke();
            }
        }
        bmp._baseTexture.update();
    };

    Scene_Battle.prototype._playComboAudioCues = function (songTime) {
        const cues = this._comboAudioCueQueue || [];
        while (this._comboAudioCueIndex < cues.length && songTime >= cues[this._comboAudioCueIndex].time) {
            const cue = cues[this._comboAudioCueIndex++];
            if (cue.metronome) {
                AudioManager.playSe({ name: "Cursor1", volume: 88, pitch: 92, pan: 0 });
            } else {
                AudioManager.playSe({ name: "Cursor1", volume: 88, pitch: cue.final ? 148 : cue.pitch, pan: 0 });
            }
        }
    };

    Scene_Battle.prototype._endComboPhase = function () {
        this._comboActive = false;
        if (this._comboNotation) this._comboNotation.visible = false;
        for (const note of this._comboNotes) {
            note.parent && note.parent.removeChild(note);
        }
        this._comboNotes = [];
        this._comboContainer.visible = false;
        if (this._comboCenter) this._comboCenter.setBlendColor([255, 225, 90, 70]);
        if (this._comboCenter) this._comboCenter.scale.set(4.6, 4.6);
        if (this._comboTargetRing) {
            this._comboTargetRing.opacity = 75;
            this._comboTargetRing.scale.set(1, 1);
        }
        this._comboReleaseZoom();

        const hits = this._comboHits;
        const total = this._comboQueue.length;
        const result = {
            pattern: this._comboPattern,
            perfectHits: this._comboPerfectHits,
            hits,
            total
        };
        const callback = this._comboOnFinish;
        this._comboOnFinish = null;
        if (callback) callback(hits, total, result);
    };
})();

//=============================================================================
// Sección: DodgePhase
//=============================================================================

var DodgePhase = DodgePhase || {};

(() => {
    "use strict";

    const pluginName = "DreamlinkRhythm";
    const params = PluginManager.parameters(pluginName);

    const HIT_WINDOW      = Number(params.dodgeHitWindow || 0.2);
    const NOTE_SPEED      = Number(params.dodgeNoteSpeed || 420);
    const REACTION_TIME   = Number(params.reactionTime || 1.0);
    const DODGE_DURATION  = Number(params.dodgeDuration || 10.0);
    const DODGE_INVULNERABILITY_MS = 500;

    // --- Guía de carril / posición del círculo central: solo 3 posiciones
    // fijas, calcado de la lógica de DodgePhase.gd del build nuevo de Godot.
    const LANE_OFFSET      = 130.0; // cuánto se desplaza el círculo a cada lado (px)
    const LANE_LOOKAHEAD   = 2.0;   // segundos hacia delante que miramos para detectar una ráfaga
    const LANE_BURST_MIN   = 2;     // notas mínimas de un mismo lado (y ninguna del otro) para contar como ráfaga
    const LANE_MOVE_TIME   = 8;     // frames de movimiento rápido hacia la nueva posición (~0.14s a 60fps)
    const LANE_WARNING_BEATS = 4;
    const LANE_LEFT = -1, LANE_CENTER = 0, LANE_RIGHT = 1;

    // --- Coordinación entre los 2 carriles (modo multi-enemigo): los 2
    // círculos NO deciden su posición cada uno por su cuenta — comparten
    // SIEMPRE una única decisión. Si piden lo mismo, los dos van ahí. Si
    // piden cosas distintas (uno pide centro, o piden lados opuestos), los
    // dos se quedan/van al centro.
    //
    // El caso concreto de piden lados OPUESTOS (izq contra der) es el choque
    // más brusco — los dos círculos tirando de golpe hacia el centro desde
    // lados contrarios — así que solo ahí, además, las notas frenan un
    // momento para dar margen extra a reaccionar al cambio.
    const LANE_OPPOSITION_SLOWDOWN    = 0.5;  // factor de velocidad en el punto más lento (0.5 = mitad de velocidad)
    const LANE_OPPOSITION_RAMP_FRAMES = 10;   // frames de entrada/salida del bajón (~0.17s a 60fps cada uno)
    const LANE_OPPOSITION_HOLD_FRAMES = 20 + 3 * 60;   // ~0.33s originales + 3s extra de margen, para que dé tiempo de sobra a reaccionar y no genere confusión

    // --- Modo de 2 (o más) carriles, uno por enemigo, para combates
    // multi-enemigo. Cada carril es una fila horizontal independiente (con
    // su propia guía + círculo + lógica de ráfaga izq/der/centro de arriba),
    // apiladas en vertical. Solo el carril ACTIVO puede acertar notas —
    // cambiar de carril tarde dejando una nota suya sin atender cuenta como
    // fallo igual, así que el cambio hay que anticiparlo, no usarlo de
    // rescate de última hora.
    const LANE_ROW_GAP           = 130;  // separación vertical entre carriles
    const LANE_INACTIVE_OPACITY  = 90;   // opacidad del círculo del carril que NO controlas ahora
    const LANE_ACTIVE_OPACITY    = 191;  // opacidad del círculo activo (igual que el original de un solo carril)
    const LANE_ACTIVE_SCALE      = 4.6;  // escala igual que el original
    const LANE_INACTIVE_SCALE    = 3.6;  // más pequeño, para que se note a simple vista cuál controlas

    // --- Tinte amarillo del círculo central y "punch" de escala al cambiar
    // de sitio (izq/centro/der). El tinte es un blend plano (RGB + fuerza de
    // mezcla 0-255); el punch es un pop de escala que crece y vuelve a la
    // normalidad justo cuando el centro llega a su nueva posición.
    const LANE_CENTER_TINT      = [255, 225, 90, 70]; // amarillo suave, mezcla ligera
    const LANE_MOVE_PUNCH       = 0.35; // cuánto crece de más a mitad de trayecto (35%)
    const LANE_MOVE_SPARK_COLOR = "#fff3b0";

    // --- Transición del círculo activo al cambiar de carril con ↑/↓: en vez
    // de saltar de golpe entre el tamaño/opacidad de "activo" e "inactivo",
    // el propio círculo (el que ya existía, sin sprites nuevos) crece o
    // encoge suavemente hacia su nuevo estado.
    const LANE_ACTIVE_TRANSITION_TIME = 10; // frames (~0.17s a 60fps)

    // Interruptor que se activa cuando termina la fase (ajusta el ID a tu gusto)
    DodgePhase.RESULT_SWITCH_ID = 50;

    //-------------------------------------------------------------------------
    // Comando de plugin: DodgePhase.start(chart)
    // Se expone como función global para poder llamarla desde un script call
    // o desde otro plugin (por ejemplo, el que maneje la IA del enemigo).
    //-------------------------------------------------------------------------
    DodgePhase.start = function (chart, onMiss) {
        if (!SceneManager._scene || !(SceneManager._scene instanceof Scene_Battle)) {
            console.warn("DodgePhase.start() llamado fuera de Scene_Battle");
            return;
        }
        SceneManager._scene.startDodgePhase(chart, onMiss);
    };

    //-------------------------------------------------------------------------
    // Sprite_DodgeNote
    // Equivalente a Note.tscn / note.gd
    //-------------------------------------------------------------------------
    function Sprite_DodgeNote() {
        this.initialize(...arguments);
    }

    Sprite_DodgeNote.prototype = Object.create(Sprite.prototype);
    Sprite_DodgeNote.prototype.constructor = Sprite_DodgeNote;

    Sprite_DodgeNote.prototype.initialize = function (entry) {
        Sprite.prototype.initialize.call(this);
        this.key = entry.key;
        this.side = entry.side;
        this.targetTime = entry.time;
        this.anchor.x = 0.5;
        this.anchor.y = 0.5;
        this._createBitmap();
    };

    const NOTE_SCALE = 5.85; // calcado de la escala efectiva de Note.tscn
    const NOTE_IMAGES = {
        izq: "NotaIzq",
        der: "NotaDer",
        z: "NotaZ",
        accept: "NotaVacia"
    };

    Sprite_DodgeNote.prototype._createBitmap = function () {
        const imageName = NOTE_IMAGES[this.key] || NOTE_IMAGES.accept;
        this.bitmap = ImageManager.loadPicture(imageName);
        this.bitmap.addLoadListener(bmp => { bmp.smooth = false; });
        this.scale.set(NOTE_SCALE, NOTE_SCALE);
        this.opacity = 100; // ≈0.39 de alpha, igual que el modulate del Note.tscn original
    };

    //-------------------------------------------------------------------------
    // Scene_Battle — extensión con la fase de esquivar
    //-------------------------------------------------------------------------
    const _Scene_Battle_initialize = Scene_Battle.prototype.initialize;
    Scene_Battle.prototype.initialize = function () {
        _Scene_Battle_initialize.call(this);
        this._dodgeActive = false;
        this._dodgeRigs = [];
        this._dodgeMultiLane = false;
        this._dodgeActiveRigIndex = 0;
        this._dodgeSpeedFactor = 1.0;
        this._dodgeSpeedEvent = null;
        this._dodgeOppositionActive = false; // ver _updateDodgeOppositionFx
    };

    const _Scene_Battle_createDisplayObjects = Scene_Battle.prototype.createDisplayObjects;
    Scene_Battle.prototype.createDisplayObjects = function () {
        _Scene_Battle_createDisplayObjects.call(this);
        this._createDodgePhaseLayer();
    };

    Scene_Battle.prototype._createDodgePhaseLayer = function () {
        this._dodgeContainer = new Sprite();
        this._dodgeContainer.visible = false;
        this.addChild(this._dodgeContainer);

        // La guía + el círculo central de cada carril se crean en
        // startDodgePhase() vía _buildDodgeRig(), porque el número de
        // carriles (1 en un combate normal, 2+ contra varios enemigos)
        // depende del chart que llegue en cada fase, no es fijo.

        // Contador de combo ("Combo x2", "Combo x3"...) — solo se muestra a
        // partir de 2 aciertos seguidos, calcado de _bump_combo() del original.
        this._dodgeComboCount = 0;
        this._dodgeComboLabel = new Sprite(new Bitmap(Math.round(220), Math.round(50)));
        this._dodgeComboLabel.anchor.set(0.5, 0.5);
        this._dodgeComboLabel.x = Graphics.width * 0.5;
        this._dodgeComboLabel.y = Graphics.height * 0.72;
        this._dodgeComboLabel.opacity = 0;
        this._dodgeContainer.addChild(this._dodgeComboLabel);

        this._dodgeFeedback = new Sprite(new Bitmap(Math.round(240), Math.round(60)));
        this._dodgeFeedback.anchor.x = 0.5;
        this._dodgeFeedback.anchor.y = 0.5;
        this._dodgeFeedback.x = Graphics.width * 0.62;
        this._dodgeFeedback.y = Graphics.height * 0.32;
        this._dodgeContainer.addChild(this._dodgeFeedback);

        this._dodgeTimerWindow = new Sprite(new Bitmap(Math.round(120), Math.round(48)));
        this._dodgeTimerWindow.x = Graphics.width - Math.round(130);
        this._dodgeTimerWindow.y = Math.round(10);
        this._dodgeContainer.addChild(this._dodgeTimerWindow);

        this._dodgeBanner = new Sprite(new Bitmap(Graphics.width, Math.round(90)));
        this._dodgeBanner.anchor.x = 0.5;
        this._dodgeBanner.anchor.y = 0.5;
        this._dodgeBanner.x = Graphics.width / 2;
        this._dodgeBannerBaseY = Graphics.height * 0.22 + 45;
        this._dodgeBanner.y = this._dodgeBannerBaseY;
        this._dodgeContainer.addChild(this._dodgeBanner);
    };

    // Crea la guía + el círculo de UN carril. En combate contra un solo
    // enemigo se llama una vez (fila centrada, tal cual el original). Contra
    // varios, se llama una vez por carril, apilando filas en vertical.
    Scene_Battle.prototype._buildDodgeRig = function (laneId, y) {
        const laneW = Graphics.width + LANE_OFFSET * 2 + 100;
        const laneH = Math.round(130);
        const laneSprite = new Sprite(new Bitmap(laneW, laneH));
        const grad = laneSprite.bitmap.context.createLinearGradient(0, 0, laneW, 0);
        grad.addColorStop(0.0, "rgba(0,0,0,0)");
        grad.addColorStop(0.5, "rgba(0,0,0,0.55)");
        grad.addColorStop(1.0, "rgba(0,0,0,0)");
        laneSprite.bitmap.context.fillStyle = grad;
        laneSprite.bitmap.context.fillRect(0, 0, laneW, laneH);
        laneSprite.bitmap._baseTexture.update();
        laneSprite.anchor.x = 0.5;
        laneSprite.anchor.y = 0.5;
        laneSprite.x = Graphics.width / 2;
        laneSprite.y = y;
        // addChildAt(...,0) para que quede detrás de las notas y del resto
        // de elementos (banner, feedback...) que ya cuelgan de _dodgeContainer.
        this._dodgeContainer.addChildAt(laneSprite, 0);

        const belt = new Sprite();
        belt.x = Graphics.width / 2;
        belt.y = y;
        belt._marks = [];
        const markSpacing = 62;
        const count = Math.max(3, Math.ceil((Graphics.width / 2 + LANE_OFFSET - 28) / markSpacing) + 1);
        for (const direction of [-1, 1]) {
            for (let i = 0; i < count; i++) {
                const mark = new Sprite(new Bitmap(24, 20));
                const ctx = mark.bitmap.context;
                // Flechas de cinta construidas con bloques, sin trazos
                // redondeados: se leen nítidas incluso mientras se desplazan.
                const rows = [
                    { x: 12, y: 1 }, { x: 8, y: 5 }, { x: 4, y: 9 },
                    { x: 8, y: 13 }, { x: 12, y: 17 }
                ];
                for (const row of rows) {
                    // Flechas mirando desde los extremos hacia el centro.
                    const x = direction < 0 ? 20 - row.x : row.x;
                    ctx.fillStyle = "rgba(7, 16, 28, 0.72)";
                    ctx.fillRect(x + 1, row.y + 1, 4, 3);
                }
                for (const row of rows) {
                    const x = direction < 0 ? 20 - row.x : row.x;
                    ctx.fillStyle = "rgba(112, 224, 255, 0.48)";
                    ctx.fillRect(x, row.y, 4, 3);
                    ctx.fillStyle = "rgba(202, 245, 255, 0.24)";
                    ctx.fillRect(x, row.y, 3, 1);
                }
                mark.bitmap.smooth = false;
                mark.bitmap._baseTexture.update();
                mark._direction = direction;
                mark._index = i;
                mark._count = count;
                belt.addChild(mark);
                belt._marks.push(mark);
            }
        }
        belt._updateFlow = function (time, targetX) {
            targetX = Number.isFinite(targetX) ? targetX : Graphics.width / 2;
            this.x = targetX;
            const offset = (time * 118) % markSpacing;
            const loopLength = count * markSpacing;
            for (const mark of this._marks) {
                const sideLength = mark._direction < 0 ? targetX - 28 : Graphics.width - targetX - 28;
                const distance = (mark._index * markSpacing + offset) % loopLength;
                const centerX = mark._direction < 0 ? 28 + distance : Graphics.width - 28 - distance;
                mark.x = centerX - targetX - 12;
                mark.y = -10;
                mark.visible = sideLength > 0 && distance < sideLength;
                mark.opacity = 105 + Math.round(35 * (1 - distance / Math.max(1, Graphics.width)));
            }
        };
        belt._updateFlow(0);
        this._dodgeContainer.addChildAt(belt, 1);

        const centerSprite = new Sprite();
        centerSprite.bitmap = ImageManager.loadPicture("NotaVacia");
        centerSprite.bitmap.addLoadListener(bmp => { bmp.smooth = false; });
        centerSprite.scale.set(LANE_ACTIVE_SCALE, LANE_ACTIVE_SCALE);
        centerSprite.anchor.x = 0.5;
        centerSprite.anchor.y = 0.5;
        centerSprite.x = Graphics.width / 2;
        centerSprite.y = y;
        centerSprite.opacity = LANE_ACTIVE_OPACITY;
        // Ligero tinte amarillo permanente sobre el círculo del centro, para
        // que se distinga del resto de notas (blanco/neutro) de un vistazo.
        centerSprite.setBlendColor(LANE_CENTER_TINT);
        this._dodgeContainer.addChildAt(centerSprite, 2);

        // El objetivo de defensa reutiliza el aro de doble línea del ataque,
        // para que ambos carriles compartan el mismo punto de impacto.
        const centerRing = new Sprite(new Bitmap(132, 132));
        centerRing.anchor.set(0.5, 0.5);
        centerRing.x = Graphics.width / 2;
        centerRing.y = y;
        const ringCtx = centerRing.bitmap.context;
        ringCtx.strokeStyle = "rgba(255,255,255,0.94)";
        ringCtx.lineWidth = 5;
        ringCtx.beginPath();
        ringCtx.arc(66, 66, 56, 0, Math.PI * 2);
        ringCtx.stroke();
        ringCtx.strokeStyle = "rgba(255,230,90,0.72)";
        ringCtx.lineWidth = 2;
        ringCtx.beginPath();
        ringCtx.arc(66, 66, 47, 0, Math.PI * 2);
        ringCtx.stroke();
        centerRing.bitmap._baseTexture.update();
        centerRing.opacity = 75;
        this._dodgeContainer.addChild(centerRing);

        const laneWarning = new Sprite(new Bitmap(56, 40));
        laneWarning.anchor.set(0.5, 0.5);
        laneWarning.visible = false;
        const warningCtx = laneWarning.bitmap.context;
        const pixel = 4;
        const arrowRows = [[10, 11], [9, 12], [8, 13], [1, 13], [1, 13], [8, 13], [9, 12], [10, 11]];
        // Pixel shadow, offset by one grid cell for a crisp, game-native look.
        warningCtx.fillStyle = "#171322";
        arrowRows.forEach((span, row) => {
            warningCtx.fillRect((span[0] + 1) * pixel, (row + 1) * pixel, (span[1] - span[0] + 1) * pixel, pixel);
        });
        // Warm gold arrow with a small cream highlight along the upper edge.
        warningCtx.fillStyle = "#e8ae45";
        arrowRows.forEach((span, row) => {
            warningCtx.fillRect(span[0] * pixel, row * pixel + 4, (span[1] - span[0] + 1) * pixel, pixel);
        });
        warningCtx.fillStyle = "#ffe8a3";
        warningCtx.fillRect(8 * pixel, 4 * pixel + 4, 5 * pixel, pixel);
        warningCtx.fillRect(9 * pixel, 3 * pixel + 4, 3 * pixel, pixel);
        laneWarning.bitmap.smooth = false;
        laneWarning.bitmap._baseTexture.update();
        this._dodgeContainer.addChild(laneWarning);

        return {
            id: laneId,
            y: y,
            laneSprite: laneSprite,
            belt: belt,
            centerSprite: centerSprite,
            centerRing: centerRing,
            centerHitTimer: 0,
            laneCenterX: Graphics.width / 2,
            laneState: LANE_CENTER,
            laneMoveTimer: null,
            laneMoveFrom: Graphics.width / 2,
            laneMoveTo: Graphics.width / 2,
            laneWarningSide: null,
            laneWarning: laneWarning,
            laneWarningBeats: [],
            laneWarningBeatIndex: 0,
            // Escala/opacidad "de reposo" del círculo (sin contar el punch
            // de _updateDodgeLaneAnimForRig, que multiplica sobre esto).
            // _updateDodgeActiveLaneVisual las fija de golpe al montar la
            // fase; _startDodgeActiveLaneTransition las anima suavemente
            // cada vez que cambias de carril activo con ↑/↓.
            baseScale: LANE_ACTIVE_SCALE,
            baseOpacity: LANE_ACTIVE_OPACITY,
            activeAnimTimer: null,
            activeAnimFromScale: LANE_ACTIVE_SCALE,
            activeAnimFromOpacity: LANE_ACTIVE_OPACITY,
            activeAnimToScale: LANE_ACTIVE_SCALE,
            activeAnimToOpacity: LANE_ACTIVE_OPACITY,
            queue: [],
            index: 0,
            activeNotes: [],
            hits: 0,
            total: 0
        };
    };

    // Limpia por completo los carriles de la fase anterior (sprites y notas
    // en vuelo incluidas) antes de montar los de la siguiente.
    Scene_Battle.prototype._destroyDodgeRigs = function () {
        if (!this._dodgeRigs) { this._dodgeRigs = []; return; }
        for (const rig of this._dodgeRigs) {
            for (const note of rig.activeNotes) {
                note.parent && note.parent.removeChild(note);
            }
            if (rig.laneSprite && rig.laneSprite.parent) rig.laneSprite.parent.removeChild(rig.laneSprite);
            if (rig.belt && rig.belt.parent) rig.belt.parent.removeChild(rig.belt);
            if (rig.centerSprite && rig.centerSprite.parent) rig.centerSprite.parent.removeChild(rig.centerSprite);
            if (rig.centerRing && rig.centerRing.parent) rig.centerRing.parent.removeChild(rig.centerRing);
        }
        this._dodgeRigs = [];
    };

    // Aplica el resaltado visual DE GOLPE (sin animación): el carril activo
    // se ve a tamaño/opacidad normal, el resto atenuado y más pequeño. Se
    // usa solo al montar la fase (startDodgePhase) — el cambio en caliente
    // con ↑/↓ pasa por _startDodgeActiveLaneTransition, que anima lo mismo
    // en vez de saltar de golpe.
    Scene_Battle.prototype._updateDodgeActiveLaneVisual = function () {
        this._dodgeRigs.forEach((rig, i) => {
            const active = i === this._dodgeActiveRigIndex;
            rig.baseOpacity = active ? LANE_ACTIVE_OPACITY : LANE_INACTIVE_OPACITY;
            rig.baseScale = active ? LANE_ACTIVE_SCALE : LANE_INACTIVE_SCALE;
            rig.activeAnimTimer = null;
            rig.centerSprite.opacity = rig.baseOpacity;
            rig.centerSprite.scale.set(rig.baseScale, rig.baseScale);
            rig.centerRing.opacity = Math.round(75 * rig.baseOpacity / LANE_ACTIVE_OPACITY);
            rig.centerRing.scale.set(rig.baseScale / LANE_ACTIVE_SCALE, rig.baseScale / LANE_ACTIVE_SCALE);
        });
    };

    // Arranca la transición animada (crecer/encoger + cambiar opacidad)
    // desde el estado actual de cada círculo hacia su nuevo estado, al
    // cambiar de carril activo con ↑/↓. Es el MISMO círculo que ya estaba
    // ahí (el de _buildDodgeRig) el que crece o encoge — no se crea ningún
    // sprite nuevo.
    Scene_Battle.prototype._startDodgeActiveLaneTransition = function () {
        this._dodgeRigs.forEach((rig, i) => {
            const active = i === this._dodgeActiveRigIndex;
            rig.activeAnimFromScale = rig.baseScale;
            rig.activeAnimFromOpacity = rig.baseOpacity;
            rig.activeAnimToScale = active ? LANE_ACTIVE_SCALE : LANE_INACTIVE_SCALE;
            rig.activeAnimToOpacity = active ? LANE_ACTIVE_OPACITY : LANE_INACTIVE_OPACITY;
            rig.activeAnimTimer = 0;
        });
    };

    // Avanza esa transición un frame. rig.baseScale/baseOpacity son el
    // "reposo" del círculo — _updateDodgeLaneAnimForRig los usa como punto
    // de partida y multiplica el punch del movimiento izq/centro/der encima,
    // así que ambos efectos conviven aunque coincidan en el tiempo.
    Scene_Battle.prototype._updateDodgeActiveLaneAnimForRig = function (rig) {
        if (rig.activeAnimTimer === null || rig.activeAnimTimer === undefined) return;
        rig.activeAnimTimer++;
        const p = Math.min(rig.activeAnimTimer / LANE_ACTIVE_TRANSITION_TIME, 1.0);
        const eased = 1 - Math.pow(1 - p, 2); // ease-out cuadrático
        rig.baseScale = rig.activeAnimFromScale + (rig.activeAnimToScale - rig.activeAnimFromScale) * eased;
        rig.baseOpacity = rig.activeAnimFromOpacity + (rig.activeAnimToOpacity - rig.activeAnimFromOpacity) * eased;
        if (p >= 1.0) rig.activeAnimTimer = null;
    };

    //-------------------------------------------------------------------------
    // Arranque de fase — equivalente a start_dodge_phase()
    //-------------------------------------------------------------------------
    Scene_Battle.prototype.startDodgePhase = function (chart, onMiss) {
        // "chart" es ahora el chart COMPLETO y persistente (normalmente
        // DodgeChartData, 83 notas a lo largo de toda la canción — igual que
        // chart.txt en el original), no uno aislado para esta fase. Cada
        // llamada es solo una ventana sobre la posición REAL de reproducción
        // del BGM en este instante, así que fases sucesivas van sacando
        // automáticamente el siguiente trozo del mismo chart, tal como en
        // Godot.
        this._dodgeChart = chart.slice().sort((a, b) => a.time - b.time);
        this._dodgeHits = 0;
        this._dodgeLastLaneWarningBeat = null;
        this._dodgeLastSongTime = null; // para detectar el loop del BGM
        this._dodgeOnMiss = onMiss || null; // se llama en el instante exacto del fallo, no al final

        // Cuántos carriles distintos trae el chart -> 1 (combate normal
        // contra un enemigo, comportamiento de siempre) o 2+ (combate
        // multi-enemigo, un carril por cada uno). Se detecta solo, no hace
        // falta avisar a este plugin de cuántos enemigos hay.
        const laneIds = [];
        for (const n of this._dodgeChart) {
            const id = n.lane || "enem1";
            if (!laneIds.includes(id)) laneIds.push(id);
        }
        if (laneIds.length === 0) laneIds.push("enem1");

        this._destroyDodgeRigs();
        const centerY = Graphics.height / 2;
        if (laneIds.length <= 1) {
            this._dodgeRigs = [this._buildDodgeRig(laneIds[0], centerY)];
        } else {
            // Apilados en vertical: tantas filas como carriles, repartidas a
            // partes iguales alrededor del centro (pensado para 2, pero no
            // se rompe con más).
            const n = laneIds.length;
            const totalSpan = LANE_ROW_GAP * (n - 1);
            const startY = centerY - totalSpan / 2;
            this._dodgeRigs = laneIds.map((id, i) => this._buildDodgeRig(id, startY + LANE_ROW_GAP * i));
        }
        this._dodgeMultiLane = this._dodgeRigs.length > 1;
        this._dodgeActiveRigIndex = 0;
        this._dodgeSpeedFactor = 1.0;
        this._dodgeSpeedEvent = null;
        this._dodgeOppositionActive = false;
        this._updateDodgeActiveLaneVisual();

        this._dodgeComboCount = 0;
        this._dodgeComboFading = false;
        if (this._dodgeComboLabel) this._dodgeComboLabel.opacity = 0;

        this._recomputeDodgeWindow();

        this._dodgeActive = true;
        this._dodgeContainer.visible = true;
        this._showDodgeBanner();
    };

    // Calcula (o recalcula) la ventana de notas a partir de la posición
    // ACTUAL de la canción. Se usa tanto al arrancar la fase como para
    // "re-anclarse" si el BGM hace loop a media fase (ver _checkDodgeLoop).
    Scene_Battle.prototype._recomputeDodgeWindow = function () {
        const now = this._dodgeSongTime();
        this._dodgeWindowStart = now + REACTION_TIME;
        this._dodgeWindowEnd = this._dodgeWindowStart + DODGE_DURATION;

        for (const rig of this._dodgeRigs) {
            rig.queue = this._dodgeChart.filter(
                n => (n.lane || "enem1") === rig.id &&
                    n.time >= this._dodgeWindowStart && n.time <= this._dodgeWindowEnd
            );
            rig.index = 0;
            rig.total = rig.queue.length;
        }
        this._recomputeDodgeAggregate();
    };

    // _dodgeTotal se mantiene como agregado de todos los carriles: así
    // BattleFlowHook.js (que no sabe nada de carriles) sigue leyendo el
    // resultado global exactamente igual que antes.
    Scene_Battle.prototype._recomputeDodgeAggregate = function () {
        this._dodgeTotal = this._dodgeRigs.reduce((sum, r) => sum + r.total, 0);
    };

    // Si la canción hace loop a media fase, seek() vuelve a saltar hacia
    // atrás de golpe — cualquier nota en curso, calculada con el tiempo
    // ABSOLUTO de antes del loop, dejaría de tener sentido (aparecería
    // congelada o saldría disparada). Detectamos el salto hacia atrás y
    // reiniciamos la ventana entera desde la nueva posición, sin perder los
    // aciertos ya conseguidos en esta fase.
    Scene_Battle.prototype._checkDodgeLoop = function (songTime) {
        if (this._dodgeLastSongTime !== null && songTime < this._dodgeLastSongTime - 0.5) {
            for (const rig of this._dodgeRigs) {
                for (const note of rig.activeNotes) {
                    note.parent && note.parent.removeChild(note);
                }
                rig.activeNotes = [];
            }
            this._recomputeDodgeWindow();
        }
        this._dodgeLastSongTime = songTime;
    };

    // Posición real de reproducción del BGM actual (AudioManager._bgmBuffer
    // es un WebAudio; .seek() da el tiempo transcurrido en segundos, tal
    // cual usa el propio MZ internamente para guardar/restaurar partidas).
    // Si no hay BGM sonando (pruebas sin música, etc.) caemos a un reloj
    // propio para no romper nada.
    Scene_Battle.prototype._dodgeSongTime = function () {
        if (AudioManager._bgmBuffer && AudioManager._bgmBuffer.isPlaying()) {
            return AudioManager._bgmBuffer.seek();
        }
        if (!this._dodgeFallbackStartMs) this._dodgeFallbackStartMs = performance.now();
        return (performance.now() - this._dodgeFallbackStartMs) / 1000;
    };

    Scene_Battle.prototype._dodgeTravelTime = function () {
        const factor = this._dodgeSpeedFactor || 1.0;
        return (Graphics.width / 2) / (NOTE_SPEED * factor);
    };

    //-------------------------------------------------------------------------
    // Update principal — equivalente a _process(delta)
    //-------------------------------------------------------------------------
    const _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _Scene_Battle_update.call(this);
        if (this._dodgeActive) {
            this._updateDodgePhase();
        }
    };

    Scene_Battle.prototype._updateDodgePhase = function () {
        const t = this._dodgeSongTime();
        this._checkDodgeLoop(t);

        for (const rig of this._dodgeRigs) {
            this._spawnPendingNotesForRig(rig, t);
            this._moveDodgeNotesForRig(rig, t);
            this._checkMissedNotesForRig(rig, t);
        }

        // Cada carril decide su propio centro de forma independiente —
        // ya no comparten una única decisión conjunta. Si en modo
        // multi-carril piden lados contrarios, cada círculo va al suyo por
        // su cuenta (ver _updateDodgeOppositionFx para el aviso de frenazo,
        // que se mantiene pero ya sin forzar que se muevan juntos).
        for (const rig of this._dodgeRigs) {
            this._updateDodgeLaneWarningForRig(rig, t);
            this._updateDodgeLaneStateForRig(rig, t);
        }
        if (this._dodgeMultiLane) {
            this._updateDodgeOppositionFx();
        }
        for (const rig of this._dodgeRigs) {
            this._updateDodgeLaneAnimForRig(rig);
            this._updateDodgeCenterHitFx(rig);
            rig.centerRing.x = rig.laneCenterX;
            rig.centerRing.y = rig.y;
            rig.belt._updateFlow(t, rig.laneCenterX);
        }
        this._updateDodgeSpeedFactor();

        this._handleDodgeInput(t);
        this._updateDodgeComboLabel();
        this._updateDodgeBanner();

        const allEmpty = this._dodgeRigs.every(rig => rig.activeNotes.length === 0);
        if (t >= this._dodgeWindowEnd + HIT_WINDOW && allEmpty) {
            this._endDodgePhase();
        }
    };

    // Tick de metrónomo suave en cada beat, para sentir el ritmo mientras
    // esperas la siguiente nota (mismo BPM que ComboPhase, 166.8).
    Scene_Battle.prototype._updateDodgeMetronome = function (songTime) {
        const beat = 60.0 / 166.8;
        const currentBeat = Math.floor(songTime / beat);
        if (currentBeat !== this._dodgeLastBeat) {
            this._dodgeLastBeat = currentBeat;
            // Solo suena mientras queden notas por llegar o en pantalla (en
            // CUALQUIER carril) — si ya se soltó todo el patrón, no hay
            // motivo para seguir marcando el pulso durante el resto de la
            // ventana (hasta 10s de "aire" innecesario antes de _endDodgePhase).
            const notesRemaining = this._dodgeRigs.some(
                rig => rig.index < rig.queue.length || rig.activeNotes.length > 0
            );
            if (
                notesRemaining &&
                songTime >= this._dodgeWindowStart &&
                songTime <= this._dodgeWindowEnd
            ) {
                AudioManager.playSe({ name: "Cursor1", volume: 40, pitch: 100, pan: 0 });
            }
        }
    };

    Scene_Battle.prototype._dodgeLaneSideAtTimeForRig = function (rig, referenceTime) {
        let left = 0, right = 0;
        for (const entry of rig.queue) {
            if (entry.time < referenceTime - HIT_WINDOW) continue;
            if (entry.time > referenceTime + LANE_LOOKAHEAD) break;
            if (entry.side === "izq") left++;
            else if (entry.side === "der") right++;
        }
        if (left > 0 && right > 0) return LANE_CENTER;
        if (right >= LANE_BURST_MIN && left === 0) return LANE_LEFT;
        if (left >= LANE_BURST_MIN && right === 0) return LANE_RIGHT;
        return rig.laneState;
    };

    Scene_Battle.prototype._dodgeLaneXForSide = function (side) {
        const centerX = Graphics.width / 2;
        if (side === LANE_LEFT) return centerX - LANE_OFFSET;
        if (side === LANE_RIGHT) return centerX + LANE_OFFSET;
        return centerX;
    };

    Scene_Battle.prototype._dodgeLaneXAtTimeForRig = function (rig, referenceTime) {
        return this._dodgeLaneXForSide(this._dodgeLaneSideAtTimeForRig(rig, referenceTime));
    };

    Scene_Battle.prototype._dodgeWarningBeatTimes = function (songTime, count) {
        const songName = typeof BattleFlowHook !== "undefined" ? BattleFlowHook._activeSongName : null;
        const beats = songName && typeof SongChartManager !== "undefined" && SongChartManager.beatsReady(songName)
            ? SongChartManager.beats(songName)
            : [];
        const result = [];

        if (beats.length > 0) {
            const start = beats.findIndex(beat => beat >= songTime - 0.02);
            let index = start >= 0 ? start : beats.length;
            while (index < beats.length && result.length < count) {
                result.push(beats[index++]);
            }
        }

        const fallbackBeat = 60.0 / 166.8;
        let last = result.length > 0 ? result[result.length - 1] : songTime;
        while (result.length < count) {
            if (result.length === 0) {
                last = Math.ceil((songTime - 0.02) / fallbackBeat) * fallbackBeat;
                if (last < songTime - 0.02) last += fallbackBeat;
            } else {
                last += fallbackBeat;
            }
            result.push(last);
        }
        return result;
    };

    Scene_Battle.prototype._updateDodgeLaneWarningForRig = function (rig, songTime) {
        const warning = rig.laneWarning;
        if (!warning) return;

        if (rig.laneWarningSide !== null && rig.laneState === rig.laneWarningSide) {
            rig.laneWarningSide = null;
            rig.laneWarning.visible = false;
            rig.laneWarningBeats = [];
            rig.laneWarningBeatIndex = 0;
        }

        if (rig.laneWarningSide === null) {
            const step = 1 / 60;
            const warningBeats = this._dodgeWarningBeatTimes(songTime, LANE_WARNING_BEATS + 1);
            const warningTime = warningBeats[LANE_WARNING_BEATS] - warningBeats[0];
            const steps = Math.ceil(warningTime / step);
            for (let i = 1; i <= steps; i++) {
                const futureSide = this._dodgeLaneSideAtTimeForRig(rig, songTime + i * step);
                if (futureSide !== rig.laneState) {
                    rig.laneWarningSide = futureSide;
                    rig.laneWarningBeats = warningBeats;
                    rig.laneWarningBeatIndex = 0;
                    break;
                }
            }
        }

        if (rig.laneWarningSide === null) return;
        const destinationX = this._dodgeLaneXForSide(rig.laneWarningSide);
        const direction = destinationX >= rig.laneCenterX ? 1 : -1;
        // El destello cae justo con cada beat del chart y decae entre golpes;
        // así la señal visual acompaña al sonido sin un parpadeo aleatorio.
        let pulse = 0;
        for (const beatTime of rig.laneWarningBeats) {
            const age = songTime - beatTime;
            if (age >= 0 && age < 0.2) pulse = Math.max(pulse, 1 - age / 0.2);
        }
        warning.scale.set(direction, 1);
        warning.x = rig.laneCenterX + direction * 64;
        warning.y = rig.y - 46;
        warning.opacity = Math.round(145 + pulse * 75);
        warning.visible = true;

        while (
            rig.laneWarningBeatIndex < rig.laneWarningBeats.length &&
            songTime >= rig.laneWarningBeats[rig.laneWarningBeatIndex] - 0.02
        ) {
            const beatTime = rig.laneWarningBeats[rig.laneWarningBeatIndex];
            if (Math.abs((this._dodgeLastLaneWarningBeat ?? -Infinity) - beatTime) > 0.001) {
                AudioManager.playSe({ name: "Electrocardiogram", volume: 10, pitch: 118, pan: 0 });
                this._dodgeLastLaneWarningBeat = beatTime;
            }
            rig.laneWarningBeatIndex++;
        }
    };

    // Cada carril ya decide su propio centro por su cuenta (ver la llamada
    // a _updateDodgeLaneStateForRig por carril en _updateDodgePhase). Esta
    // función ya NO fuerza que los 2 círculos compartan posición — solo se
    // queda con el aviso de frenazo: cuando los carriles piden lados
    // CONTRARIOS (izq contra der) al mismo tiempo, es el cruce más brusco
    // visualmente (los 2 círculos moviéndose cada uno hacia el lado del
    // otro), así que seguimos frenando un poco las notas ahí para dar
    // margen extra a reaccionar.
    //
    // OJO: esta condición se recalcula cada frame a partir de una ventana
    // deslizante de notas próximas, así que puede seguir siendo verdadera
    // durante mucho más tiempo que un solo evento de frenazo (~0.67s). Por
    // eso el disparo va por FLANCO DE SUBIDA (_dodgeOppositionActive pasa de
    // false a true) y no por "¿hay ya un evento en marcha?" — si se
    // disparara así, en cuanto el frenazo anterior terminase con la
    // oposición aún activa, se reiniciaría otro desde cero sin parar, y la
    // velocidad de las notas oscilaría sin control mientras durase la racha.
    Scene_Battle.prototype._updateDodgeOppositionFx = function () {
        const rigA = this._dodgeRigs[0];
        const rigB = this._dodgeRigs[1];
        if (!rigA || !rigB) return;

        const isOpposition =
            (rigA.laneState === LANE_LEFT && rigB.laneState === LANE_RIGHT) ||
            (rigA.laneState === LANE_RIGHT && rigB.laneState === LANE_LEFT);
        if (isOpposition && !this._dodgeOppositionActive) {
            this._startDodgeSlowdown();
        }
        this._dodgeOppositionActive = isOpposition;
    };

    // Arranca el bajón de velocidad: entra suave, se mantiene en el mínimo,
    // y vuelve a la normalidad — nunca un corte seco de velocidad.
    Scene_Battle.prototype._startDodgeSlowdown = function () {
        this._dodgeSpeedEvent = { timer: 0 };
    };

    Scene_Battle.prototype._updateDodgeSpeedFactor = function () {
        if (!this._dodgeSpeedEvent) {
            this._dodgeSpeedFactor = 1.0;
            return;
        }
        const ev = this._dodgeSpeedEvent;
        ev.timer++;

        const rampIn = LANE_OPPOSITION_RAMP_FRAMES;
        const hold = LANE_OPPOSITION_HOLD_FRAMES;
        const rampOut = LANE_OPPOSITION_RAMP_FRAMES;
        const total = rampIn + hold + rampOut;

        if (ev.timer <= rampIn) {
            const p = ev.timer / rampIn;
            this._dodgeSpeedFactor = 1.0 - (1.0 - LANE_OPPOSITION_SLOWDOWN) * p;
        } else if (ev.timer <= rampIn + hold) {
            this._dodgeSpeedFactor = LANE_OPPOSITION_SLOWDOWN;
        } else if (ev.timer <= total) {
            const p = (ev.timer - rampIn - hold) / rampOut;
            this._dodgeSpeedFactor = LANE_OPPOSITION_SLOWDOWN + (1.0 - LANE_OPPOSITION_SLOWDOWN) * p;
        } else {
            this._dodgeSpeedFactor = 1.0;
            this._dodgeSpeedEvent = null;
        }
    };

    Scene_Battle.prototype._updateDodgeLaneStateForRig = function (rig, songTime) {
        const desired = this._dodgeLaneSideAtTimeForRig(rig, songTime);
        if (desired === rig.laneState) return;
        rig.laneState = desired;
        rig.laneMoveFrom = rig.laneCenterX;
        rig.laneMoveTo = this._dodgeLaneXForSide(desired);
        rig.laneMoveTimer = 0;
        // Chispa de salida, en el mismo tono amarillo del centro, justo en
        // el instante en que decide cambiar de sitio — marca el "despegue"
        // antes incluso de que se vea moverse.
        if (typeof BattleFeel !== "undefined") {
            BattleFeel.spawnHitBurst(this._dodgeContainer, rig.laneMoveFrom, rig.y, LANE_MOVE_SPARK_COLOR, 20);
        }
    };

    Scene_Battle.prototype._updateDodgeLaneAnimForRig = function (rig) {
        // Primero se actualiza la transición de "carril activo" (crecer/
        // encoger al cambiar de fila con ↑/↓, ver _startDodgeActiveLaneTransition).
        // rig.baseScale/baseOpacity quedan listos para usarse como punto de
        // partida de lo que sigue, se esté o no moviendo de sitio ahora mismo.
        this._updateDodgeActiveLaneAnimForRig(rig);
        rig.centerSprite.opacity = Math.round(rig.baseOpacity);

        if (rig.laneMoveTimer === null) {
            rig.centerSprite.scale.set(rig.baseScale, rig.baseScale);
            return;
        }
        rig.laneMoveTimer++;
        const p = Math.min(rig.laneMoveTimer / LANE_MOVE_TIME, 1.0);
        const eased = 1 - Math.pow(1 - p, 2); // ease-out cuadrático (posición)
        rig.laneCenterX = rig.laneMoveFrom + (rig.laneMoveTo - rig.laneMoveFrom) * eased;
        rig.centerSprite.x = rig.laneCenterX;
        rig.laneSprite.x = rig.laneCenterX;

        // "Punch" de escala: el círculo se agranda de golpe al arrancar el
        // movimiento y vuelve a su tamaño de reposo (rig.baseScale, que ya
        // tiene en cuenta si es el carril activo o no) justo al llegar, en
        // vez de deslizarse plano.
        const punch = Math.sin(p * Math.PI); // 0 -> 1 -> 0 a lo largo del trayecto
        const s = rig.baseScale * (1 + LANE_MOVE_PUNCH * punch);
        rig.centerSprite.scale.set(s, s);

        if (p >= 1.0) {
            rig.laneMoveTimer = null;
            rig.centerSprite.scale.set(rig.baseScale, rig.baseScale);
            // Chispa de llegada, más pequeña que la de salida — remata el
            // movimiento con un golpe de luz al asentarse en el sitio nuevo.
            if (typeof BattleFeel !== "undefined") {
                BattleFeel.spawnHitBurst(this._dodgeContainer, rig.laneCenterX, rig.y, LANE_MOVE_SPARK_COLOR, 13);
            }
        }
    };

    Scene_Battle.prototype._pulseDodgeCenter = function (rig) {
        if (rig) rig.centerHitTimer = 12;
    };

    Scene_Battle.prototype._updateDodgeCenterHitFx = function (rig) {
        if (rig.centerHitTimer > 0) rig.centerHitTimer--;
        const pulse = rig.centerHitTimer > 0
            ? Math.sin((1 - rig.centerHitTimer / 12) * Math.PI)
            : 0;
        const scale = rig.centerSprite.scale.x;
        const glowScale = 1 + pulse * 0.045;
        rig.centerSprite.scale.set(scale * glowScale, scale * glowScale);
        rig.centerSprite.setBlendColor(pulse > 0
            ? [255, 255, 255, Math.round(150 * pulse)]
            : LANE_CENTER_TINT);
        const ringScale = (scale / LANE_ACTIVE_SCALE) * (1 + pulse * 0.06);
        rig.centerRing.scale.set(ringScale, ringScale);
        rig.centerRing.opacity = Math.round(75 * rig.baseOpacity / LANE_ACTIVE_OPACITY + pulse * 100);
    };

    // Borde de entrada de las notas. Normalmente cada lado entra por su
    // borde de siempre (izq = borde izquierdo, der = borde derecho).
    // SOLO mientras dura el frenazo de oposición (this._dodgeSpeedEvent
    // activo), las notas de side="der" entran por el borde IZQUIERDO en
    // vez del derecho — es el otro lado del cambio condicional descrito en
    // _updateDodgeOppositionFx. El campo "side" se sigue usando igual
    // para todo lo demás (ráfagas, qué lado del carril debe atenderlas,
    // etc.), esto solo cambia por dónde entran visualmente.
    const EDGE_LEFT = -50;
    const EDGE_RIGHT_FN = () => Graphics.width + 50; // función porque Graphics.width puede no estar listo al cargar el plugin

    Scene_Battle.prototype._spawnPendingNotesForRig = function (rig, songTime) {
        const travel = this._dodgeTravelTime();
        while (rig.index < rig.queue.length) {
            const entry = rig.queue[rig.index];
            if (songTime >= entry.time - travel) {
                this._spawnDodgeNoteForRig(rig, entry);
                rig.index++;
            } else {
                break;
            }
        }
    };

    Scene_Battle.prototype._spawnDodgeNoteForRig = function (rig, entry) {
        const note = new Sprite_DodgeNote(entry);
        const duringSlowdown = !!this._dodgeSpeedEvent;
        // Decidido UNA VEZ al generar la nota (y guardado en ella misma),
        // no recalculado cada frame: si el frenazo empieza o termina
        // mientras la nota ya está en pantalla, no queremos que salte de
        // golpe de un borde al otro a media trayectoria.
        note.entryEdgeX = (entry.side === "der" && duringSlowdown) ? EDGE_LEFT : (entry.side === "izq" ? EDGE_LEFT : EDGE_RIGHT_FN());
        note.x = note.entryEdgeX;
        note.y = rig.y;
        note.lane = rig.id;
        // El punto exacto donde debe llegar esta nota se fija AHORA (según el
        // lado dominante previsto para su momento de llegada, dentro de SU
        // carril) y ya no cambia, para que viaje en línea recta y no se
        // "doble" si el carril se sigue desplazando mientras ella ya está
        // en pantalla.
        note.laneTargetX = this._dodgeLaneXAtTimeForRig(rig, entry.time);
        this._dodgeContainer.addChild(note);
        rig.activeNotes.push(note);
    };

    Scene_Battle.prototype._moveDodgeNotesForRig = function (rig, songTime) {
        const travel = this._dodgeTravelTime();
        const overshoot = travel > 0 ? HIT_WINDOW / travel : 0;

        for (const note of rig.activeNotes) {
            const raw = (note.targetTime - songTime) / travel;
            const t = Math.max(-overshoot, Math.min(1.0, raw));
            const edgeX = note.entryEdgeX !== undefined ? note.entryEdgeX : EDGE_LEFT;
            const targetX = note.laneTargetX !== undefined ? note.laneTargetX : Graphics.width / 2;
            note.x = targetX + (edgeX - targetX) * t;
            note.y = rig.y;
        }
    };

    Scene_Battle.prototype._checkMissedNotesForRig = function (rig, songTime) {
        rig.activeNotes = rig.activeNotes.filter(note => {
            if (songTime - note.targetTime > HIT_WINDOW) {
                this._registerDodgeMiss(note);
                return false;
            }
            return true;
        });
    };

    const DODGE_INPUT_BUFFER_MS = 100; // margen de gracia si pulsas un poco pronto

    Scene_Battle.prototype._handleDodgeInput = function () {
        if (this._dodgeMultiLane) this._handleDodgeLaneSwitchInput();

        let pressedKey = "";
        if (Input.isTriggered("left")) pressedKey = "izq";
        else if (Input.isTriggered("right")) pressedKey = "der";
        else if (Input.isTriggered("ok")) pressedKey = "z"; // mapea "ok" a Z en tu InputConfig si hace falta

        if (pressedKey !== "") {
            this._dodgeBufferedKey = pressedKey;
            this._dodgeBufferedUntil = performance.now() + DODGE_INPUT_BUFFER_MS;
        }

        if (this._dodgeBufferedUntil) {
            if (this._tryDodgeHit(this._dodgeBufferedKey)) {
                this._dodgeBufferedUntil = null; // conectó, ya no hace falta el margen
            } else if (performance.now() >= this._dodgeBufferedUntil) {
                // se agotó el margen sin encontrar ninguna nota -> ahora sí, fallo
                this._dodgeBufferedUntil = null;
                this._registerDodgeMiss(null);
            }
        }
    };

    // Arriba/abajo mueve cuál de los carriles controla el jugador. El cambio
    // es instantáneo (sin "coste de tiempo" propio) pero SÍ tiene coste
    // real: cualquier nota del carril que abandonas sigue corriendo su
    // propio reloj y falla igual si nadie la atiende a tiempo — así que hay
    // que anticipar el cambio, no usarlo de rescate de última hora.
    Scene_Battle.prototype._handleDodgeLaneSwitchInput = function () {
        if (Input.isTriggered("up") && this._dodgeActiveRigIndex > 0) {
            this._dodgeActiveRigIndex--;
            this._onDodgeLaneSwitched();
        } else if (Input.isTriggered("down") && this._dodgeActiveRigIndex < this._dodgeRigs.length - 1) {
            this._dodgeActiveRigIndex++;
            this._onDodgeLaneSwitched();
        }
    };

    Scene_Battle.prototype._onDodgeLaneSwitched = function () {
        AudioManager.playSe({ name: "Cursor3", volume: 35, pitch: 110, pan: 0 });
        this._startDodgeActiveLaneTransition();
    };

    // Devuelve true si conectó con alguna nota, false si no había ninguna en
    // rango todavía (el llamador decide si eso ya es un fallo definitivo).
    // Solo mira el carril ACTIVO — una nota de otro carril no se puede
    // acertar aunque la tecla y el timing sean correctos, tienes que haberte
    // cambiado a su carril antes de que llegue.
    Scene_Battle.prototype._tryDodgeHit = function (pressedKey) {
        const rig = this._dodgeRigs[this._dodgeActiveRigIndex];
        if (!rig) return false;

        const songTime = this._dodgeSongTime();
        let bestNote = null;
        let bestDiff = Infinity;

        for (const note of rig.activeNotes) {
            if (note.key !== pressedKey) continue;
            const diff = Math.abs(note.targetTime - songTime);
            if (diff < bestDiff) {
                bestDiff = diff;
                bestNote = note;
            }
        }

        if (bestNote && bestDiff <= HIT_WINDOW) {
            this._registerDodgeHit(rig, bestNote, bestDiff);
            return true;
        }
        return false;
    };

    Scene_Battle.prototype._registerDodgeHit = function (rig, note, diff) {
        rig.activeNotes = rig.activeNotes.filter(n => n !== note);
        const hitX = note.x, hitY = note.y;
        note.parent && note.parent.removeChild(note);
        this._dodgeHits = (this._dodgeHits || 0) + 1;
        rig.hits = (rig.hits || 0) + 1;

        const grade = diff < HIT_WINDOW * 0.35 ? "GENIAL" : "REGULAR";
        const color = grade === "GENIAL" ? "#ffd933" : "#99d9ff";
        this._showDodgeFeedback(grade, color);
        AudioManager.playSe({ name: grade === "GENIAL" ? "hitsound" : "okhitsound", volume: 90, pitch: 100, pan: 0 });
        if (typeof BattleFrontStage !== "undefined") {
            BattleFrontStage.dodgeLeanPaul(note.side, this._dodgeTargetActor);
        }
        this._pulseDodgeCenter(rig);
        if (typeof BattleFeel !== "undefined") {
            BattleFeel.spawnHitBurst(this._dodgeContainer, hitX, hitY, color, 20);
        }
        this._bumpDodgeCombo();
    };

    // "note" puede venir null (fallo por no encontrar ninguna nota que
    // conectase con la tecla pulsada, dentro del margen de gracia) o el
    // objeto Sprite_DodgeNote que se quedó sin atender — en ese caso trae
    // note.lane, para que quien escuche onMiss (BattleFlowHook.js) sepa de
    // qué enemigo era el golpe fallado si quiere repartir el daño distinto
    // por carril.
    Scene_Battle.prototype._registerDodgeMiss = function (note) {
        let activeRig = this._dodgeRigs && this._dodgeRigs[this._dodgeActiveRigIndex];
        if (!note && activeRig) {
            const songTime = this._dodgeSongTime();
            let nearest = null;
            let nearestDiff = Infinity;
            for (const candidate of activeRig.activeNotes) {
                const diff = Math.abs(candidate.targetTime - songTime);
                if (diff < nearestDiff && diff <= HIT_WINDOW) {
                    nearest = candidate;
                    nearestDiff = diff;
                }
            }
            note = nearest;
            if (note) activeRig.activeNotes = activeRig.activeNotes.filter(candidate => candidate !== note);
        }
        if (note) {
            if (typeof BattleFeel !== "undefined" && BattleFeel.spawnNoteDissolve) {
                BattleFeel.spawnNoteDissolve(this._dodgeContainer, note);
            }
            note.parent && note.parent.removeChild(note);
        }
        this._showDodgeFeedback("FALLO", "#ff4d4d");
        this._resetDodgeCombo();
        const now = performance.now();
        if (now < (this._dodgeDamageInvulnerableUntil || 0)) return;

        this._dodgeDamageInvulnerableUntil = now + DODGE_INVULNERABILITY_MS;
        AudioManager.playSe({ name: "guitarcrush", volume: 90, pitch: 100, pan: 0 });
        if (typeof BattleFrontStage !== "undefined") {
            BattleFrontStage.hitFlashPaul(this._dodgeTargetActor);
        }
        if (typeof BattleFeel !== "undefined") {
            BattleFeel.flashScreen("#ff1a1a", 0.4, 13); // 0.22s a 60fps — sin shake, según feedback
        }
        // El daño se aplica al instante. Tras recibirlo, los fallos durante
        // medio segundo siguen contando como fallos, pero no vuelven a quitar vida.
        activeRig = this._dodgeRigs && this._dodgeRigs[this._dodgeActiveRigIndex];
        const missLane = note && note.lane ? note.lane : (activeRig ? activeRig.id : undefined);
        if (this._dodgeOnMiss) this._dodgeOnMiss(missLane);
    };

    Scene_Battle.prototype._bumpDodgeCombo = function () {
        this._dodgeComboCount++;
        if (this._dodgeComboCount < 2) return;
        const bmp = this._dodgeComboLabel.bitmap;
        bmp.clear();
        bmp.fontSize = Math.round(34);
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = "#ffd94d";
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 6;
        bmp.drawText(`Combo x${this._dodgeComboCount}`, 0, 0, bmp.width, 50, "center");
        this._dodgeComboLabel.scale.set(1.4, 1.4);
        this._dodgeComboLabel.opacity = 255;
        this._dodgeComboPopTimer = 0;
    };

    Scene_Battle.prototype._resetDodgeCombo = function () {
        this._dodgeComboCount = 0;
        this._dodgeComboFadeTimer = 0;
        this._dodgeComboFading = true;
    };

    Scene_Battle.prototype._updateDodgeComboLabel = function () {
        if (!this._dodgeComboLabel) return;
        // Pop de escala al aparecer (ease-out hacia 1.0 en 0.12s ≈ 7f)
        if (this._dodgeComboPopTimer !== undefined && this._dodgeComboPopTimer !== null) {
            this._dodgeComboPopTimer++;
            const dur = 7;
            const p = Math.min(this._dodgeComboPopTimer / dur, 1.0);
            const eased = 1 - Math.pow(1 - p, 2);
            const s = 1.4 - 0.4 * eased;
            this._dodgeComboLabel.scale.set(s, s);
            if (p >= 1.0) this._dodgeComboPopTimer = null;
        }
        // Fundido al resetear (0.15s ≈ 9f)
        if (this._dodgeComboFading) {
            this._dodgeComboFadeTimer++;
            const dur = 9;
            const p = Math.min(this._dodgeComboFadeTimer / dur, 1.0);
            this._dodgeComboLabel.opacity = Math.round(255 * (1 - p));
            if (p >= 1.0) this._dodgeComboFading = false;
        }
    };

    Scene_Battle.prototype._showDodgeFeedback = function (text, color) {
        const bmp = this._dodgeFeedback.bitmap;
        bmp.clear();
        bmp.textColor = color;
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 6;
        bmp.fontSize = Math.round(32);
        bmp.fontFace = CustomFont.FAMILY;
        bmp.drawText(typeof PaulLanguage !== "undefined" ? PaulLanguage.text(text) : text, 0, 0, bmp.width, bmp.height, "center");
        this._dodgeFeedback.opacity = 255;
        // Tween simple de desvanecido; para algo más elaborado usa un plugin
        // de tweening o interpola manualmente en _updateDodgePhase().
        this._dodgeFeedbackFadeAt = performance.now() + 400;
    };

    Scene_Battle.prototype._showDodgeBanner = function () {
        const bmp = this._dodgeBanner.bitmap;
        bmp.clear();
        bmp.textColor = "#ffe633";
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 8;
        bmp.fontSize = Math.round(48);
        bmp.fontFace = CustomFont.FAMILY;
        bmp.drawText(typeof PaulLanguage !== "undefined" ? PaulLanguage.text("¡HORA DE ESQUIVAR!") : "¡HORA DE ESQUIVAR!", 0, 0, bmp.width, bmp.height, "center");
        this._dodgeBanner.opacity = 255;
        this._dodgeBanner.scale.set(1.0, 1.0);
        this._dodgeBanner.y = this._dodgeBannerBaseY;
        this._dodgeBannerFading = false;
        this._dodgeBannerHideTimer = null;
        this._dodgeBannerFadeAt = performance.now() + 2000; // visible 2s antes de desaparecer
    };

    // Efecto vistoso de salida: en vez de un fundido plano, el banner da un
    // pequeño golpe de escala hacia arriba (overshoot) mientras se desvanece
    // y sube un poco, como un "pop" de salida — ease-in para que acelere
    // hacia el final y no se sienta lento.
    const DODGE_BANNER_HIDE_FRAMES = 16; // ~0.27s a 60fps
    const DODGE_BANNER_HIDE_SCALE = 1.45;
    const DODGE_BANNER_HIDE_RISE = 22; // px que sube mientras se desvanece

    Scene_Battle.prototype._updateDodgeBanner = function () {
        if (!this._dodgeBanner) return;

        if (!this._dodgeBannerFading) {
            if (this._dodgeBannerFadeAt !== null && this._dodgeBannerFadeAt !== undefined && performance.now() >= this._dodgeBannerFadeAt) {
                this._dodgeBannerFading = true;
                this._dodgeBannerHideTimer = 0;
                this._dodgeBannerFadeAt = null;
            }
            return;
        }

        this._dodgeBannerHideTimer++;
        const p = Math.min(this._dodgeBannerHideTimer / DODGE_BANNER_HIDE_FRAMES, 1.0);
        const eased = p * p; // ease-in: empieza suave, acelera hacia el final
        this._dodgeBanner.opacity = Math.round(255 * (1 - eased));
        const s = 1.0 + (DODGE_BANNER_HIDE_SCALE - 1.0) * eased;
        this._dodgeBanner.scale.set(s, s);
        this._dodgeBanner.y = this._dodgeBannerBaseY - DODGE_BANNER_HIDE_RISE * eased;

        if (p >= 1.0) {
            this._dodgeBannerFading = false;
        }
    };

    Scene_Battle.prototype._endDodgePhase = function () {
        this._dodgeActive = false;
        this._destroyDodgeRigs();
        this._dodgeContainer.visible = false;

        $gameSystem._dodgePhaseResult = {
            hits: this._dodgeHits,
            total: this._dodgeTotal,
            received: this._dodgeTotal - this._dodgeHits
        };
        $gameSwitches.setValue(DodgePhase.RESULT_SWITCH_ID, true);
    };

    // Corte forzado — equivalente a force_end()
    Scene_Battle.prototype.forceEndDodgePhase = function () {
        if (!this._dodgeActive) return;
        this._dodgeActive = false;
        this._destroyDodgeRigs();
        this._dodgeContainer.visible = false;
    };
})();

//=============================================================================
// Sección: BattleFlowHook
//=============================================================================

var BattleFlowHook = BattleFlowHook || {};

(() => {
    "use strict";

    const pluginName = "DreamlinkRhythm";
    const params = PluginManager.parameters(pluginName);
    const COMBO_MIN = Number(params.comboMinMultiplier || 0.5);
    const COMBO_MAX = Number(params.comboMaxMultiplier || 1.5);
    const DODGE_MIN = Number(params.dodgeMinMultiplier || 0.3);
    const DODGE_MAX = Number(params.dodgeMaxMultiplier || 1.6);

    // El ataque normal siempre usa el patrón clásico. Las habilidades de
    // Paul declaran su patrón con <PaulRhythm: charged|flurry|feint|steady>.
    BattleFlowHook.rhythmPatternForAction = function(action) {
        if (!action || !action.subject() || !action.subject().isActor()) return null;
        if (action.isAttack()) return "classic";
        const item = action.item();
        return item && item.meta && item.meta.PaulRhythm
            ? String(item.meta.PaulRhythm).trim().toLowerCase()
            : null;
    };

    BattleFlowHook.hasRhythmComboGear = function(actor) {
        return !!(actor && actor.equips && actor.equips().some(item =>
            item && item.meta && Object.prototype.hasOwnProperty.call(item.meta, "RhythmComboDamage")
        ));
    };

    BattleFlowHook.rhythmComboDamageMultiplier = function(actor) {
        if (!BattleFlowHook.hasRhythmComboGear(actor)) return 1;
        const streak = Math.max(0, Number(actor._rhythmComboStreak || 0));
        return 1 + Math.min(streak, 10) * 0.05;
    };

    //-------------------------------------------------------------------------
    // NO tocamos startAction(). BattleManager.processTurn() llama a
    // startAction() y justo después, en la misma función y de forma síncrona,
    // a subject.removeCurrentAction() — si startAction() se queda "a medias"
    // esperando de forma asíncrona a que acabe un minijuego antes de terminar
    // de montar this._action/this._targets, el motor sigue adelante creyendo
    // que la acción ya está lista, y el siguiente frame vuelve a procesar el
    // turno con el sujeto ya sin acciones pendientes -> estado corrupto
    // ("Cannot read property 'clamp' of undefined" en pruebas anteriores).
    //
    // La solución es pausar en updateAction() en su lugar: ahí this._action y
    // this._targets YA están montados correctamente por el startAction()
    // original sin modificar, así que interrumpir uno o varios frames antes
    // de dejarle seguir (this._targets.shift() + invokeAction) es seguro.
    // Esto también es justo el punto en que, para el jugador, ya se
    // seleccionó el objetivo y las ventanas de selección ya se cerraron
    // (BattleManager no llega aquí hasta que la acción está confirmada del
    // todo) — así que el combo se juega exactamente cuando se pidió.
    //-------------------------------------------------------------------------
    const _BattleManager_startAction = BattleManager.startAction;
    BattleManager.startAction = function () {
        _BattleManager_startAction.call(this); // nunca nos saltamos el original
        this._rhythmAlreadyPlayedForThisAction = false;
        this._gameOverFromDodge = false;
    };

    const _BattleManager_startBattle = BattleManager.startBattle;
    BattleManager.startBattle = function() {
        _BattleManager_startBattle.call(this);
        for (const actor of $gameParty.battleMembers()) actor._rhythmComboStreak = 0;
    };

    BattleFlowHook._checkImmediatePartyDefeat = function(battleManager, scene, fromDodge) {
        if (!$gameParty.isAllDead() || battleManager._phase === "battleEnd") return false;
        const ended = battleManager.checkBattleEnd();
        if (!ended || battleManager._phase !== "battleEnd") return false;
        if (fromDodge) {
            battleManager._gameOverFromDodge = true;
            battleManager._waitingForDodgePhase = false;
            if (scene && scene._dodgeActive && scene.forceEndDodgePhase) {
                scene.forceEndDodgePhase();
            }
        }
        return true;
    };

    const _BattleManager_updateAction = BattleManager.updateAction;
    BattleManager.updateAction = function () {
        if (this._waitingForDodgePhase || this._waitingForComboPhase) return;

        const subject = this._subject;
        const action = this._action;

        const actorRhythmPattern = subject && subject.isActor()
            ? BattleFlowHook.rhythmPatternForAction(action)
            : null;
        if (subject && action && (action.isAttack() || actorRhythmPattern) && !this._rhythmAlreadyPlayedForThisAction) {
            this._rhythmAlreadyPlayedForThisAction = true;

            if (subject.isEnemy()) {
                const aliveEnemies = $gameTroop.aliveMembers();
                const partner = aliveEnemies.length >= 2
                    ? BattleFlowHook._pickGroupPartner(subject, aliveEnemies)
                    : null;

                if (partner) {
                    BattleFlowHook._startGroupDodge(this, subject, partner, _BattleManager_updateAction);
                } else {
                    BattleFlowHook._startSoloDodge(this, subject, _BattleManager_updateAction);
                }
                return;
            }

            if (subject.isActor()) {
                this._waitingForComboPhase = true;
                // this._targets ya está montado en este punto (ver la nota
                // larga arriba) — this._targets[0] es el enemigo que el
                // jugador realmente seleccionó como objetivo. Se lo pasamos
                // a ComboPhase para que la sacudida de golpe (punchEnemy)
                // caiga sobre ESE enemigo en combates contra 2+, no siempre
                // sobre el mismo por defecto.
                const targetEnemy = this._targets && this._targets[0];
                ComboPhase.start((hits, total, result) => {
                    const pattern = result && result.pattern;
                    const isClassic = !pattern || pattern.id === "classic";
                    const rate = total > 0 ? (isClassic
                        ? hits / total
                        : Math.min(1, (hits + (result ? result.perfectHits : 0) * 0.2) / (total * 1.2))) : 0;
                    // Cada patrón ofrece un perfil propio: el cargado arriesga
                    // más por un techo alto; la ráfaga daña menos por nota;
                    // la finta paga bien si se clava y el ritmo constante es
                    // la opción fiable sin premio de estado alterado.
                    const min = !isClassic && pattern.min !== undefined ? pattern.min : COMBO_MIN;
                    const max = !isClassic && pattern.max !== undefined ? pattern.max : COMBO_MAX;
                    const accuracyMultiplier = min + (max - min) * rate;
                    const gearMultiplier = BattleFlowHook.rhythmComboDamageMultiplier(subject);
                    $gameTemp._comboDamageMultiplier = accuracyMultiplier * gearMultiplier;

                    let bonusState = null;
                    if (!isClassic && pattern && result.perfectHits === total) {
                        if (pattern.id === "charged") bonusState = { id: 13, chance: 1.0 };
                        if (pattern.id === "flurry") bonusState = { id: 5, chance: 0.35 };
                        if (pattern.id === "feint") bonusState = { id: 13, chance: 0.65 };
                    }
                    $gameTemp._comboBonusState = bonusState;
                    this._waitingForComboPhase = false;
                    _BattleManager_updateAction.call(this); // seguimos con normalidad
                }, targetEnemy, actorRhythmPattern);
                return;
            }
        }

        _BattleManager_updateAction.call(this);
    };

    // DodgePhase termina llamando a Scene_Battle._endDodgePhase(), que a su
    // vez pone _dodgeActive = false. Vigilamos ese cambio con un pequeño
    // sondeo por frame en vez de modificar DodgePhase.js más de la cuenta.
    BattleFlowHook._awaitDodgeResult = function (bm, callback) {
        const scene = SceneManager._scene;
        const check = () => {
            if (!scene._dodgeActive && scene._dodgeHits !== undefined) {
                if (bm._gameOverFromDodge) {
                    bm._gameOverFromDodge = false;
                    return;
                }
                const result = {
                    hits: scene._dodgeHits,
                    total: scene._dodgeTotal || 0
                };
                callback(result);
            } else {
                requestAnimationFrame(check);
            }
        };
        requestAnimationFrame(check);
    };

    //-------------------------------------------------------------------------
    // Esquiva de UN enemigo — el flujo de toda la vida, carril único.
    //-------------------------------------------------------------------------
    BattleFlowHook._startSoloDodge = function (bm, subject, resumeFn) {
        bm._waitingForDodgePhase = true;
        const action = bm._action;
        const chart = BattleFlowHook.chartForEnemy(subject);
        const scene = SceneManager._scene;
        const target = (bm._targets || []).find(actor => actor && actor.isActor && actor.isActor() && actor.isAlive())
            || $gameParty.randomTarget()
            || $gameParty.leader();
        scene._dodgeTargetActor = target;
        // Foto del daño "normal" de la fórmula, tomada UNA vez antes de
        // empezar (sin ningún multiplicador todavía aplicado). Se reparte
        // entre las notas de esta ventana; cada fallo descuenta su parte AL
        // INSTANTE, no todo junto al final.
        const baseDamage = Math.max(0, action.makeDamageValue(target, false));

        DodgePhase.start(chart, () => {
            const total = scene._dodgeTotal || 1;
            const dmgPerMiss = Math.max(1, Math.round(baseDamage / total));
            if (target) {
                target.gainHp(-dmgPerMiss);
                if (scene._paulGauge) scene._paulGauge.visible = true; // por si acaso
                BattleFlowHook._checkImmediatePartyDefeat(bm, scene, true);
            }
        });

        BattleFlowHook._awaitDodgeResult(bm, () => {
            if (bm._gameOverFromDodge) {
                bm._gameOverFromDodge = false;
                return;
            }
            // El daño real ya se aplicó nota a nota mientras corría la fase
            // (arriba). El golpe "oficial" que resuelve MZ al final no debe
            // sumar nada más encima — de ahí el 0.
            $gameTemp._dodgeDamageMultiplier = 0;
            BattleFlowHook._suppressNextNoDamageMsg = true;
            scene._dodgeTargetActor = null;
            bm._waitingForDodgePhase = false;
            resumeFn.call(bm);
        });
    };

    //-------------------------------------------------------------------------
    // De entre los enemigos vivos, coge a los DOS PRIMEROS por orden del
    // troop (según viven van cayendo, así que si hay 5 y mueren 2, los dos
    // primeros pasan a ser otro par — se recalcula cada vez, no se fija una
    // sola vez al empezar el combate). Si "subject" es uno de esos dos,
    // devuelve el otro (con quien se agrupa el ataque en un único evento).
    // Si "subject" es un tercer enemigo o más (rareza con 3+ vivos a la
    // vez), no se agrupa — ese sigue con SU esquiva individual de toda la
    // vida, sin tocarlo, hasta que le toque ser uno de los dos primeros.
    //-------------------------------------------------------------------------
    BattleFlowHook._pickGroupPartner = function (subject, aliveEnemies) {
        const firstTwo = aliveEnemies.slice(0, 2);
        if (!firstTwo.includes(subject)) return null;
        const partner = firstTwo.find(e => e !== subject);
        if (!partner) return null;
        const partnerAction = partner.currentAction();
        // Si el otro no tiene un ataque físico en cola (raro en este
        // proyecto, todo pasa por Atacar, pero por seguridad), no agrupamos
        // — "subject" hace su esquiva individual como si estuviera solo.
        if (!partnerAction || !partnerAction.isAttack()) return null;
        return partner;
    };

    //-------------------------------------------------------------------------
    // Ataque combinado de 2 enemigos a la vez: un único DodgePhase de 2
    // carriles ("enem1" = el primero de los dos por orden de troop, "enem2"
    // = el segundo — mismo orden con el que se etiquetan las notas en el
    // chart Multi). El enemigo que NO es el subject actual del motor no pasa
    // por su propio startAction/invokeAction — le quitamos su acción de la
    // cola ahora mismo para que el motor salte su turno en silencio más
    // adelante, y su daño se aplica aquí, nota a nota, exactamente igual que
    // el del subject.
    //-------------------------------------------------------------------------
    BattleFlowHook._startGroupDodge = function (bm, enemyA, enemyB, resumeFn) {
        bm._waitingForDodgePhase = true;
        const scene = SceneManager._scene;
        const target = (bm._targets || []).find(actor => actor && actor.isActor && actor.isActor() && actor.isAlive())
            || $gameParty.randomTarget()
            || $gameParty.leader();
        scene._dodgeTargetActor = target;
        const actionA = bm._action;
        const actionB = enemyB.currentAction();

        const baseDamageA = Math.max(0, actionA.makeDamageValue(target, false));
        const baseDamageB = Math.max(0, actionB.makeDamageValue(target, false));

        enemyB.removeCurrentAction();

        const chart = BattleFlowHook.chartForGroup();

        DodgePhase.start(chart, (lane) => {
            const rig = (scene._dodgeRigs || []).find(r => r.id === lane);
            const total = (rig && rig.total) || 1;
            const baseDamage = lane === "enem2" ? baseDamageB : baseDamageA;
            const dmgPerMiss = Math.max(1, Math.round(baseDamage / total));
            if (target) {
                target.gainHp(-dmgPerMiss);
                if (scene._paulGauge) scene._paulGauge.visible = true;
                BattleFlowHook._checkImmediatePartyDefeat(bm, scene, true);
            }
        });

        BattleFlowHook._awaitDodgeResult(bm, () => {
            if (bm._gameOverFromDodge) {
                bm._gameOverFromDodge = false;
                return;
            }
            // Solo enemyA (el subject actual) pasa por la resolución
            // "oficial" de MZ, así que solo hace falta suprimir SU golpe a
            // 0 — enemyB nunca ejecuta la suya (la saltamos arriba), no hay
            // un segundo golpe oficial que silenciar.
            $gameTemp._dodgeDamageMultiplier = 0;
            BattleFlowHook._suppressNextNoDamageMsg = true;
            scene._dodgeTargetActor = null;
            bm._waitingForDodgePhase = false;
            resumeFn.call(bm);
        });
    };

    //-------------------------------------------------------------------------
    // Tras esquivar, el golpe "oficial" siempre se resuelve a 0 de daño (el
    // daño real ya se fue aplicando nota a nota durante la fase). El log de
    // batalla por defecto mostraría igualmente "Paul no recibió daño!" para
    // ese golpe, lo cual es engañoso (si hubo fallos, SÍ recibió daño, solo
    // que ya se mostró/aplicó antes). Nos comemos SOLO esa línea concreta,
    // una vez, justo después de una fase de esquivar.
    //-------------------------------------------------------------------------
    const _Window_BattleLog_displayHpDamage = Window_BattleLog.prototype.displayHpDamage;
    Window_BattleLog.prototype.displayHpDamage = function (target) {
        const result = target.result();
        if (
            BattleFlowHook._suppressNextNoDamageMsg &&
            result.hpAffected &&
            result.hpDamage === 0
        ) {
            BattleFlowHook._suppressNextNoDamageMsg = false;
            return;
        }
        _Window_BattleLog_displayHpDamage.call(this, target);
    };

    //-------------------------------------------------------------------------
    // Multiplicadores de daño: se consumen una sola vez cada uno, en el
    // makeDamageValue del golpe que corresponde (ataque del actor o del
    // enemigo). No hay ningún otro camino de daño físico sin pasar por aquí.
    //-------------------------------------------------------------------------
    const _Game_Action_makeDamageValue = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        let value = _Game_Action_makeDamageValue.call(this, target, critical);

        const rhythmPattern = BattleFlowHook.rhythmPatternForAction(this);
        if (
            rhythmPattern &&
            $gameTemp._comboDamageMultiplier !== undefined &&
            $gameTemp._comboDamageMultiplier !== null
        ) {
            value = Math.round(value * $gameTemp._comboDamageMultiplier);
            $gameTemp._comboDamageMultiplier = null; // se consume una sola vez
        }

        if (
            this.isAttack() &&
            this.subject().isEnemy() &&
            target.isActor() &&
            $gameTemp._dodgeDamageMultiplier !== undefined &&
            $gameTemp._dodgeDamageMultiplier !== null
        ) {
            value = Math.round(value * $gameTemp._dodgeDamageMultiplier);
            $gameTemp._dodgeDamageMultiplier = null; // se consume una sola vez
        }

        return value;
    };

    // El estado alterado es el premio por ejecutar el patrón a la perfección.
    // Se añade al resultado de la acción para que el registro estándar muestre
    // su mensaje localizado y se respeten las resistencias del enemigo.
    const _Game_Action_apply = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function(target) {
        const isComboAttack = !!BattleFlowHook.rhythmPatternForAction(this);
        const bonusState = isComboAttack
            ? $gameTemp._comboBonusState
            : null;
        if (bonusState) $gameTemp._comboBonusState = null;
        _Game_Action_apply.call(this, target);
        if (isComboAttack && target && target.isEnemy && target.isEnemy() &&
            target.result && target.result().isHit() && target.result().hpDamage > 0 &&
            typeof BattleFrontStage !== "undefined" && BattleFrontStage.showDamageNumber) {
            BattleFrontStage.showDamageNumber(target, target.result().hpDamage);
        }
        // Si el ataque falla, makeDamageValue no llega a consumirse.
        // Limpiamos igualmente el bono para que no pase al siguiente turno.
        if (isComboAttack) $gameTemp._comboDamageMultiplier = null;
        if (
            bonusState &&
            target.isAlive() &&
            target.result().isHit() &&
            Math.random() < bonusState.chance &&
            target.isStateAddable(bonusState.id)
        ) {
            target.addState(bonusState.id);
            this.makeSuccess(target);
        }
        if (target && target.isActor && target.isActor()) {
            BattleFlowHook._checkImmediatePartyDefeat(BattleManager, SceneManager._scene, false);
        }
    };

    const _BattleManager_endAction = BattleManager.endAction;
    BattleManager.endAction = function() {
        _BattleManager_endAction.call(this);
        $gameTemp._comboDamageMultiplier = null;
        $gameTemp._comboBonusState = null;
    };

    //-------------------------------------------------------------------------
    // Notetag <song: NOMBRE> en un enemigo -> carga charts/NOMBRE.txt y pone
    // audio/bgm/NOMBRE.ogg como música de batalla, las dos cosas con una sola
    // línea en la base de datos. Se dispara al arrancar Scene_Battle, antes
    // de que el chart haga falta.
    //-------------------------------------------------------------------------
    const _Scene_Battle_start = Scene_Battle.prototype.start;
    Scene_Battle.prototype.start = function () {
        _Scene_Battle_start.call(this);
        BattleFlowHook._setupSongForTroop();
    };

    BattleFlowHook._setupSongForTroop = function () {
        // Una música puesta por comando de plugin manda sobre <song:>
        const commandSong = (typeof BattleProfiles !== "undefined") && BattleProfiles.commandOverridesSong();
        for (const member of (commandSong ? [] : $gameTroop.members())) {
            const data = member.enemy();
            if (data && data.meta && data.meta.song) {
                const name = data.meta.song.trim();
                SongChartManager.load(name);
                AudioManager.playBgm({ name: name, volume: 45, pitch: 100, pan: 0 });
                BattleFlowHook._activeSongName = name;
                if ($gameTroop.members().length >= 2) {
                    // Chart de 2 carriles para cuando el combate tenga varios
                    // enemigos — mismo audio, archivo de chart distinto
                    // (convención de nombre: NOMBREMulti.txt, junto al
                    // NOMBRE.txt normal en la misma carpeta charts/).
                    SongChartManager.load(name + "Multi");
                }
                return;
            }
        }
        // Sin <song:> en el grupo: ¿hay una música de perfil con chart?
        const profileSong = (typeof BattleProfiles !== "undefined") ? BattleProfiles.songName() : null;
        if (profileSong) {
            SongChartManager.load(profileSong);
            if ($gameTroop.members().length >= 2) SongChartManager.load(profileSong + "Multi");
            BattleFlowHook._activeSongName = profileSong;
            return;
        }
        BattleFlowHook._activeSongName = null;
    };

    //-------------------------------------------------------------------------
    // Genera (o lee de notetag) el chart de esquivar para un enemigo
    //-------------------------------------------------------------------------
    BattleFlowHook.chartForEnemy = function (gameEnemy) {
        const data = gameEnemy.enemy();

        // 1) <song: NOMBRE> -> charts/NOMBRE.txt (vía SongChartManager)
        const commandSong = (typeof BattleProfiles !== "undefined") && BattleProfiles.commandOverridesSong();
        let songName = (!commandSong && data && data.meta && data.meta.song) ? data.meta.song.trim() : null;
        if (!songName && (commandSong || !(data && data.meta && data.meta.dodgeChart)) && typeof BattleProfiles !== "undefined") {
            songName = BattleProfiles.songName(); // música elegida en un perfil o comando
        }
        if (songName) {
            const name = songName;
            if (SongChartManager.isReady(name)) {
                const chart = SongChartManager.chart(name);
                if (chart.length > 0) return chart;
            } else {
                console.warn(`BattleFlowHook: el chart de "${name}" todavía no ha cargado (status: ${SongChartManager.status(name)}), uso patrón de emergencia por esta vez.`);
            }
        }

        // 2) <dodgeChart>JSON</dodgeChart> -> chart inline, para casos sueltos
        if (data && data.meta && data.meta.dodgeChart) {
            try {
                return JSON.parse(data.meta.dodgeChart);
            } catch (e) {
                console.warn("BattleFlowHook: <dodgeChart> con JSON inválido, uso patrón de emergencia.", e);
            }
        }

        // 3) Nada configurado -> patrón cuantizado al beat, de emergencia
        return BattleFlowHook._fallbackChart();
    };

    //-------------------------------------------------------------------------
    // Chart de 2 carriles para el ataque combinado de los 2 primeros
    // enemigos vivos. Usa el chart Multi precargado en _setupSongForTroop
    // (convención de nombre: NOMBREMulti.txt, junto al NOMBRE.txt normal).
    //-------------------------------------------------------------------------
    BattleFlowHook.chartForGroup = function () {
        const baseName = BattleFlowHook._activeSongName;
        if (baseName) {
            const multiName = baseName + "Multi";
            if (SongChartManager.isReady(multiName)) {
                const chart = SongChartManager.chart(multiName);
                if (chart.length > 0) return chart;
            } else {
                console.warn(`BattleFlowHook: el chart multi "${multiName}" todavía no ha cargado (status: ${SongChartManager.status(multiName)}), uso patrón de emergencia por esta vez.`);
            }
        }
        // Sin chart Multi disponible -> patrón de emergencia por carril (dos
        // patrones cuantizados al beat, cada uno etiquetado a su carril). No
        // es un chart pensado a mano como el resto, solo una red de
        // seguridad para que el combate no se rompa si falta el archivo.
        const chartA = BattleFlowHook._fallbackChart().map(n => Object.assign({}, n, { lane: "enem1" }));
        const chartB = BattleFlowHook._fallbackChart().map(n => Object.assign({}, n, { lane: "enem2" }));
        return chartA.concat(chartB);
    };

    // Solo se usa si por lo que sea DodgeChartData.js no está activo — un
    // patrón cuantizado al beat (no aleatorio suelto) como red de seguridad.
    BattleFlowHook._fallbackChart = function () {
        const BPM = 166.8;
        const beat = 60.0 / BPM;
        const noteCount = 4 + Math.floor(Math.random() * 3); // 4 a 6 notas
        const subdivisions = [1.0, 0.5, 1.0, 0.5, 1.5, 1.0]; // negra/corchea alternadas
        const chart = [];
        let t = beat * 2; // dos beats de margen antes de la primera nota
        for (let i = 0; i < noteCount; i++) {
            const side = Math.random() < 0.5 ? "izq" : "der";
            chart.push({ time: t, key: side, side: side });
            t += beat * subdivisions[i % subdivisions.length];
        }
        return chart;
    };
})();

//=============================================================================
// Sección: BattleFeel
//=============================================================================

var BattleFeel = BattleFeel || {};

(() => {
    "use strict";

    // (El hit-stop se probó y se quitó — con la duración corta necesaria
    // para no romper el ritmo, era tan sutil que se sentía como lag en vez
    // de como un golpe con peso. Si en algún momento se quiere retomar con
    // otro enfoque, este era el sitio.)

    // El original sacude MÁS fuerte al FALLAR (trauma 0.35) que al acertar
    // (0.15 perfecto / 0.08 regular) — recibir el golpe pesa más que darlo.
    BattleFeel.shakeForGrade = function (grade) {
        const scene = SceneManager._scene;
        
        // Si el jugador está atacando, evitamos el shake en la primera nota
        if (scene && scene._comboActive) {
            if (!scene._firstComboNoteShaken) {
                scene._firstComboNoteShaken = true;
                return; // Ignora el screenshake esta vez
            }
        }

        if (grade === "GENIAL" || grade === "PERFECTO") {
            $gameScreen.startShake(7, 9, 14);
        } else if (grade === "REGULAR") {
            $gameScreen.startShake(3, 6, 8);
        } else if (grade === "FALLO") {
            $gameScreen.startShake(14, 12, 20);
        }
    };

    //-------------------------------------------------------------------------
    // Destello de pantalla a color completo — blanco en aciertos, rojo al
    // fallar/recibir un golpe. Calcado de _flash_screen() del original.
    //-------------------------------------------------------------------------
    const _Scene_Battle_createDisplayObjects = Scene_Battle.prototype.createDisplayObjects;
    Scene_Battle.prototype.createDisplayObjects = function () {
        _Scene_Battle_createDisplayObjects.call(this);
        this._feelFlash = new Sprite(new Bitmap(Graphics.width, Graphics.height));
        this._feelFlash.bitmap.fillRect(0, 0, Graphics.width, Graphics.height, "#ffffff");
        this._feelFlash.opacity = 0;
        this.addChild(this._feelFlash);
        this._feelFlashColor = "#ffffff";
        this._feelFlashPeak = 0;
        this._feelFlashTimer = 0;
        this._feelFlashDuration = 1;
    };

    BattleFeel.flashScreen = function (colorHex, peakAlpha, frames) {
        const scene = SceneManager._scene;
        if (!scene || !scene._feelFlash) return;
        if (scene._feelFlashColor !== colorHex) {
            scene._feelFlash.bitmap.clear();
            scene._feelFlash.bitmap.fillRect(0, 0, Graphics.width, Graphics.height, colorHex);
            scene._feelFlashColor = colorHex;
        }
        scene._feelFlash.opacity = Math.round(peakAlpha * 255);
        scene._feelFlashPeak = peakAlpha;
        scene._feelFlashTimer = 0;
        scene._feelFlashDuration = Math.max(1, frames);
    };

    const _Scene_Battle_update0 = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _Scene_Battle_update0.call(this);
        if (this._feelFlash && this._feelFlash.opacity > 0) {
            this._feelFlashTimer++;
            const p = Math.min(this._feelFlashTimer / this._feelFlashDuration, 1.0);
            this._feelFlash.opacity = Math.round(this._feelFlashPeak * 255 * (1 - p));
        }
    };

    //-------------------------------------------------------------------------
    // Ráfaga de impacto en píxeles — estrella de cuadraditos que sale del
    // centro hacia afuera, con transparencia escalonada (no degradado suave)
    // y núcleo blanco que se apaga rápido. Calcado de fx/hit_burst.gd.
    //-------------------------------------------------------------------------
    function Sprite_HitBurst() {
        this.initialize(...arguments);
    }
    Sprite_HitBurst.prototype = Object.create(Sprite.prototype);
    Sprite_HitBurst.prototype.constructor = Sprite_HitBurst;

    const BURST_PIXEL = 4;
    const BURST_FADE_STEPS = 4;
    const BURST_RAYS = 8;
    const BURST_DURATION = 17; // ~0.28s a 60fps

    Sprite_HitBurst.prototype.initialize = function (colorHex, radius) {
        Sprite.prototype.initialize.call(this);
        this._colorHex = colorHex;
        this._radius = radius || 24;
        this._frame = 0;
        const size = (this._radius * 1.6 + 40) * 2;
        this.bitmap = new Bitmap(size, size);
        this.anchor.set(0.5, 0.5);
        this._redraw();
    };

    Sprite_HitBurst.prototype._snap = function (v) {
        return Math.round(v / BURST_PIXEL) * BURST_PIXEL;
    };

    Sprite_HitBurst.prototype._steppedAlpha = function (a) {
        a = Math.max(0, Math.min(1, a));
        return Math.ceil(a * BURST_FADE_STEPS) / BURST_FADE_STEPS;
    };

    Sprite_HitBurst.prototype._drawPixel = function (cx, cy, px, py, size, alpha) {
        if (alpha <= 0) return;
        const s = this._snap(Math.max(size, BURST_PIXEL));
        const x = this._snap(cx + px - s / 2);
        const y = this._snap(cy + py - s / 2);
        this.bitmap.context.globalAlpha = alpha;
        this.bitmap.context.fillStyle = this._colorHex;
        this.bitmap.context.fillRect(x, y, s, s);
        this.bitmap.context.globalAlpha = 1;
    };

    Sprite_HitBurst.prototype._redraw = function () {
        const bmp = this.bitmap;
        bmp.clear();
        const progress = this._frame / BURST_DURATION;
        const fade = 1 - progress;
        if (fade <= 0) return;

        const cx = bmp.width / 2, cy = bmp.height / 2;
        const r = this._radius * (0.4 + progress * 1.2);
        const a = this._steppedAlpha(fade);

        for (let i = 0; i < BURST_RAYS; i++) {
            const ang = (Math.PI * 2 / BURST_RAYS) * i;
            const dx = Math.cos(ang), dy = Math.sin(ang);
            const tipSize = BURST_PIXEL * 2.5 * (0.5 + fade * 0.5);
            this._drawPixel(cx, cy, dx * r, dy * r, tipSize, a * 0.9);
            this._drawPixel(cx, cy, dx * r * 0.5, dy * r * 0.5, BURST_PIXEL * 1.5, a * 0.6);
        }

        const coreFade = Math.max(0, Math.min(1, 1 - progress * 2.2));
        if (coreFade > 0) {
            const coreA = this._steppedAlpha(coreFade);
            this._drawPixel(cx, cy, 0, 0, this._radius * 0.5, coreA * 0.95);
        }
        bmp._baseTexture.update();
    };

    Sprite_HitBurst.prototype.update = function () {
        Sprite.prototype.update.call(this);
        this._frame++;
        if (this._frame > BURST_DURATION) {
            this.parent && this.parent.removeChild(this);
            return;
        }
        this._redraw();
    };

    BattleFeel.spawnHitBurst = function (container, x, y, colorHex, radius) {
        if (!container) return;
        const burst = new Sprite_HitBurst(colorHex, radius || 24);
        burst.x = x;
        burst.y = y;
        container.addChild(burst);
        return burst;
    };

    // Disolución en fragmentos de píxel para las notas que se fallan. Se
    // muestrea la imagen original en trozos pequeños, se separan suavemente
    // y se apagan en pocos frames sin tocar el ritmo ni el daño.
    function Sprite_NoteDissolve(note) {
        this.initialize(note);
    }
    Sprite_NoteDissolve.prototype = Object.create(Sprite.prototype);
    Sprite_NoteDissolve.prototype.constructor = Sprite_NoteDissolve;

    const NOTE_DISSOLVE_FRAMES = 16;
    const NOTE_DISSOLVE_CHUNK = 4;

    Sprite_NoteDissolve.prototype.initialize = function (note) {
        Sprite.prototype.initialize.call(this);
        this._frame = 0;
        this._parts = [];
        this.x = note.x;
        this.y = note.y;

        const source = note.bitmap;
        if (!source || !source.isReady || !source.isReady() || note.opacity <= 0) return;
        // Los fragmentos son píxeles grandes: escala entera y sin rotación
        // para que el filtro nearest neighbour no mezcle colores al moverse.
        const scaleX = Math.max(1, Math.round(note.scale.x || 1));
        const scaleY = Math.max(1, Math.round(note.scale.y || 1));
        const width = source.width;
        const height = source.height;
        let index = 0;

        try {
            for (let sy = 0; sy < height; sy += NOTE_DISSOLVE_CHUNK) {
                for (let sx = 0; sx < width; sx += NOTE_DISSOLVE_CHUNK) {
                    const chunkW = Math.min(NOTE_DISSOLVE_CHUNK, width - sx);
                    const chunkH = Math.min(NOTE_DISSOLVE_CHUNK, height - sy);
                    const pixels = source.context.getImageData(sx, sy, chunkW, chunkH);
                    let visible = false;
                    for (let i = 3; i < pixels.data.length; i += 4) {
                        if (pixels.data[i] > 12) { visible = true; break; }
                    }
                    if (!visible) continue;

                    const bitmap = new Bitmap(chunkW, chunkH);
                    bitmap.smooth = false;
                    bitmap._baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
                    bitmap.context.putImageData(pixels, 0, 0);
                    bitmap._baseTexture.update();
                    const part = new Sprite(bitmap);
                    part.roundPixels = true;
                    part.anchor.set(0.5, 0.5);
                    const localX = (sx + chunkW / 2 - width / 2) * scaleX;
                    const localY = (sy + chunkH / 2 - height / 2) * scaleY;
                    part.x = localX;
                    part.y = localY;
                    part.scale.set(scaleX, scaleY);
                    const blendColor = note.getBlendColor ? note.getBlendColor() : [0, 0, 0, 0];
                    part.setBlendColor(blendColor);
                    part.opacity = Math.max(note.opacity, 180);
                    part._originX = localX;
                    part._originY = localY;
                    const radialX = localX === 0 ? (index % 2 ? 1 : -1) : Math.sign(localX);
                    part._velocityX = radialX * (0.45 + (index % 3) * 0.22);
                    part._velocityY = -0.45 - (Math.abs(localY) / Math.max(height, 1)) * 0.7;
                    part._spin = 0;
                    part._baseScaleX = scaleX;
                    part._baseScaleY = scaleY;
                    part._baseOpacity = part.opacity;
                    this.addChild(part);
                    this._parts.push(part);
                    index++;
                }
            }
        } catch (error) {
            this._parts = [];
        }

        if (this._parts.length === 0) {
            const fallback = new Sprite(source);
            if (source._baseTexture) source._baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
            fallback.roundPixels = true;
            fallback.anchor.set(note.anchor.x, note.anchor.y);
            fallback.scale.set(scaleX, scaleY);
            fallback.opacity = Math.max(note.opacity, 180);
            fallback.setBlendColor(note.getBlendColor ? note.getBlendColor() : [0, 0, 0, 0]);
            fallback._originX = 0;
            fallback._originY = 0;
            fallback._velocityX = 0;
            fallback._velocityY = -0.8;
            fallback._spin = 0;
            fallback._baseScaleX = scaleX;
            fallback._baseScaleY = scaleY;
            fallback._baseOpacity = fallback.opacity;
            this.addChild(fallback);
            this._parts.push(fallback);
        }
    };

    Sprite_NoteDissolve.prototype.update = function () {
        Sprite.prototype.update.call(this);
        this._frame++;
        const progress = Math.min(1, this._frame / NOTE_DISSOLVE_FRAMES);
        const shrink = 1 - progress * 0.28;
        for (const part of this._parts) {
            part.x = Math.round(part._originX + part._velocityX * this._frame);
            part.y = Math.round(part._originY + part._velocityY * this._frame + 0.035 * this._frame * this._frame);
            part.scale.set(part._baseScaleX * shrink, part._baseScaleY * shrink);
            part.opacity = Math.round(part._baseOpacity * (1 - progress));
        }
        if (progress >= 1) this.parent && this.parent.removeChild(this);
    };

    BattleFeel.spawnNoteDissolve = function (container, note) {
        if (!container || !note || note.opacity <= 0) return;
        const effect = new Sprite_NoteDissolve(note);
        container.addChild(effect);
        return effect;
    };
})();
