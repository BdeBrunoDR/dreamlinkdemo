//=============================================================================
// DreamlinkBattleStage.js
// Secciones (en este orden): BattleFrontStage, BattleGauges, BattleCommandHud, PatronFilter, PatronFilterEnemyLink, BattleProfiles
//=============================================================================

/*:
 * @target MZ
 * @plugindesc Escenario de batalla: Paul/enemigo, barra de HP, panel de comandos, fondo animado y perfiles de batalla (fondo, color y música). v1.1.0
 * @author Kris
 * @base DreamlinkBase
 * @orderAfter DreamlinkBase
 *
 * @param actorImage
 * @text [BattleFrontStage] Imagen de Paul
 * @desc Archivo en img/pictures/ a usar como sprite de Paul. Déjalo vacío para usar un marcador de posición.
 * @type file
 * @dir img/pictures
 * @default PaulBattle
 *
 * @param actorScale
 * @text [BattleFrontStage] Escala de Paul
 * @type number
 * @decimals 2
 * @default 9.60
 *
 * @param actorAnchorX
 * @text [BattleFrontStage] Posición X de Paul (0 = izq, 1 = der de pantalla)
 * @type number
 * @decimals 3
 * @default 0.557
 *
 * @param actorAnchorY
 * @text [BattleFrontStage] Altura de Paul (0 = arriba, 1 = abajo de pantalla; >1 = por debajo del borde inferior)
 * @type number
 * @decimals 3
 * @default 1.220
 *
 * @param enemyAnchorY
 * @text [BattleFrontStage] Altura del enemigo (0 = arriba, 1 = abajo de pantalla)
 * @type number
 * @decimals 3
 * @default 0.560
 *
 * @param enemyScale
 * @text [BattleFrontStage] Escala extra del enemigo
 * @type number
 * @decimals 2
 * @default 8.70
 *
 * @param bounceBpm
 * @text [BattleFrontStage] BPM del rebote de Paul
 * @type number
 * @decimals 1
 * @default 166.8
 *
 * @param bounceDistance
 * @text [BattleFrontStage] Distancia del rebote (px)
 * @type number
 * @decimals 1
 * @default 14.4
 *
 * @param bounceEnabled
 * @text [BattleFrontStage] ¿Paul bota con la música?
 * @type boolean
 * @default true
 *
 * @param barWidth
 * @text [BattleGauges] Ancho de la barra
 * @type number
 * @default 270
 *
 * @param barHeight
 * @text [BattleGauges] Alto de la barra
 * @type number
 * @default 24
 *
 * @param marginRight
 * @text [BattleGauges] Margen desde el borde derecho
 * @type number
 * @default 24
 *
 * @param marginTop
 * @text [BattleGauges] Margen desde el borde superior
 * @type number
 * @default 20
 *
 * @param barGap
 * @text [BattleGauges] Espacio vertical entre barras (varios enemigos)
 * @type number
 * @default 14
 *
 * @param enemyColor
 * @text [BattleGauges] Color de la barra
 * @default #ff3b46
 *
 * @param chipColor
 * @text [BattleGauges] Color del chip de daño residual
 * @default #fff359
 *
 * @param boxX
 * @text [BattleCommandHud] X del panel (centro)
 * @type number
 * @default 211
 *
 * @param boxY
 * @text [BattleCommandHud] Y del panel (centro)
 * @type number
 * @default 424
 *
 * @param boxSize
 * @text [BattleCommandHud] Tamaño del panel (ancho = alto)
 * @type number
 * @default 288
 *
 * @param slideDownOffset
 * @text [BattleCommandHud] Desplazamiento al esquivar
 * @desc Píxeles que baja el panel mientras dura el intercambio (tu ataque + la esquiva que sigue), para ocultar los botones.
 * @type number
 * @default 240
 *
 * @param actorName
 * @text [BattleCommandHud] Nombre a mostrar
 * @desc Déjalo vacío para usar el nombre real del actor líder del grupo.
 * @default
 *
 * @param golpeCuando
 * @text [PatronFilter] Cuándo golpear
 * @type select
 * @option Al hacer daño (tu equipo)
 * @value hacer
 * @option Al recibir daño (tu equipo)
 * @value recibir
 * @option Ambos
 * @value ambos
 * @option Nunca
 * @value nunca
 * @default hacer
 * @desc Cuándo recibe el golpe el fondo de forma automática.
 *
 * @param intensidadGolpe
 * @text [PatronFilter] Intensidad del golpe
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 1
 * @desc 0 a 1. Por encima de 0.8 el golpe también invierte los colores
 * un instante.
 *
 * @param profiles
 * @text [BattleProfiles] Perfiles de batalla
 * @desc Estilos reutilizables (fondo + color + música). Se asignan con <battleProfile: Nombre> en un enemigo o con el comando de plugin.
 * @type struct<BattleProfile>[]
 * @default []
 *
 * @param defaultProfile
 * @text [BattleProfiles] Perfil por defecto
 * @desc Nombre de un perfil que se aplica a TODAS las batallas que no tengan otro. Vacío = ninguno.
 * @type string
 * @default
 *
 * @command golpe
 * @text [PatronFilter] Golpe al fondo
 * @desc Da un golpe a todos los fondos con PatronFilter activos.
 *
 * @arg intensidad
 * @text Intensidad
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 1
 *
 * @command setBattleStyle
 * @text [BattleProfiles] Estilo de batalla
 * @desc Elige fondo, color y música. DENTRO de una batalla (evento de batalla, turno 0) cambia ESA batalla al instante; fuera, queda para la próxima (o todas, con "Mantener"). Lo que dejes en "Sin cambio" o vacío no se toca.
 *
 * @arg profile
 * @text Perfil (opcional)
 * @desc Nombre de un perfil de la lista. Lo demás de este comando lo sobrescribe.
 * @type string
 * @default
 *
 * @arg pattern
 * @text Tipo de fondo
 * @type select
 * @option Sin cambio
 * @value auto
 * @option Rayas
 * @value rayas
 * @option Cuadros
 * @value cuadros
 * @option Rombos
 * @value rombos
 * @default auto
 *
 * @arg palette
 * @text Color del fondo
 * @type select
 * @option Sin cambio
 * @value auto
 * @option Violeta
 * @value violeta
 * @option Rojo
 * @value rojo
 * @option Azul
 * @value azul
 * @option Verde
 * @value verde
 * @option Naranja
 * @value naranja
 * @option Rosa
 * @value rosa
 * @option Blanco y negro
 * @value blancoynegro
 * @option Arcoíris
 * @value arcoiris
 * @option Color personalizado (hex)
 * @value custom
 * @default auto
 *
 * @arg customColor
 * @text Color personalizado (hex)
 * @desc Ejemplo: #8c73a6. Si lo rellenas y el color está en "Sin cambio", se usa este.
 * @type string
 * @default
 *
 * @arg bgm
 * @text Música
 * @desc Vacío = no cambiar. Si tiene chart en charts/NOMBRE.txt, las notas se sincronizan con ella.
 * @type file
 * @dir audio/bgm/
 * @default
 *
 * @arg bgmVolume
 * @text Volumen de la música
 * @desc 0 = el del perfil (o 45).
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg bgmPitch
 * @text Tono de la música
 * @desc 0 = el del perfil (o 100).
 * @type number
 * @min 0
 * @max 150
 * @default 0
 *
 * @arg keep
 * @text Mantener para todas las batallas siguientes
 * @desc Apagado = solo esa batalla (la actual si lo usas dentro de una, o la próxima).
 * @type boolean
 * @default false
 *
 * @command clearBattleStyle
 * @text [BattleProfiles] Quitar estilo de batalla
 * @desc Cancela el estilo puesto con "Estilo de batalla". Dentro de una batalla, vuelve al fondo y la música normales al instante.
 *
 * @help DreamlinkBattleStage.js
 * ============================================================================
 * Plugin agrupado. Contiene las secciones: BattleFrontStage, BattleGauges, BattleCommandHud, PatronFilter, PatronFilterEnemyLink, BattleProfiles.
 * Todos los parámetros llevan delante el nombre de su sección entre corchetes.
 * ============================================================================
 *
 * ----------------------------------------------------------------------------
 *  [BattleFrontStage]
 * ----------------------------------------------------------------------------
 * Este plugin sustituye el posicionamiento por defecto de la batalla frontal
 * de MZ (donde los actores no se dibujan) para que:
 *
 *   - Paul aparezca como un sprite fijo, de frente, cara al enemigo, en la
 *     posición y escala calcadas de battleScene.tscn del proyecto original.
 *   - El enemigo se centre arriba, también a la escala del original (pensado
 *     para colgar desde el borde superior, como el saco de boxeo).
 *   - El enemigo se añade DESPUÉS de Paul en el árbol de sprites, así que se
 *     dibuja delante si llegan a solaparse (igual que z_index en Godot).
 *   - Paul da un pequeño bote hacia abajo en cada beat del BPM configurado,
 *     igual que scripts/placeholder.gd del proyecto original (ese script
 *     leía la posición real de reproducción del audio; aquí se aproxima con
 *     un reloj propio desde que empieza la batalla, ver nota en el código).
 *
 * No necesitas activar "Vista lateral" en la Base de Datos — este plugin
 * funciona con la batalla frontal normal.
 *
 * Si no le das una imagen a "actorImage", se dibuja un marcador de posición
 * (silueta simple) para que puedas ver el layout funcionando antes de tener
 * el arte final de Paul.
 *
 * NOTA SOBRE PROPORCIONES: el proyecto de Godot corría a 1152x648 (16:9) y
 * este proyecto MZ corre ahora a 1152x648 (16:9), igual que la referencia de Godot. Las
 * posiciones están migradas por fracción de pantalla, así que la composición
 * conserva la proporción original. Con
 * actorAnchorY=1.150 (por debajo del 1.000 "pies en el borde" fiel al
 * original) y actorScale=9.60, Paul queda más grande y su sprite se hunde
 * un poco por debajo del borde inferior de la pantalla — así el corte plano
 * del final del dibujo (no tiene piernas dibujadas) queda oculto fuera de
 * cámara en vez de verse como una línea recta a media figura.
 *
 * API para otros plugins (DodgePhase.js, ComboPhase.js):
 *   BattleFrontStage.actorSprite()   -> sprite de Paul (o null)
 *   BattleFrontStage.enemySprite(targetEnemy)   -> sprite del enemigo dado (o el primero si se omite; null si no hay ninguno)
 *   BattleFrontStage.bouncePaul()
 *   BattleFrontStage.hitFlashPaul()
 *   BattleFrontStage.dodgeLeanPaul(side)   // side: "izq" | "der"
 *   BattleFrontStage.punchEnemy(strength, targetEnemy)  // strength: "GENIAL" | "REGULAR"; targetEnemy: Game_Enemy opcional (el realmente golpeado)
 *
 * ----------------------------------------------------------------------------
 *  [BattleGauges]
 * ----------------------------------------------------------------------------
 * Fija en la esquina superior derecha de la pantalla — no sigue al sprite
 * del enemigo. Al recibir daño: destello blanco instantáneo, sacudida
 * horizontal breve, y una barra amarilla ("chip") que se queda un momento en
 * el nivel de vida anterior antes de bajar, marcando cuánto se acaba de
 * perder de un golpe.
 *
 * Se crea una barra enmarcada por cada miembro del grupo (en el mismo orden
 * que en la Base de Datos), apiladas de arriba hacia abajo, cada una con su
 * nombre visible.
 * Las barras de enemigos derrotados se ocultan automáticamente.
 *
 * ----------------------------------------------------------------------------
 *  [PatronFilter]
 * ----------------------------------------------------------------------------
 * Aplica el shader de patrón a un Sprite (fondo de batalla, por ejemplo
 * Sprite_Battleback1, o cualquier sprite que ocupe toda la pantalla).
 *
 * USO DESDE OTRO SCRIPT:
 *   const filtro = PatronFilter.create({ pattern: 1 }); // 0 rayas, 1 cuadros, 2 rombos
 *   miSprite.filters = [filtro];
 *   // y en el update de la escena:
 *   PatronFilter.update(filtro, deltaTimeSeconds);
 *
 * Puedes cambiar el patrón en caliente con:
 *   filtro.uniforms.pattern = 2.0;
 *
 * GOLPE
 *   PatronFilter.hit(filtro);        // golpe a un filtro concreto
 *   PatronFilter.hit(null, 0.6);     // golpe suave a todos los activos
 *   También hay un comando de plugin "Golpe al fondo". El parámetro
 *   "Cuándo golpear" lo lanza solo: cuando tu equipo hace daño (por
 *   defecto), cuando lo recibe, o en ambos casos.
 *   El golpe ondula más el fondo, lo agranda un poco, lo tiñe de rojo y,
 *   si la intensidad es mayor que 0.8, invierte los colores un instante.
 *   La duración se ajusta con PatronFilter.hitDecay (por defecto 2.2,
 *   más alto = más corto).
 *
 * UNIFORMS NUEVOS (se pasan en create o se cambian en caliente)
 *   layerMix     0 a 1   Peso de la segunda capa. 0 deja solo una capa,
 *                        como en la versión 1.0.
 *   colorLevels  0, o 2 en adelante   Niveles por canal. 32 da el aspecto
 *                        de 5 bits de una consola de 16 bits. 0 lo desactiva.
 *   vignette     0 a 1   Oscurecimiento de los bordes.
 *   scanlines    0 a 1   Oscurecimiento de las filas pares de píxeles.
 *   hitInvert    0 o 1   Si el golpe fuerte invierte los colores.
 *   hitColor     [r,g,b] Tinte del golpe.
 *
 * Todos los uniforms del shader original (colores, velocidad, tamaño de
 * pixelado, distorsión de ondas) están expuestos igual que en el inspector
 * de Godot.
 *
 * ----------------------------------------------------------------------------
 *  [PatronFilterEnemyLink]
 * ----------------------------------------------------------------------------
 * Añade notetags a un enemigo (Base de datos → Enemigos → caja de notas) para
 * que el fondo de la batalla contra él use un patrón y colores concretos.
 *
 * NOTETAGS DISPONIBLES:
 *
 *   <bgPattern: rayas>      también vale: cuadros, rombos  (o un número 0/1/2)
 *   <bgColorBase: 0.55, 0.45, 0.65>
 *   <bgColorVariacion: 0.18, 0.18, 0.18>
 *   <bgColorFrecuencia: 1.0, 1.0, 1.0>
 *   <bgColorFase: 0.0, 0.15, 0.40>
 *   <bgSpeed: 1.2>
 *   <bgPixelSize: 200>
 *
 * Todas son opcionales — lo que no pongas usa el valor por defecto de
 * PatronFilter.js. Si el troop tiene varios enemigos, se usa la notetag del
 * PRIMER enemigo del troop que tenga <bgPattern> definido.
 *
 * INTEGRACIÓN:
 * Este plugin engancha Scene_Battle para crear y aplicar el filtro
 * automáticamente al fondo de batalla (Sprite_Battleback1) apenas arranca el
 * combate — no necesitas llamar nada a mano.
 *
 * ----------------------------------------------------------------------------
 *  [BattleProfiles]
 * ----------------------------------------------------------------------------
 * Perfiles de batalla: fondo (tipo + color) y música elegidos con desplegables.
 *
 * 1) PERFILES: en los parámetros de este plugin, "Perfiles de batalla". Cada
 *    perfil tiene nombre, tipo de fondo, color (paleta o hex), velocidad,
 *    tamaño de píxel y música (selector de archivos de audio/bgm/).
 *
 * 2) ASIGNAR UN PERFIL A UN ENEMIGO (Base de datos -> Enemigos -> Notas):
 *      <battleProfile: Nombre del perfil>
 *    Si el grupo tiene varios enemigos, vale el primero que lo tenga.
 *
 * 3) PERFIL POR DEFECTO: si pones un nombre en "Perfil por defecto", se usa en
 *    todas las batallas que no tengan otro.
 *
 * 4) COMANDO DE PLUGIN "Estilo de batalla", con sus propios desplegables (puede
 *    usar un perfil como base). Hay dos formas de usarlo:
 *      - DENTRO de la batalla: en el evento del grupo de enemigos (página que
 *        se cumpla en el turno 0). Si el comando está en la primera página que
 *        arranca, al nivel principal (no dentro de una condición), el plugin lo
 *        lee ANTES de empezar y se aplica desde el primer fotograma, sin que se
 *        vea ni se oiga lo de las notas. Si lo pones más tarde (otro turno,
 *        dentro de una condición...), cambia la batalla en curso al instante.
 *      - ANTES de la batalla: en un evento previo al Procesamiento de batalla.
 *        Queda guardado para la siguiente batalla.
 *    Sin "Mantener", el estilo vale solo para una batalla. "Quitar estilo de
 *    batalla" lo cancela (dentro de una batalla, devuelve lo normal al instante).
 *
 * PRIORIDAD: comando de plugin > notas del enemigo > perfil por defecto.
 * El comando manda sobre TODAS las notas: <battleProfile>, <bgPattern>,
 * <bgColorBase>... y también <song:>. Si el comando toca el fondo, las notas de
 * fondo se ignoran por completo (lo que no pongas usa el aspecto por defecto);
 * si solo trae música, el fondo sigue siendo el de las notas.
 * Sin comando, las notetags sueltas mandan sobre el perfil.
 *
 * MÚSICA Y RITMO: si el enemigo tiene <song: NOMBRE>, esa canción manda sobre la
 * de un perfil (pero no sobre la de un comando de plugin). Si la música del perfil tiene "Cargar chart de ritmo" activado,
 * se busca charts/NOMBRE.txt y charts/NOMBRE_beats.txt para sincronizar las
 * notas; si no existen, se usa el patrón de emergencia y el BPM por defecto.
 *
 * COLOR PERSONALIZADO: el fondo oscila entre tonos del color elegido. La
 * "variación" marca cuánto (0 = color plano, 0.18 = suave, 0.4 = muy marcado).
 */

/*~struct~BattleProfile:
 * @param name
 * @text Nombre
 * @desc Con este nombre lo llamas desde <battleProfile: Nombre> o desde el comando de plugin.
 * @type string
 * @default Nuevo perfil
 *
 * @param pattern
 * @text Tipo de fondo
 * @type select
 * @option Sin cambio
 * @value auto
 * @option Rayas
 * @value rayas
 * @option Cuadros
 * @value cuadros
 * @option Rombos
 * @value rombos
 * @default auto
 *
 * @param palette
 * @text Color del fondo
 * @type select
 * @option Sin cambio
 * @value auto
 * @option Violeta
 * @value violeta
 * @option Rojo
 * @value rojo
 * @option Azul
 * @value azul
 * @option Verde
 * @value verde
 * @option Naranja
 * @value naranja
 * @option Rosa
 * @value rosa
 * @option Blanco y negro
 * @value blancoynegro
 * @option Arcoíris
 * @value arcoiris
 * @option Color personalizado (hex)
 * @value custom
 * @default auto
 *
 * @param customColor
 * @text Color personalizado (hex)
 * @desc Solo se usa si "Color del fondo" es "Color personalizado (hex)". Ejemplo: #8c73a6
 * @type string
 * @default #8c73a6
 *
 * @param colorVariation
 * @text Variación del color personalizado
 * @desc 0 = color plano, 0.18 = suave, 0.4 = muy marcado.
 * @type number
 * @decimals 2
 * @min 0
 * @max 0.5
 * @default 0.18
 *
 * @param speed
 * @text Velocidad del fondo
 * @desc 0 = la de siempre (1.2).
 * @type number
 * @decimals 2
 * @min 0
 * @default 0
 *
 * @param pixelSize
 * @text Tamaño de píxel del fondo
 * @desc 0 = el de siempre (120).
 * @type number
 * @min 0
 * @default 0
 *
 * @param bgm
 * @text Música de batalla
 * @desc Vacío = la música de batalla normal del juego.
 * @type file
 * @dir audio/bgm/
 * @default
 *
 * @param bgmVolume
 * @text Volumen
 * @type number
 * @min 1
 * @max 100
 * @default 45
 *
 * @param bgmPitch
 * @text Tono
 * @type number
 * @min 50
 * @max 150
 * @default 100
 *
 * @param useChart
 * @text Cargar chart de ritmo de esta música
 * @desc Busca charts/NOMBRE.txt para sincronizar las notas con la canción.
 * @type boolean
 * @default true
 */

//=============================================================================
// Sección: BattleFrontStage
//=============================================================================

var BattleFrontStage = BattleFrontStage || {};

(() => {
    "use strict";

    const pluginName = "DreamlinkBattleStage";
    const params = PluginManager.parameters(pluginName);
    if (typeof PIXI !== "undefined" && PIXI.settings) {
        PIXI.settings.SCALE_MODE = PIXI.SCALE_MODES.NEAREST;
    }

    const ACTOR_IMAGE = String(params.actorImage || "");
    const ACTOR_SCALE = Number(params.actorScale || 9.6);
    const ACTOR_ANCHOR_X = Number(params.actorAnchorX || 0.557);
    const ACTOR_ANCHOR_Y = Number(params.actorAnchorY || 5);
    const ENEMY_ANCHOR_Y = Number(params.enemyAnchorY || 0.56);
    const ENEMY_SCALE = Number(params.enemyScale || 8.7);
    const BOUNCE_BPM = Number(params.bounceBpm || 166.8);
    const BOUNCE_DISTANCE = Number(params.bounceDistance || 14.4);
    const BOUNCE_ENABLED = params.bounceEnabled !== "false";

    //-------------------------------------------------------------------------
    // Sprite_PaulFront — sprite estático de Paul con animaciones básicas
    //-------------------------------------------------------------------------
    function Sprite_PaulFront() {
        this.initialize(...arguments);
    }

    Sprite_PaulFront.prototype = Object.create(Sprite.prototype);
    Sprite_PaulFront.prototype.constructor = Sprite_PaulFront;

    Sprite_PaulFront.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this.anchor.x = 0.5;
        this.anchor.y = 1.0;
        this._basePos = new Point(0, 0);
        this._animTimer = 0;
        this._animType = null; // "bounce" | "dodge" (el destello rojo va aparte, ver _flashActive)
        this._animSide = "izq";
        this._paulFallbackStartMs = null; // reloj de emergencia si no hay BGM sonando
        this._lastBeat = -1;
        this._beatBounceTimer = null; // frames desde que arrancó el bote de este beat
        this._flashActive = false; // el destello rojo va aparte de _animType (ver playHitFlash)
        this._flashTimeElapsed = 0;
        this._knockedOut = false;
        this._collapseFrame = 0;
        this._attackPoseTimer = 0;
        this._attackPoseActive = false;
        this._attackEchoTimer = 0;
        this._showAttackTrail = false;
        this._finalStretchTimer = 0;
        this._attackLiftFrame = 0;
        this._actorScale = ACTOR_SCALE;
        if (ACTOR_IMAGE) {
            this.bitmap = ImageManager.loadPicture(ACTOR_IMAGE);
            this.bitmap.addLoadListener(bmp => { bmp.smooth = false; });
        } else {
            this._drawPlaceholder();
        }
        this._idleBitmap = this.bitmap;
        this._attackBitmap = ImageManager.loadPicture("PaulBattle2");
        this._attackBitmap.addLoadListener(bmp => { bmp.smooth = false; });
        this.scale.set(this._actorScale, this._actorScale);
    };

    Sprite_PaulFront.prototype.setActorScale = function (scale) {
        this._actorScale = scale;
        this.scale.set(scale, scale);
    };

    Sprite_PaulFront.prototype._drawPlaceholder = function () {
        const w = 96;
        const h = 160;
        const bmp = new Bitmap(w, h);
        // Cuerpo
        bmp.fillRect(w * 0.2, h * 0.35, w * 0.6, h * 0.65, "#4d7fb8");
        // Cabeza
        bmp.drawCircle(w / 2, h * 0.22, w * 0.24, "#f2c9a0");
        // Contorno simple
        bmp.fillRect(w * 0.2, h * 0.35, w * 0.6, 3, "#25405c");
        this.bitmap = bmp;
    };

    Sprite_PaulFront.prototype._paulSongTime = function () {
        if (AudioManager._bgmBuffer && AudioManager._bgmBuffer.isPlaying()) {
            return AudioManager._bgmBuffer.seek();
        }
        if (!this._paulFallbackStartMs) this._paulFallbackStartMs = performance.now();
        return (performance.now() - this._paulFallbackStartMs) / 1000;
    };

    Sprite_PaulFront.prototype.setHomePosition = function (x, y) {
        this._basePos.x = x;
        this._basePos.y = y;
        this.x = x;
        this.y = y;
        this._homeMove = null;
    };

    Sprite_PaulFront.prototype.moveHomePosition = function (x, y) {
        if (this._homeMove && this._homeMove.toX === x && this._homeMove.toY === y) return;
        if (Math.abs(this._basePos.x - x) < 1 && Math.abs(this._basePos.y - y) < 1) return;
        this._homeMove = { fromX: this._basePos.x, fromY: this._basePos.y, toX: x, toY: y, frame: 0, duration: 24 };
    };

    Sprite_PaulFront.prototype._updateHomeMove = function () {
        const move = this._homeMove;
        if (!move) return;
        move.frame++;
        const t = Math.min(1, move.frame / move.duration);
        const eased = t * t * (3 - 2 * t);
        this._basePos.x = move.fromX + (move.toX - move.fromX) * eased;
        this._basePos.y = move.fromY + (move.toY - move.fromY) * eased;
        if (t >= 1) {
            this._basePos.x = move.toX;
            this._basePos.y = move.toY;
            this._homeMove = null;
        }
    };

    Sprite_PaulFront.prototype.playBounce = function () {
        if (!this._attackPoseActive) this.beginAttackPose();
        this._showAttackTrail = false;
        this._finalStretchTimer = 0;
        this._animType = null;
        this._animTimer = 0;
        this.x = this._basePos.x;
        this.y = this._basePos.y;
    };

    Sprite_PaulFront.prototype.playFinalAttackBounce = function () {
        if (!this._attackPoseActive) this.beginAttackPose();
        this._showAttackTrail = true;
        this._attackEchoTimer = 0;
        this._finalStretchTimer = 9;
        this._animType = null;
        this.x = this._basePos.x;
        this.y = this._basePos.y;
    };

    Sprite_PaulFront.prototype.beginAttackPose = function () {
        if (this._knockedOut) return;
        this._attackPoseActive = true;
        this._attackPoseTimer = 0;
        this._attackEchoTimer = 0;
        this._attackLiftFrame = 0;
        this._showAttackTrail = false;
        this._finalStretchTimer = 0;
        this._beatBounceTimer = null;
        this.y = this._basePos.y;
        this.bitmap = this._idleBitmap;
    };

    Sprite_PaulFront.prototype.endAttackPose = function () {
        this._attackPoseActive = false;
        this._attackPoseTimer = 0;
        this._attackEchoTimer = 0;
        this._attackLiftFrame = 0;
        this._finalStretchTimer = 0;
        this.bitmap = this._idleBitmap;
    };

    // Preparación: una compresión pequeña. En el impulso del golpe se estira
    // verticalmente y vuelve a su escala normal, sin desplazar el sprite.
    Sprite_PaulFront.prototype._updateAttackLift = function () {
        if (!this._attackPoseActive) return;
        let squash = 0.96;
        if (this._finalStretchTimer > 0) {
            const t = 1 - this._finalStretchTimer / 9;
            squash = 0.96 + 0.16 * Math.sin(Math.PI * t);
        }
        this.scale.x /= Math.sqrt(squash);
        this.scale.y *= squash;
        if (this._finalStretchTimer > 0) this._finalStretchTimer--;
    };

    Sprite_PaulFront.prototype._spawnAttackAfterimage = function () {
        const parent = this.parent;
        const trailBitmap = this._attackBitmap;
        if (!parent || !trailBitmap) return;
        // El destello usa el frame de ataque; Paul permanece en PaulBattle1.
        const echo = new Sprite(trailBitmap);
        echo.anchor.set(this.anchor.x, this.anchor.y);
        // Desplazamiento suficiente para distinguir la silueta incluso con
        // el sprite grande.
        echo.x = Math.round(this.x - 18);
        echo.y = Math.round(this.y + 10);
        echo.scale.set(this.scale.x, this.scale.y);
        echo.rotation = this.rotation - 0.035;
        echo.opacity = 225;
        const index = parent.getChildIndex(this);
        // Se coloca justo encima de Paul para que el eco no quede oculto
        // detrás de su silueta durante la elevación del bate.
        parent.addChildAt(echo, Math.min(index + 1, parent.children.length));
        echo.update = function() {
            Sprite.prototype.update.call(this);
            this.x -= 2;
            this.y += 0.5;
            this.opacity = Math.max(0, this.opacity - 14);
            if (this.opacity <= 0 && this.parent) this.parent.removeChild(this);
        };
    };

    // El destello rojo NO usa _animType: si lo hiciera, una animación de
    // esquiva o bote que llegue mientras el destello sigue en marcha
    // sobreescribiría _animType antes de que la rama "flash" pudiera
    // limpiar el color con setBlendColor([0,0,0,0]), y Paul se quedaría
    // teñido de rojo para siempre (bug reportado). Al llevarlo aparte, el
    // destello se actualiza y se apaga solo, coexista o no con otra
    // animación de posición.
    Sprite_PaulFront.prototype.playHitFlash = function () {
        this._flashActive = true;
        this._flashTimeElapsed = 0;
    };

    Sprite_PaulFront.prototype.playDodgeLean = function (side) {
        this._animType = "dodge";
        this._animSide = side;
        this._animTimer = 0;
    };

    Sprite_PaulFront.prototype.update = function () {
        Sprite.prototype.update.call(this);
        const actor = this._frontActorId && $gameActors.actor(this._frontActorId);
        const knockedOut = !!(actor && actor.isDead());
        // Respaldo para cierres de acción gestionados por el plugin de ritmo
        // o por un cambio de sujeto: la pose nunca queda enganchada si algún
        // flujo no pasa por BattleManager.endAction.
        if (this._attackPoseActive && actor &&
            (BattleManager._subject !== actor || BattleManager._phase !== "action")) {
            this.endAttackPose();
        }
        if (knockedOut) {
            this._attackPoseActive = false;
            this._attackPoseTimer = 0;
            this.bitmap = this._idleBitmap;
        }
        if (!knockedOut && this._attackPoseActive) {
            // La estela solo se genera cuando arranca el impulso del golpe;
            // levantar o mantener el bate no deja ningún rastro.
            if (this._showAttackTrail && this._finalStretchTimer > 0) this._attackEchoTimer++;
            else this._attackEchoTimer = 0;
            if (this._showAttackTrail && this._finalStretchTimer > 0 && this._attackEchoTimer >= 3) {
                this._attackEchoTimer = 0;
                this._spawnAttackAfterimage();
            }
        }
        if (knockedOut !== this._knockedOut) {
            this._knockedOut = knockedOut;
            if (knockedOut) {
                this._collapseFrame = 0;
                this._animType = null;
                this._flashActive = false;
                AudioManager.playSe({ name: "Damage4", volume: 90, pitch: 100, pan: 0 });
            } else {
                this._collapseFrame = 0;
                this.anchor.y = 1.0;
                this.rotation = 0;
                this.x = this._basePos.x;
                this.y = this._basePos.y;
                this.opacity = 255;
                this.scale.set(this._actorScale, this._actorScale);
                this.setBlendColor([0, 0, 0, 0]);
            }
        }
        if (this._knockedOut) {
            this._updateCollapsePose();
        } else {
            this._updateHomeMove();
            if (this._animType) {
                this._updateAnim();
            } else {
                this.x = this._basePos.x;
                if (this._attackPoseActive) this.y = this._basePos.y;
                else if (BOUNCE_ENABLED) this._updateBeatBounce();
                else this.y = this._basePos.y;
            }
            this._updateIdleBreathing();
            this._updateAttackLift();
            this._updateHitFlash();
        }
    };

    // Paul se tiñe de rojo y cae hacia abajo al perder todos los HP.
    Sprite_PaulFront.prototype._updateCollapsePose = function () {
        this._collapseFrame++;
        const frame = this._collapseFrame;
        const fallFrames = 38;
        const t = Math.min(1, frame / fallFrames);
        const eased = t * t * (3 - 2 * t);
        this._homeMove = null;
        this._animType = null;
        this._flashActive = false;
        this.rotation = 0;
        this.x = this._basePos.x;
        this.y = this._basePos.y + 620 * eased;
        this.scale.set(this._actorScale, this._actorScale);
        const redAlpha = Math.min(190, frame * 38);
        this.setBlendColor([255, 0, 0, redAlpha]);
        const fadeT = Math.max(0, Math.min(1, (t - 0.78) / 0.22));
        this.opacity = Math.round(255 * (1 - fadeT));
    };

    // Calco de _hit_flash(): shake de 3 tramos (-8,0)->(8,0)->(0,0) de 0.04s
    // cada uno (≈2.4f, redondeado a 2f/2f/2f = 6f), en paralelo un flash rojo
    // que entra en 0.04s y se apaga en 0.15s (≈9f). Se ejecuta siempre,
    // independientemente de _animType, para que nunca se quede a medias.
    Sprite_PaulFront.prototype._updateHitFlash = function () {
        if (!this._flashActive) return;
        this._flashTimeElapsed++;
        const t = this._flashTimeElapsed;

        const shakeSteps = [-8, 8, 0];
        const stepDur = 2; // frames por tramo de shake
        const shakeTotal = shakeSteps.length * stepDur; // 6f
        const colorInDur = 2;   // 0.04s
        const colorOutDur = 9;  // 0.15s
        const colorTotal = colorInDur + colorOutDur;

        // El shake de posición del flash solo se aplica si no hay otra
        // animación de posición en marcha (bounce/dodge) — así no se pisan
        // entre sí. El color rojo, en cambio, se aplica siempre.
        if (!this._animType) {
            if (t <= shakeTotal) {
                const idx = Math.min(Math.floor((t - 1) / stepDur), shakeSteps.length - 1);
                this.x = this._basePos.x + shakeSteps[Math.max(0, idx)];
            } else {
                this.x = this._basePos.x;
            }
        }

        let redAlpha;
        if (t <= colorInDur) {
            redAlpha = 200 * (t / colorInDur);
        } else if (t <= colorTotal) {
            redAlpha = 200 * (1 - (t - colorInDur) / colorOutDur);
        } else {
            redAlpha = 0;
        }
        this.setBlendColor([255, -60, -60, redAlpha]);

        if (t >= colorTotal) {
            this._flashActive = false;
            this.setBlendColor([0, 0, 0, 0]);
        }
    };

    // Respiración sutil constante — independiente del bote a la música y de
    // las animaciones de golpe/esquiva, para que Paul nunca esté del todo
    // quieto (que es lo que más se nota como "vacío" en un personaje estático).
    Sprite_PaulFront.prototype._updateIdleBreathing = function () {
        if (this._breathPhase === undefined) this._breathPhase = 0;
        this._breathPhase += 0.018;
        const pulse = 1 + Math.sin(this._breathPhase) * 0.012;
        this.scale.x = this._actorScale * pulse;
        this.scale.y = this._actorScale * (1 / pulse); // respira: se ensancha un poco al inspirar, se alarga al espirar
    };

    // Bote sincronizado al BPM, igual que on_beat() en scripts/placeholder.gd.
    // Ahora lee la posición REAL de reproducción del BGM (AudioManager._bgmBuffer.seek(),
    // la misma API que usa MZ internamente para guardar partidas) en vez de
    // un reloj propio — así el bote va sample-a-sample con el audio real, y
    // como es un cálculo por resto (currentBeat = floor(pos/beatDuration)),
    // se realinea solo en cada loop de la canción sin necesitar lógica
    // aparte: seek() ya vuelve a saltar a la posición correcta.
    Sprite_PaulFront.prototype._updateBeatBounce = function () {
        const beatDuration = 60.0 / BOUNCE_BPM;
        const elapsed = this._paulSongTime();
        const currentBeat = Math.floor(elapsed / beatDuration);

        if (currentBeat !== this._lastBeat) {
            this._lastBeat = currentBeat;
            this._beatBounceTimer = 0;
        }

        if (this._beatBounceTimer !== null) {
            this._beatBounceTimer++;
            const totalFrames = 6; // ~0.1s a 60fps, como bounce_duration
            const half = totalFrames / 2;
            let offset;
            if (this._beatBounceTimer <= half) {
                const p = this._beatBounceTimer / half;
                offset = Math.sin(p * (Math.PI / 2)) * BOUNCE_DISTANCE; // ease-out hacia abajo
            } else if (this._beatBounceTimer <= totalFrames) {
                const p = (this._beatBounceTimer - half) / half;
                offset = BOUNCE_DISTANCE * (1 - (1 - Math.cos(p * (Math.PI / 2)))); // ease-in de vuelta
            } else {
                offset = 0;
                this._beatBounceTimer = null;
            }
            this.y = this._basePos.y + offset;
        } else {
            this.y = this._basePos.y;
        }
    };

    // Animación hecha a mano (sin librería de tweening), pensada para 60fps.
    Sprite_PaulFront.prototype._updateAnim = function () {
        this._animTimer++;
        const t = this._animTimer;

        if (this._animType === "bounce") {
            // Calco de _bounce_paul(): offset diagonal (+14,-5), 3 frames de ida
            // ease-out y 6 de vuelta ease-in (0.05s / 0.1s a 60fps).
            const outDur = 3;
            const totalDur = 9;
            const targetX = 14;
            const targetY = -5;
            let p;
            if (t <= outDur) {
                p = t / outDur;
                p = 1 - Math.pow(1 - p, 2); // ease-out cuadrático
                this.x = this._basePos.x + targetX * p;
                this.y = this._basePos.y + targetY * p;
            } else {
                p = Math.min((t - outDur) / (totalDur - outDur), 1.0);
                p = p * p; // ease-in cuadrático
                this.x = this._basePos.x + targetX * (1 - p);
                this.y = this._basePos.y + targetY * (1 - p);
            }
            if (t >= totalDur) {
                this._animType = null;
                this.x = this._basePos.x;
                this.y = this._basePos.y;
            }
        } else if (this._animType === "dodge") {
            // Calco de _dodge_lean(): offset (10*dir, -8), 0.06s ease-out ida
            // + 0.1s ease-in vuelta (≈3.6f / 6f a 60fps, redondeado a 4f/6f).
            const outDur = 4;
            const totalDur = 10;
            const dir = this._animSide === "der" ? -1.0 : 1.0;
            const targetX = 10 * dir;
            const targetY = -8;
            let p;
            if (t <= outDur) {
                p = t / outDur;
                p = 1 - Math.pow(1 - p, 2); // ease-out cuadrático
                this.x = this._basePos.x + targetX * p;
                this.y = this._basePos.y + targetY * p;
            } else {
                p = Math.min((t - outDur) / (totalDur - outDur), 1.0);
                p = p * p; // ease-in cuadrático
                this.x = this._basePos.x + targetX * (1 - p);
                this.y = this._basePos.y + targetY * (1 - p);
            }
            if (t >= totalDur) {
                this._animType = null;
                this.x = this._basePos.x;
                this.y = this._basePos.y;
            }
        }
    };

    //-------------------------------------------------------------------------
    // Enganche a Spriteset_Battle
    //-------------------------------------------------------------------------
    const _Spriteset_Battle_createActors = Spriteset_Battle.prototype.createActors;
    Spriteset_Battle.prototype.createActors = function () {
        // No llamamos al original a propósito: en vista frontal no crea nada,
        // y en vista lateral crearía Sprite_Actor con hoja sv_actor, que no
        // es lo que queremos aquí (sprite estático propio).
        this._actorSprites = [];
        const members = $gameParty.battleMembers();
        this._frontPartySprites = [];
        if (members.length >= 2) {
            // Usa un sprite de Paul por miembro real y enfoca en el centro al
            // actor cuyo turno está activo; sus compañeros quedan a los lados.
            const fitScale = Math.min(ACTOR_SCALE * 0.88, (Graphics.boxWidth - 48) / (46 * members.length));
            const formationCenterX = Graphics.boxWidth * ACTOR_ANCHOR_X;
            for (let i = 0; i < members.length; i++) {
                const sprite = new Sprite_PaulFront();
                sprite.setActorScale(fitScale);
                sprite._frontActorId = members[i].actorId();
                const x = i === 0
                    ? formationCenterX
                    : (i % 2 === 1 ? Graphics.boxWidth * 0.37 : Graphics.boxWidth * 0.81);
                sprite.setHomePosition(x, Graphics.boxHeight * 0.973);
                this._battleField.addChild(sprite);
                this._frontPartySprites.push(sprite);
            }
            this._paulSprite = this._frontPartySprites[0];
        } else if (members.length === 1) {
            this._paulSprite = new Sprite_PaulFront();
            this._paulSprite._frontActorId = members[0].actorId();
            this._paulSprite.setHomePosition(Graphics.boxWidth * ACTOR_ANCHOR_X, Graphics.boxHeight * ACTOR_ANCHOR_Y);
            this._battleField.addChild(this._paulSprite);
            this._frontPartySprites.push(this._paulSprite);
        } else {
            this._paulSprite = null;
        }
    };

    BattleFrontStage.focusPartyActor = function (actor) {
        const ss = BattleFrontStage.spriteset();
        const members = $gameParty.battleMembers();
        if (!ss || !ss._frontPartySprites || members.length < 2) return;
        const focused = actor && members.includes(actor) ? actor : members[0];
        const centerX = Graphics.boxWidth * ACTOR_ANCHOR_X;
        const spacing = Graphics.boxWidth * (members.length === 2 ? 0.29 : 0.22);
        const others = members.filter(member => member !== focused);
        const slots = [];
        for (let distance = 1; slots.length < others.length; distance++) {
            slots.push(-distance);
            if (slots.length < others.length) slots.push(distance);
        }
        const positionById = new Map([[focused.actorId(), { x: centerX, y: Graphics.boxHeight * 0.95 }]]);
        others.forEach((member, index) => {
            const slot = slots[index];
            let x;
            if (slot === -1) x = Graphics.boxWidth * 0.37;
            else if (slot === 1) x = Graphics.boxWidth * 0.81;
            else x = centerX + slot * spacing;
            positionById.set(member.actorId(), { x, y: Graphics.boxHeight * 0.973 });
        });
        for (const sprite of ss._frontPartySprites) {
            const pos = positionById.get(sprite._frontActorId);
            if (pos) sprite.moveHomePosition(pos.x, pos.y);
        }
    };

    const _Scene_Battle_updatePartyFocus = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _Scene_Battle_updatePartyFocus.call(this);
        if (!$gameParty || !$gameParty.battleMembers) return;
        const dodgeTarget = this._dodgeTargetActor;
        const activeActor = BattleManager.actor && BattleManager.actor();
        const subject = BattleManager._subject;
        const focus = dodgeTarget || activeActor || (subject && subject.isActor && subject.isActor() ? subject : null) || $gameParty.leader();
        BattleFrontStage.focusPartyActor(focus);
    };

    // Reordenamos y centramos a los enemigos DESPUÉS de crear a Paul, así
    // quedan por delante en el árbol de sprites (se dibujan encima si hay
    // solape), igual que el z_index en el proyecto de Godot.
    const _Spriteset_Battle_createEnemies = Spriteset_Battle.prototype.createEnemies;
    Spriteset_Battle.prototype.createEnemies = function () {
        _Spriteset_Battle_createEnemies.call(this);
        for (const sprite of this._enemySprites) {
            const shadowBitmap = new Bitmap(64, 12);
            shadowBitmap.smooth = false;
            shadowBitmap._baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
            const shadowCtx = shadowBitmap.context;
            shadowCtx.fillStyle = "rgba(0,0,0,0.28)";
            shadowCtx.fillRect(12, 0, 40, 2);
            shadowCtx.fillRect(6, 2, 52, 2);
            shadowCtx.fillRect(2, 4, 60, 4);
            shadowCtx.fillRect(6, 8, 52, 2);
            shadowCtx.fillRect(12, 10, 40, 2);
            shadowBitmap._baseTexture.update();
            const shadow = new Sprite(shadowBitmap);
            shadow.anchor.set(0.5, 0.5);
            shadow.scale.set(2.35, 2.0);
            shadow.opacity = 180;
            this._battleField.addChild(shadow);
            sprite._bagShadow = shadow;
            this._battleField.addChild(sprite); // re-añadir = pasa al final (delante)
            sprite.scale.x *= ENEMY_SCALE;
            sprite.scale.y *= ENEMY_SCALE;
        }
        this._forceEnemyPositions();
    };

    // Sprite_Enemy no asigna su bitmap hasta su primer update() (vía
    // updateBitmap() -> loadBitmap()), así que intentar poner smooth=false
    // justo después de createEnemies() no servía de nada (this.bitmap aún
    // era null ahí). Enganchamos loadBitmap directamente, que es cuando el
    // bitmap real se crea.
    const _Sprite_Enemy_loadBitmap = Sprite_Enemy.prototype.loadBitmap;
    Sprite_Enemy.prototype.loadBitmap = function (name) {
        _Sprite_Enemy_loadBitmap.call(this, name);
        if (this.bitmap) {
            this.bitmap.addLoadListener(bmp => { bmp.smooth = false; });
        }
    };

    Spriteset_Battle.prototype._forceEnemyPositions = function () {
        const members = $gameTroop.members();
        const count = members.length;
        const y = Graphics.boxHeight * ENEMY_ANCHOR_Y;
        members.forEach((enemy, i) => {
            const spacing = Graphics.boxWidth / (count + 1);
            enemy._screenX = spacing * (i + 1);
            enemy._screenY = y;
        });
    };

    // Game_Enemy usa screenX()/screenY() leyendo su x/y internos; forzamos
    // que usen los valores fijos que acabamos de calcular arriba.
    const _Game_Enemy_screenX = Game_Enemy.prototype.screenX;
    Game_Enemy.prototype.screenX = function () {
        return this._screenX !== undefined ? this._screenX : _Game_Enemy_screenX.call(this);
    };
    const _Game_Enemy_screenY = Game_Enemy.prototype.screenY;
    Game_Enemy.prototype.screenY = function () {
        return this._screenY !== undefined ? this._screenY : _Game_Enemy_screenY.call(this);
    };

    //-------------------------------------------------------------------------
    // API pública para otros plugins
    //-------------------------------------------------------------------------
    BattleFrontStage.spriteset = function () {
        return SceneManager._scene && SceneManager._scene._spriteset;
    };

    BattleFrontStage.actorSprite = function (actor) {
        const ss = BattleFrontStage.spriteset();
        if (!ss) return null;
        const subject = actor || BattleManager._subject;
        if (subject && subject.isActor && subject.isActor() && ss._frontPartySprites) {
            const match = ss._frontPartySprites.find(sprite => sprite._frontActorId === subject.actorId());
            if (match) return match;
        }
        return ss._paulSprite;
    };

    // "targetEnemy" (opcional): el Game_Enemy realmente atacado. Si se pasa
    // y hay un sprite que lo representa, se devuelve ESE — antes esta
    // función siempre devolvía el sprite en la posición 0 sin mirar a quién
    // se estaba golpeando de verdad, así que contra 2+ enemigos la sacudida
    // de golpe (punchEnemy) siempre caía sobre el mismo saco de boxeo fijo
    // en vez de sobre el que realmente recibía el golpe. Sin "targetEnemy"
    // (o si no se encuentra su sprite) se mantiene el comportamiento de
    // siempre, para no romper nada que ya dependa de esta función.
    BattleFrontStage.enemySprite = function (targetEnemy) {
        const ss = BattleFrontStage.spriteset();
        if (!ss || !ss._enemySprites || ss._enemySprites.length === 0) return null;
        if (targetEnemy) {
            const match = ss._enemySprites.find(s => s._battler === targetEnemy);
            if (match) return match;
        }
        return ss._enemySprites[0];
    };

    BattleFrontStage.bouncePaul = function (isFinalHit) {
        const s = BattleFrontStage.actorSprite();
        if (!s) return;
        if (isFinalHit) s.playFinalAttackBounce();
        else s.playBounce();
    };

    // Mantiene el sprite de ataque durante toda la acción del actor.
    // startAction/endAction también cubren acciones de ritmo que duran varios
    // segundos; playBounce puede seguir disparándose en cada golpe del combo.
    const _stageStartAction = BattleManager.startAction;
    BattleManager.startAction = function () {
        const subject = this._subject;
        const result = _stageStartAction.apply(this, arguments);
        // El motor asigna this._action dentro del startAction original.
        const action = this._action;
        const item = action && action.item ? action.item() : null;
        const damage = item && item.damage;
        const offensive = !!(action && (
            (action.isAttack && action.isAttack()) ||
            (damage && damage.type > 0)
        ));
        if (offensive && subject && subject.isActor && subject.isActor()) {
            const sprite = BattleFrontStage.actorSprite(subject);
            if (sprite) sprite.beginAttackPose();
        }
        return result;
    };

    const _stageEndAction = BattleManager.endAction;
    BattleManager.endAction = function () {
        const subject = this._subject;
        if (subject && subject.isActor && subject.isActor()) {
            const sprite = BattleFrontStage.actorSprite(subject);
            if (sprite) sprite.endAttackPose();
        }
        return _stageEndAction.apply(this, arguments);
    };

    if (BattleManager.abort) {
        const _stageAbort = BattleManager.abort;
        BattleManager.abort = function () {
            const subject = this._subject;
            if (subject && subject.isActor && subject.isActor()) {
                const sprite = BattleFrontStage.actorSprite(subject);
                if (sprite) sprite.endAttackPose();
            }
            return _stageAbort.apply(this, arguments);
        };
    }

    BattleFrontStage.hitFlashPaul = function (actor) {
        const s = BattleFrontStage.actorSprite(actor);
        if (s) s.playHitFlash();
    };

    BattleFrontStage.dodgeLeanPaul = function (side, actor) {
        const s = BattleFrontStage.actorSprite(actor);
        if (s) s.playDodgeLean(side);
    };

    BattleFrontStage.punchEnemy = function (strength, targetEnemy) {
        const s = BattleFrontStage.enemySprite(targetEnemy);
        if (!s) return;
        s._frontHitTimer = 0;
        // Calco de _hit_saco(): rotación en 3 tramos (+strength, -strength*0.5, 0)
        s._frontHitStrength = strength === "GENIAL" ? 0.14 : 0.08;
        if (s._frontHitBaseRotation === undefined) s._frontHitBaseRotation = s.rotation || 0;
    };

    BattleFrontStage.showDamageNumber = function (targetEnemy, amount) {
        const scene = SceneManager._scene;
        const field = scene && scene._spriteset && scene._spriteset._battleField;
        const enemy = BattleFrontStage.enemySprite(targetEnemy);
        if (!field || !enemy || !(amount > 0)) return;
        const bitmap = new Bitmap(150, 48);
        bitmap.smooth = false;
        bitmap._baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
        bitmap.fontFace = CustomFont.FAMILY;
        bitmap.fontSize = 32;
        bitmap.textColor = "#fff1a8";
        bitmap.outlineColor = "#171322";
        bitmap.outlineWidth = 5;
        CustomFont.sharpDrawText(bitmap, String(Math.round(amount)), 0, 0, 150, 48, "center");
        bitmap._baseTexture.update();
        const popup = new Sprite(bitmap);
        popup.anchor.set(0.5, 0.5);
        popup.x = Math.round(enemy.x);
        popup.y = Math.round(enemy.y - enemy.height * 0.52);
        popup._life = 42;
        popup.update = function () {
            Sprite.prototype.update.call(this);
            this._life--;
            this.y = Math.round(this.y - 1.25);
            this.opacity = Math.min(255, this._life * 8);
            if (this._life <= 0 && this.parent) this.parent.removeChild(this);
        };
        field.addChild(popup);
    };

    const _Sprite_Enemy_update = Sprite_Enemy.prototype.update;
    Sprite_Enemy.prototype.update = function () {
        _Sprite_Enemy_update.call(this);
        if (this._bagShadow) {
            const battler = this._battler;
            // No depender de la animación de colapso ni de que el sprite del
            // enemigo desaparezca: algunos enemigos mantienen su imagen al KO.
            const isKnockedOut = !battler || battler.isDead() || battler.hp <= 0;
            const shadowVisible = !!(battler && !isKnockedOut && !battler.isHidden() && this.visible);
            this._bagShadow.visible = shadowVisible;
            if (shadowVisible) {
                this._bagShadow.x = Math.round(this.x);
                this._bagShadow.y = Math.round(this.y + 30);
            }
        }
        if (this._frontHitTimer !== undefined && this._frontHitTimer !== null) {
            this._frontHitTimer++;
            const base = this._frontHitBaseRotation || 0;
            const str = this._frontHitStrength || 0.1;
            // Tramos: 0-3f sube a +str, 3-8f baja a -str*0.5, 8-15f vuelve a 0 (elástico aprox.)
            if (this._frontHitTimer <= 3) {
                const p = this._frontHitTimer / 3;
                this.rotation = base + str * p;
            } else if (this._frontHitTimer <= 8) {
                const p = (this._frontHitTimer - 3) / 5;
                this.rotation = base + str - (str * 1.5) * p;
            } else if (this._frontHitTimer <= 15) {
                const p = (this._frontHitTimer - 8) / 7;
                const overshoot = Math.sin(p * Math.PI) * 0.03; // pequeño "rebote" elástico
                this.rotation = base - str * 0.5 * (1 - p) + overshoot * (1 - p);
            } else {
                this.rotation = base;
                this._frontHitTimer = null;
            }
        } else {
            // Idle: balanceo suave constante, como un saco de boxeo colgado
            // que nunca está del todo quieto. Solo cuando no se está
            // animando un golpe (si no, se pisarían las dos rotaciones).
            if (this._idleSwayPhase === undefined) {
                this._idleSwayPhase = Math.random() * Math.PI * 2; // desfase para que no todos los enemigos se muevan a la vez
            }
            this._idleSwayPhase += 0.025;
            const base = this._frontHitBaseRotation || 0;
            this.rotation = base + Math.sin(this._idleSwayPhase) * 0.025;
        }
    };

    //-------------------------------------------------------------------------
    // Animaciones sobre los aliados. createActors() de arriba no crea
    // Sprite_Actor (this._actorSprites = []), así que Spriteset_Battle
    // nunca encuentra un sprite para un Game_Actor y cualquier animación
    // que lo tenga como objetivo (habilidades de enemigos, curas, buffs)
    // se descarta en silencio. Aquí le decimos que el "sprite" de cada
    // aliado es su Sprite_PaulFront.
    //-------------------------------------------------------------------------
    const _Spriteset_Battle_findTargetSprite = Spriteset_Battle.prototype.findTargetSprite;
    Spriteset_Battle.prototype.findTargetSprite = function (target) {
        const found = _Spriteset_Battle_findTargetSprite.call(this, target);
        if (found) return found;
        if (target && target.isActor && target.isActor() && this._frontPartySprites) {
            return this._frontPartySprites.find(s => s._frontActorId === target.actorId())
                || this._paulSprite
                || null;
        }
        return null;
    };
})();

//=============================================================================
// Sección: BattleGauges
//=============================================================================

var BattleGauges = BattleGauges || {};

(() => {
    "use strict";

    const pluginName = "DreamlinkBattleStage";
    const params = PluginManager.parameters(pluginName);
    const BAR_W = Number(params.barWidth || 270);
    const BAR_H = Number(params.barHeight || 24);
    const MARGIN_RIGHT = Number(params.marginRight || 24);
    const MARGIN_TOP = Number(params.marginTop || 20);
    const BAR_GAP = Number(params.barGap || 14);
    const ENEMY_COLOR = String(params.enemyColor || "#ff3b46");
    const CHIP_COLOR = String(params.chipColor || "#fff359");

    const CHIP_LAG_FRAMES = 12;  // 0.2s antes de que el chip empiece a bajar
    const CHIP_TWEEN_FRAMES = 24; // 0.4s bajando
    const FLASH_FRAMES = 9;      // 0.15s de destello blanco
    const SHAKE_SEQUENCE = [
        { x: -4, frames: 2 }, { x: 4, frames: 3 }, { x: -2, frames: 3 }, { x: 0, frames: 2 }
    ];

    const NAME_H = 24;      // alto reservado para el texto del nombre
    const HP_TEXT_H = 40;   // alto reservado para el texto "HP: x / y" (con margen)
    const SLOT_TWEEN_FRAMES = 20; // ~0.33s a 60fps, cuánto tarda una barra en "subir" al hueco libre

    function paintEnemyPanel(ctx, width, height) {
        // Marco del enemigo: coincide con las cajas oscuras de la referencia.
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#78e0ff";
        ctx.fillRect(4, 0, width - 8, 2);
        ctx.fillRect(2, 2, width - 4, height - 4);
        ctx.fillRect(4, height - 2, width - 8, 2);
        ctx.fillStyle = "#0c1521";
        ctx.fillRect(5, 3, width - 10, height - 6);
        ctx.fillStyle = "#83e4f2";
        ctx.fillRect(7, 5, 5, 1); ctx.fillRect(6, 6, 1, 5);
        ctx.fillRect(width - 12, 5, 5, 1); ctx.fillRect(width - 7, 6, 1, 5);
        ctx.fillRect(7, height - 6, 5, 1); ctx.fillRect(6, height - 11, 1, 5);
        ctx.fillRect(width - 12, height - 6, 5, 1); ctx.fillRect(width - 7, height - 11, 1, 5);
    }

    function Sprite_EnemyHealthBar() {
        this.initialize(...arguments);
    }

    Sprite_EnemyHealthBar.prototype = Object.create(Sprite.prototype);
    Sprite_EnemyHealthBar.prototype.constructor = Sprite_EnemyHealthBar;

    // slot: posición inicial en la pila (0 = arriba).
    Sprite_EnemyHealthBar.prototype.initialize = function (slot, showName) {
        Sprite.prototype.initialize.call(this);
        this._showName = !!showName;
        this._enemyName = "";
        this._displayedRate = 1.0;
        this._targetRate = 1.0;
        this._tweenTimer = 0;
        this._tweenDuration = 15; // 0.25s a 60fps
        this._tweenFrom = 1.0;
        this._chipRate = 1.0;
        this._chipLagTimer = null;
        this._chipTweenTimer = null;
        this._chipTweenFrom = 1.0;
        this._flashTimer = 0;
        this._shakeIndex = null;
        this._shakeFrame = 0;
        this._shakeOffsetX = 0;
        this._currentHp = 0;
        this._maxHp = 0;
        this._initialized = false;
        const nameBlockH = NAME_H;
        this._blockH = nameBlockH + BAR_H + HP_TEXT_H + 12;
        this.bitmap = new Bitmap(BAR_W + 16, this._blockH);
        this.anchor.x = 1.0; // ancla a la derecha, para colgar del borde
        this.anchor.y = 0.0;
        this.baseX = Graphics.width - MARGIN_RIGHT;
        this.x = this.baseX;

        // Posición vertical: ya no es fija según el índice del enemigo en
        // la Base de Datos — es el "hueco" (slot) que le toca AHORA MISMO
        // entre los enemigos vivos, para que si uno cae, el/los que siguen
        // vivos suban a ocupar el espacio libre en vez de dejar un hueco
        // vacío. Ver setSlot() más abajo.
        this._slot = slot || 0;
        this._targetY = MARGIN_TOP + this._slot * (this._blockH + BAR_GAP);
        this.y = this._targetY;
        this._yTweenFrom = this._targetY;
        this._yTweenTimer = SLOT_TWEEN_FRAMES; // ya "acabado", sin animación pendiente
    };

    // Cambia el hueco que ocupa esta barra (llamado cada frame desde
    // Scene_Battle.update con la posición que le toque entre los enemigos
    // vivos). Si cambia de verdad, anima el desplazamiento en vez de
    // saltar de golpe.
    Sprite_EnemyHealthBar.prototype.setSlot = function (slot) {
        if (slot === this._slot) return;
        this._slot = slot;
        const newY = MARGIN_TOP + slot * (this._blockH + BAR_GAP);
        if (newY === this._targetY) return;
        this._yTweenFrom = this.y;
        this._targetY = newY;
        this._yTweenTimer = 0;
    };

    Sprite_EnemyHealthBar.prototype.setName = function (name) {
        if (this._enemyName !== name) {
            this._enemyName = name;
            this._redraw();
        }
    };

    Sprite_EnemyHealthBar.prototype.setHp = function (currentHp, maxHp) {
        const previousRate = this._targetRate;
        this._currentHp = currentHp;
        this._maxHp = maxHp;
        const rate = maxHp > 0 ? Math.max(0, Math.min(1, currentHp / maxHp)) : 0;

        if (!this._initialized) {
            // Primera vez: sin animación de daño, solo colocar la barra.
            this._initialized = true;
            this._displayedRate = rate;
            this._targetRate = rate;
            this._chipRate = rate;
        } else if (rate < previousRate) {
            this._targetRate = rate;
            this._tweenFrom = this._displayedRate;
            this._tweenTimer = 0;
            this._flashTimer = FLASH_FRAMES;
            this._shakeIndex = 0;
            this._shakeFrame = 0;
            this._chipLagTimer = CHIP_LAG_FRAMES;
            this._chipTweenTimer = null;
        } else if (rate > previousRate) {
            // Curación: el chip no debe quedar por detrás, salta directo.
            this._targetRate = rate;
            this._tweenFrom = this._displayedRate;
            this._tweenTimer = 0;
            this._chipRate = rate;
            this._chipLagTimer = null;
            this._chipTweenTimer = null;
        }
        this._redraw();
    };

    Sprite_EnemyHealthBar.prototype._easeOutCubic = function (t) {
        const inv = 1 - t;
        return 1 - inv * inv * inv;
    };

    Sprite_EnemyHealthBar.prototype.update = function () {
        Sprite.prototype.update.call(this);

        if (this._tweenTimer < this._tweenDuration) {
            this._tweenTimer++;
            const p = this._easeOutCubic(Math.min(1, this._tweenTimer / this._tweenDuration));
            this._displayedRate = this._tweenFrom + (this._targetRate - this._tweenFrom) * p;
        }

        // Deslizamiento hacia el hueco (slot) que le toque ahora, si cambió.
        if (this._yTweenTimer < SLOT_TWEEN_FRAMES) {
            this._yTweenTimer++;
            const p = this._easeOutCubic(Math.min(1, this._yTweenTimer / SLOT_TWEEN_FRAMES));
            this.y = this._yTweenFrom + (this._targetY - this._yTweenFrom) * p;
        }

        // Chip bar: se queda quieta CHIP_LAG_FRAMES y luego baja en CHIP_TWEEN_FRAMES.
        if (this._chipLagTimer !== null) {
            this._chipLagTimer--;
            if (this._chipLagTimer <= 0) {
                this._chipLagTimer = null;
                this._chipTweenTimer = 0;
                this._chipTweenFrom = this._chipRate;
            }
        } else if (this._chipTweenTimer !== null) {
            this._chipTweenTimer++;
            const p = Math.min(1, this._chipTweenTimer / CHIP_TWEEN_FRAMES);
            this._chipRate = this._chipTweenFrom + (this._targetRate - this._chipTweenFrom) * this._easeOutCubic(p);
            if (p >= 1) this._chipTweenTimer = null;
        }

        if (this._flashTimer > 0) this._flashTimer--;

        if (this._shakeIndex !== null) {
            this._shakeFrame++;
            const step = SHAKE_SEQUENCE[this._shakeIndex];
            this._shakeOffsetX = step.x;
            if (this._shakeFrame >= step.frames) {
                this._shakeFrame = 0;
                this._shakeIndex++;
                if (this._shakeIndex >= SHAKE_SEQUENCE.length) {
                    this._shakeIndex = null;
                    this._shakeOffsetX = 0;
                }
            }
            this.x = this.baseX + this._shakeOffsetX;
        } else {
            this.x = this.baseX;
        }

        this._redraw();
    };

    Sprite_EnemyHealthBar.prototype._redraw = function () {
        const bmp = this.bitmap;
        bmp.clear();

        const pad = 8;
        const nameBlockH = NAME_H;
        const ctx = bmp.context;
        paintEnemyPanel(ctx, bmp.width, this._blockH);

        bmp.fontSize = 20;
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = "#ffffff";
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 4;
        bmp.drawText(this._enemyName, pad, 2, BAR_W, NAME_H - 2, "left");

        const innerBarX = pad + 2;
        const innerBarY = nameBlockH + 2;
        const innerBarW = BAR_W - 4;
        const innerBarH = BAR_H - 4;
        bmp.fillRect(pad, nameBlockH, BAR_W, BAR_H, "#284052");
        bmp.fillRect(pad + 1, nameBlockH + 1, BAR_W - 2, BAR_H - 2, "#07101a");

        // Chip bar (daño residual), detrás de la barra principal
        const chipW = Math.round(innerBarW * this._chipRate);
        if (chipW > 0) bmp.fillRect(innerBarX, innerBarY, chipW, innerBarH, CHIP_COLOR);

        // Barra principal — blanca durante el destello de daño, su color normal el resto del tiempo
        const fillW = Math.round(innerBarW * this._displayedRate);
        if (fillW > 0) {
            bmp.fillRect(innerBarX, innerBarY, fillW, innerBarH, this._flashTimer > 0 ? "#ffffff" : ENEMY_COLOR);
            bmp.fillRect(innerBarX, innerBarY, fillW, 2, "rgba(255,255,255,0.28)");
        }

        bmp.fontSize = 26;
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = "#ffffff";
        bmp.outlineColor = "#000000";
        bmp.outlineWidth = 4;
        bmp.drawText(
            `HP: ${Math.ceil(this._currentHp)} / ${this._maxHp}`,
            pad, nameBlockH + BAR_H + 4, BAR_W, 34, "left"
        );
    };

    //-------------------------------------------------------------------------
    // Enganche a Scene_Battle
    //-------------------------------------------------------------------------
    const _Scene_Battle_createDisplayObjects = Scene_Battle.prototype.createDisplayObjects;
    Scene_Battle.prototype.createDisplayObjects = function () {
        _Scene_Battle_createDisplayObjects.call(this);
        const members = $gameTroop.members();
        this._enemyGauges = members.map((enemy, i) => {
            const bar = new Sprite_EnemyHealthBar(i, true);
            this.addChild(bar);
            return bar;
        });
    };

    const _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _Scene_Battle_update.call(this);
        if (!this._enemyGauges) return;
        const members = $gameTroop.members();
        let slot = 0;
        members.forEach((enemy, i) => {
            const bar = this._enemyGauges[i];
            if (!bar) return;
            if (enemy.isAlive()) {
                bar.setName(enemy.name());
                bar.setHp(enemy.hp, enemy.mhp);
                // El hueco es la posición entre los enemigos VIVOS (en el
                // mismo orden de la Base de Datos), no el índice fijo del
                // enemigo — así, si uno cae, los que le seguían suben para
                // ocupar su hueco en vez de dejarlo vacío.
                bar.setSlot(slot);
                bar.visible = true;
                slot++;
            } else {
                bar.visible = false;
            }
        });
    };
})();

//=============================================================================
// Sección: BattleCommandHud
//=============================================================================

var BattleCommandHud = BattleCommandHud || {};

(() => {
    "use strict";

    const pluginName = "DreamlinkBattleStage";
    const params = PluginManager.parameters(pluginName);
    const BOX_X = Number(params.boxX || 211);
    const BOX_Y = Number(params.boxY || 424);
    const BOX_SIZE = Number(params.boxSize || 288);
    const MULTI_PARTY_HUD_X_OFFSET = 67;
    const SLIDE_OFFSET = Number(params.slideDownOffset || 250);
    const ACTOR_NAME_OVERRIDE = String(params.actorName || "");

    const ICON_NORMAL = ["IconFight", "IconAbility", "IconItem"];
    const ICON_ON = ["IconFightOn", "IconAbilityOn", "IconItemOn"];

    function loadCrisp(name) {
        const bmp = ImageManager.loadPicture(name);
        bmp.addLoadListener(b => { b.smooth = false; });
        return bmp;
    }

    let _battlePanelBitmap = null;
    let _battlePanelReady = false;
    function loadBattlePanel() {
        if (_battlePanelBitmap) return _battlePanelBitmap;
        // Conserva exactamente la caja original blanca y negra.
        _battlePanelBitmap = loadCrisp("TextboxBg");
        _battlePanelReady = true;
        return _battlePanelBitmap;
    }

    function drawBattlePanelToContext(ctx, width, height) {
        const w = Math.max(16, Math.round(width));
        const h = Math.max(16, Math.round(height));
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, width, height);

        if (_battlePanelReady && w >= 24 && h >= 24) {
            const source = _battlePanelBitmap._canvas || _battlePanelBitmap.context.canvas;
            const corner = 12;
            const middle = 48 - corner * 2;
            const centerW = w - corner * 2;
            const centerH = h - corner * 2;
            // Nueve cortes: conservan la forma y los detalles de las esquinas
            // originales sin estirar la textura a lo ancho de cada panel.
            ctx.drawImage(source, 0, 0, corner, corner, 0, 0, corner, corner);
            ctx.drawImage(source, 48 - corner, 0, corner, corner, w - corner, 0, corner, corner);
            ctx.drawImage(source, 0, 48 - corner, corner, corner, 0, h - corner, corner, corner);
            ctx.drawImage(source, 48 - corner, 48 - corner, corner, corner, w - corner, h - corner, corner, corner);
            ctx.drawImage(source, corner, 0, middle, corner, corner, 0, centerW, corner);
            ctx.drawImage(source, corner, 48 - corner, middle, corner, corner, h - corner, centerW, corner);
            ctx.drawImage(source, 0, corner, corner, middle, 0, corner, corner, centerH);
            ctx.drawImage(source, 48 - corner, corner, corner, middle, w - corner, corner, corner, centerH);
            ctx.drawImage(source, corner, corner, middle, middle, corner, corner, centerW, centerH);
            return;
        }

        // Mientras carga la textura, se dibuja un respaldo con la misma
        // silueta escalonada y la misma paleta oscura/cian.
        ctx.fillStyle = "#276980";
        ctx.fillRect(4, 0, w - 8, 2);
        ctx.fillRect(2, 2, w - 4, h - 4);
        ctx.fillRect(4, h - 2, w - 8, 2);
        ctx.fillStyle = "#0d1927";
        ctx.fillRect(5, 3, w - 10, h - 6);
        ctx.fillStyle = "#83e4f2";
        ctx.fillRect(7, 5, 5, 1); ctx.fillRect(6, 6, 1, 5);
        ctx.fillRect(w - 12, 5, 5, 1); ctx.fillRect(w - 7, 6, 1, 5);
        ctx.fillRect(7, h - 6, 5, 1); ctx.fillRect(6, h - 11, 1, 5);
        ctx.fillRect(w - 12, h - 6, 5, 1); ctx.fillRect(w - 7, h - 11, 1, 5);
    }

    const _hudIconCache = {};
    function loadHudIcon(name) {
        if (_hudIconCache[name]) return _hudIconCache[name];
        const source = ImageManager.loadPicture(name);
        // ImageManager.loadPicture devuelve una Bitmap de tamaño 0 mientras
        // carga. El icono de destino tiene tamaño fijo y se muestrea al cargar.
        const icon = new Bitmap(16, 16);
        icon.smooth = false;
        source.addLoadListener(src => {
            const ctx = icon.context;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(src._canvas || src.context.canvas, 0, 0, 16, 16);
            const image = ctx.getImageData(0, 0, 16, 16);
            const data = image.data;
            const active = /On$/.test(name);
            for (let i = 0; i < data.length; i += 4) {
                if (data[i + 3] === 0) continue;
                if (data[i] > 165 && data[i + 1] > 165 && data[i + 2] > 165) data[i + 3] = 0;
                else if (active) { data[i] = 255; data[i + 1] = 44; data[i + 2] = 38; }
                else { data[i] = 89; data[i + 1] = 105; data[i + 2] = 242; }
            }
            ctx.putImageData(image, 0, 0);
            icon.smooth = false;
            icon._baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
            icon._baseTexture.update();
        });
        _hudIconCache[name] = icon;
        return icon;
    }

    function drawPixelPanel(bitmap, width, height) {
        const w = Math.max(16, Math.round(width || bitmap.width));
        const h = Math.max(16, Math.round(height || bitmap.height));
        const ctx = bitmap.context;
        if (!ctx) return;
        bitmap.clear();
        drawAllyPanelToContext(ctx, w, h);
        bitmap._baseTexture.update();
    }

    function drawAllyPanelToContext(ctx, width, height) {
        const w = Math.max(16, Math.round(width));
        const h = Math.max(16, Math.round(height));
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#78e0ff";
        ctx.fillRect(4, 0, w - 8, 2);
        ctx.fillRect(2, 2, w - 4, h - 4);
        ctx.fillRect(4, h - 2, w - 8, 2);
        ctx.fillStyle = "#0c1521";
        ctx.fillRect(5, 3, w - 10, h - 6);
        ctx.fillStyle = "#83e4f2";
        ctx.fillRect(7, 5, 5, 1); ctx.fillRect(6, 6, 1, 5);
        ctx.fillRect(w - 12, 5, 5, 1); ctx.fillRect(w - 7, 6, 1, 5);
        ctx.fillRect(7, h - 6, 5, 1); ctx.fillRect(6, h - 11, 1, 5);
        ctx.fillRect(w - 12, h - 6, 5, 1); ctx.fillRect(w - 7, h - 11, 1, 5);
    }

    function loadAllyPanel() {
        const panel = new Bitmap(48, 48);
        panel.smooth = false;
        drawAllyPanelToContext(panel.context, 48, 48);
        panel._baseTexture.update();
        return panel;
    }

    function setHudPortrait(sprite, actor, size) {
        const bitmap = actor.actorId() === 1
            ? loadCrisp("PaulPortrait")
            : ImageManager.loadFace(actor.faceName());
        const index = actor.actorId() === 1 ? 0 : actor.faceIndex();
        const frameSize = actor.actorId() === 1 ? 23 : 144;
        const sx = actor.actorId() === 1 ? 0 : (index % 4) * 144;
        const sy = actor.actorId() === 1 ? 0 : Math.floor(index / 4) * 144;
        bitmap.addLoadListener(b => { b.smooth = false; });
        sprite.bitmap = bitmap;
        sprite.setFrame(sx, sy, frameSize, frameSize);
        sprite.scale.set(size / frameSize, size / frameSize);
    }

    function hpMeterColor(rate) {
        return rate <= 0.25 ? "#f06469" : (rate <= 0.5 ? "#efc45a" : "#48df9a");
    }

    function meterHighlight(color) {
        if (color === "#48df9a") return "#a4f5c8";
        if (color === "#efc45a") return "#fff0b0";
        if (color === "#f06469") return "#ffc0b8";
        return "#bbc5ff";
    }

    function drawPixelMeter(bitmap, width, height, rate, color, lagRate) {
        const w = Math.round(width);
        const h = Math.round(height);
        const fillW = Math.round(Math.max(0, Math.min(1, rate)) * Math.max(0, w - 4));
        bitmap.clear();
        bitmap.fillRect(0, 0, w, h, "#284052");
        bitmap.fillRect(1, 1, w - 2, h - 2, "#07101a");
        if (lagRate !== undefined && lagRate !== null) {
            const lagW = Math.round(Math.max(0, Math.min(1, lagRate)) * Math.max(0, w - 4));
            if (lagW > 0) bitmap.fillRect(2, 2, lagW, h - 4, "#bd8b3b");
        }
        if (fillW > 0) {
            bitmap.fillRect(2, 2, fillW, h - 4, color);
            bitmap.fillRect(2, 2, fillW, Math.min(2, h - 4), meterHighlight(color));
        }
    }

    //-------------------------------------------------------------------------
    // Sprite_CommandHud
    //-------------------------------------------------------------------------
    function Sprite_CommandHud() {
        this.initialize(...arguments);
    }
    Sprite_CommandHud.prototype = Object.create(Sprite.prototype);
    Sprite_CommandHud.prototype.constructor = Sprite_CommandHud;

    Sprite_CommandHud.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this.visible = false;
        this._isSlidDown = false;
        this._partyLayoutOffsetY = 0;
        this._buildParts();
    };

    Sprite_CommandHud.prototype._buildParts = function () {
        const left = Math.round(BOX_X - BOX_SIZE / 2);
        const top = Math.round(BOX_Y - BOX_SIZE / 2);
        const pad = Math.round(BOX_SIZE * 0.06);

        this._bg = new Sprite(loadBattlePanel());
        this._bg.anchor.set(0.5, 0.5);
        this._bg.x = BOX_X;
        this._bg.y = BOX_Y;
        this._bg.scale.set(BOX_SIZE / 48, BOX_SIZE / 48);
        this.addChild(this._bg);

        const portraitSize = Math.round(BOX_SIZE * 0.32);
        this._portrait = new Sprite();
        this._portrait.anchor.set(0, 0);
        this._portrait.x = left + pad;
        this._portrait.y = top + pad;
        this._portrait.scale.set(portraitSize / 23, portraitSize / 23);
        this._portraitSize = portraitSize;
        this.addChild(this._portrait);

        const colX = Math.round(this._portrait.x + portraitSize + BOX_SIZE * 0.035);
        const colW = Math.round((left + BOX_SIZE - pad) - colX);

        this._nameSprite = new Sprite(new Bitmap(colW, 36));
        this._nameSprite.bitmap.smooth = false;
        this._nameSprite.x = colX;
        this._nameSprite.y = this._portrait.y - 2;
        this.addChild(this._nameSprite);
        this._redrawName();

        this._hpBarW = Math.max(Math.round(colW), 10);
        this._hpBarH = Math.round(BOX_SIZE * 0.06);
        this._hpDisplayedRate = 1.0;
        this._hpTweenTimer = 0;
        this._hpTweenDuration = 15;
        this._hpTweenFrom = 1.0;
        this._hpTargetRate = 1.0;
        this._hpChipRate = 1.0;
        this._hpChipLagTimer = null;
        this._hpChipTweenTimer = null;
        this._hpChipTweenFrom = 1.0;
        this._hpFlashTimer = 0;
        this._hpShakeIndex = null;
        this._hpShakeFrame = 0;
        this._hpInitialized = false;
        this._hpBarBaseX = colX;

        this._hpBarContainer = new Sprite();
        this._hpBarContainer.x = this._hpBarBaseX;
        this._hpBarContainer.y = Math.round(this._nameSprite.y + 38);
        this.addChild(this._hpBarContainer);

        this._hpBarBmp = new Bitmap(this._hpBarW, this._hpBarH);
        this._hpBarBmp.smooth = false;
        this._hpBarSprite = new Sprite(this._hpBarBmp);
        this._hpBarContainer.addChild(this._hpBarSprite);

        this._hpTextSprite = new Sprite(new Bitmap(this._hpBarW, 24));
        this._hpTextSprite.bitmap.smooth = false;
        this._hpTextSprite.y = this._hpBarH + 4;
        this._hpBarContainer.addChild(this._hpTextSprite);

        // SP reutiliza el recurso TP de MZ, que ya pagan las habilidades.
        this._spBarW = this._hpBarW;
        this._spBarH = Math.max(7, Math.round(BOX_SIZE * 0.028));
        this._spBarContainer = new Sprite();
        this._spBarContainer.x = colX;
        this._spBarContainer.y = this._hpBarContainer.y + this._hpBarH + 30;
        this.addChild(this._spBarContainer);
        this._spBarBmp = new Bitmap(this._spBarW, this._spBarH);
        this._spBarBmp.smooth = false;
        this._spBarSprite = new Sprite(this._spBarBmp);
        this._spBarContainer.addChild(this._spBarSprite);
        this._spTextSprite = new Sprite(new Bitmap(this._spBarW, 22));
        this._spTextSprite.bitmap.smooth = false;
        this._spTextSprite.y = this._spBarH + 2;
        this._spBarContainer.addChild(this._spTextSprite);

        const rowBottom = Math.max(
            this._portrait.y + portraitSize,
            this._spBarContainer.y + this._spBarH + 24
        );
        const iconMargin = pad;
        const iconSpacing = Math.round(BOX_SIZE * 0.035);
        const iconsAreaW = (left + BOX_SIZE - iconMargin) - (left + iconMargin);
        const iconSize = Math.round((iconsAreaW - iconSpacing * 2) / 3);
        const startX = left + iconMargin;
        const iconY = Math.round(rowBottom + BOX_SIZE * 0.02);

        this._icons = [];
        for (let i = 0; i < 3; i++) {
            const iconX = Math.round(startX + i * (iconSize + iconSpacing));
            const icon = new Sprite(loadHudIcon(ICON_NORMAL[i]));
            icon.anchor.set(0, 0);
            icon.x = iconX;
            icon.y = iconY;
            icon.scale.set(iconSize / icon.bitmap.width, iconSize / icon.bitmap.height);
            icon.roundPixels = true;
            icon._iconIndex = i;
            this.addChild(icon);
            this._icons.push(icon);
        }

        const arrowH = Math.round(iconSize * 0.5);
        this._arrow = new Sprite(new Bitmap(iconSize, arrowH));
        this._arrow.bitmap.smooth = false;
        this._arrow.bitmap.fontSize = Math.max(12, Math.round(iconSize * 0.45));
        this._arrow.bitmap.fontFace = CustomFont.FAMILY;
        this._arrow.bitmap.textColor = "#000000";
        this._arrow.bitmap.outlineWidth = 0;
        this._arrow.bitmap.drawText("▲", 0, 0, iconSize, arrowH, "center");
        this._arrow.y = Math.round(iconY + iconSize + 2);
        this.addChild(this._arrow);

        this._iconSize = iconSize;
        this._iconStartX = startX;
        this._iconSpacing = iconSpacing;
    };

    Sprite_CommandHud.prototype.setSlideMode = function(isSlidDown) {
        this._isSlidDown = isSlidDown;
    };

    Sprite_CommandHud.prototype.setPartyLayout = function(isMultiActorParty) {
        const offset = 0;
        if (this._partyLayoutOffsetY !== offset) {
            this._partyLayoutOffsetY = offset;
            this.y = this._isSlidDown ? SLIDE_OFFSET : offset;
        }
        this.x = isMultiActorParty ? -MULTI_PARTY_HUD_X_OFFSET : 0;
    };

    Sprite_CommandHud.prototype.update = function() {
        Sprite.prototype.update.call(this);

        const targetY = this._isSlidDown ? SLIDE_OFFSET : this._partyLayoutOffsetY;
        if (this.y !== targetY) {
            this.y += (targetY - this.y) * 0.25;
            if (Math.abs(targetY - this.y) < 0.5) {
                this.y = targetY;
            }
        }
    };

    Sprite_CommandHud.prototype._easeOutCubic = function (t) {
        const inv = 1 - t;
        return 1 - inv * inv * inv;
    };

    const HP_CHIP_LAG_FRAMES = 12;   
    const HP_CHIP_TWEEN_FRAMES = 24; 
    const HP_FLASH_FRAMES = 9;       
    const HP_SHAKE_SEQUENCE = [
        { x: -4, frames: 2 }, { x: 4, frames: 3 }, { x: -2, frames: 3 }, { x: 0, frames: 2 }
    ];

    Sprite_CommandHud.prototype.setHp = function (currentHp, maxHp) {
        const previousRate = this._hpTargetRate;
        const rate = maxHp > 0 ? Math.max(0, Math.min(1, currentHp / maxHp)) : 0;

        if (!this._hpInitialized) {
            this._hpInitialized = true;
            this._hpDisplayedRate = rate;
            this._hpTargetRate = rate;
            this._hpChipRate = rate;
        } else if (rate < previousRate) {
            this._hpTargetRate = rate;
            this._hpTweenFrom = this._hpDisplayedRate;
            this._hpTweenTimer = 0;
            this._hpFlashTimer = HP_FLASH_FRAMES;
            this._hpShakeIndex = 0;
            this._hpShakeFrame = 0;
            this._hpChipLagTimer = HP_CHIP_LAG_FRAMES;
            this._hpChipTweenTimer = null;
        } else if (rate > previousRate) {
            this._hpTargetRate = rate;
            this._hpTweenFrom = this._hpDisplayedRate;
            this._hpTweenTimer = 0;
            this._hpChipRate = rate;
            this._hpChipLagTimer = null;
            this._hpChipTweenTimer = null;
        }

        if (this._hpTweenTimer < this._hpTweenDuration) {
            this._hpTweenTimer++;
            const p = this._easeOutCubic(Math.min(1, this._hpTweenTimer / this._hpTweenDuration));
            this._hpDisplayedRate = this._hpTweenFrom + (this._hpTargetRate - this._hpTweenFrom) * p;
        }

        if (this._hpChipLagTimer !== null) {
            this._hpChipLagTimer--;
            if (this._hpChipLagTimer <= 0) {
                this._hpChipLagTimer = null;
                this._hpChipTweenTimer = 0;
                this._hpChipTweenFrom = this._hpChipRate;
            }
        } else if (this._hpChipTweenTimer !== null) {
            this._hpChipTweenTimer++;
            const p = Math.min(1, this._hpChipTweenTimer / HP_CHIP_TWEEN_FRAMES);
            this._hpChipRate = this._hpChipTweenFrom + (this._hpTargetRate - this._hpChipTweenFrom) * this._easeOutCubic(p);
            if (p >= 1) this._hpChipTweenTimer = null;
        }

        if (this._hpFlashTimer > 0) this._hpFlashTimer--;

        if (this._hpShakeIndex !== null) {
            this._hpShakeFrame++;
            const step = HP_SHAKE_SEQUENCE[this._hpShakeIndex];
            this._hpBarContainer.x = this._hpBarBaseX + step.x;
            if (this._hpShakeFrame >= step.frames) {
                this._hpShakeFrame = 0;
                this._hpShakeIndex++;
                if (this._hpShakeIndex >= HP_SHAKE_SEQUENCE.length) {
                    this._hpShakeIndex = null;
                    this._hpBarContainer.x = this._hpBarBaseX;
                }
            }
        } else {
            this._hpBarContainer.x = this._hpBarBaseX;
        }

        const bmp = this._hpBarBmp;
        const hpColor = hpMeterColor(this._hpDisplayedRate);
        drawPixelMeter(bmp, this._hpBarW, this._hpBarH, this._hpDisplayedRate,
            this._hpFlashTimer > 0 ? "#ffffff" : hpColor, this._hpChipRate);

        const textBmp = this._hpTextSprite.bitmap;
        textBmp.clear();
        textBmp.fontSize = 18;
        textBmp.fontFace = CustomFont.FAMILY;
        textBmp.textColor = "#000000";
        textBmp.outlineWidth = 0;
        CustomFont.sharpDrawText(textBmp, `HP: ${Math.ceil(currentHp)} / ${maxHp}`, 0, 0, this._hpBarW, 24, "left");
    };

    Sprite_CommandHud.prototype.setSp = function (currentSp, maxSp) {
        const rate = maxSp > 0 ? Math.max(0, Math.min(1, currentSp / maxSp)) : 0;
        drawPixelMeter(this._spBarBmp, this._spBarW, this._spBarH, rate, "#5969f2");

        const bmp = this._spTextSprite.bitmap;
        bmp.clear();
        bmp.fontSize = 16;
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = "#30304a";
        bmp.outlineWidth = 0;
        CustomFont.sharpDrawText(bmp, `SP: ${Math.ceil(currentSp)} / ${maxSp}`, 0, 0, this._spBarW, 22, "left");
    };

    Sprite_CommandHud.prototype._setPortrait = function (actor) {
        setHudPortrait(this._portrait, actor, this._portraitSize);
    };

    Sprite_CommandHud.prototype.setActor = function (actor) {
        if (!actor) return;
        if (this._displayActorId !== actor.actorId()) {
            this._displayActorId = actor.actorId();
            this._hpInitialized = false;
            this._hpTweenTimer = 0;
            this._hpChipLagTimer = null;
            this._hpChipTweenTimer = null;
            this._hpShakeIndex = null;
            this._hpBarContainer.x = this._hpBarBaseX;
            this._setPortrait(actor);
            this._redrawName(actor);
        }
        this.setHp(actor.hp, actor.mhp);
        this.setSp(actor.mp, actor.mmp);
    };

    Sprite_CommandHud.prototype._redrawName = function (actor) {
        actor = actor || $gameParty.leader();
        const name = ACTOR_NAME_OVERRIDE || (actor ? actor.name() : "");
        const bmp = this._nameSprite.bitmap;
        bmp.clear();
        bmp.fontSize = 31;
        bmp.fontFace = CustomFont.FAMILY;
        bmp.textColor = "#000000";
        bmp.outlineWidth = 0;
        CustomFont.sharpDrawText(bmp, name, 0, 0, bmp.width, 36, "left");
    };

    Sprite_CommandHud.prototype.setSelectedIndex = function (index) {
        for (const icon of this._icons) {
            const bmpName = icon._iconIndex === index ? ICON_ON[icon._iconIndex] : ICON_NORMAL[icon._iconIndex];
            const wantOn = icon._iconIndex === index;
            if (icon._on !== wantOn) {
                icon._on = wantOn;
                icon.bitmap = loadHudIcon(bmpName);
            }
        }
        if (index >= 0 && index < 3) {
            this._arrow.visible = true;
            this._arrow.x = Math.round(this._iconStartX + index * (this._iconSize + this._iconSpacing) + (this._iconSize / 2) - (this._arrow.width / 2));
        } else {
            this._arrow.visible = false;
        }
    };

    function Sprite_PartyHpHud() {
        this.initialize(...arguments);
    }
    Sprite_PartyHpHud.prototype = Object.create(Sprite.prototype);
    Sprite_PartyHpHud.prototype.constructor = Sprite_PartyHpHud;

    Sprite_PartyHpHud.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this.bitmap = new Bitmap(292, 200);
        this.x = 18;
        this.y = 18;
        this._lastState = "";
        this.visible = false;
    };

    Sprite_PartyHpHud.prototype.update = function () {
        Sprite.prototype.update.call(this);
        const scene = SceneManager._scene;
        const activeActor = BattleManager.actor() || $gameParty.leader();
        const members = $gameParty.battleMembers().filter(actor => actor !== activeActor);
        const partyActionsCommitted = BattleManager._phase === "turn" || BattleManager._phase === "action";
        this.visible = members.length > 0 && !(scene && scene._dodgeActive) && !partyActionsCommitted;
        if (!this.visible) return;

        const state = `${_battlePanelReady ? 1 : 0}:` + members.map(actor => `${actor.actorId()}:${actor.name()}:${actor.hp}:${actor.mhp}:${actor.mp}:${actor.mmp}`).join("|");
        if (state === this._lastState) return;
        this._lastState = state;

        const bmp = this.bitmap;
        const ctx = bmp.context;
        const rowHeight = 60;
        const panelHeight = members.length * rowHeight + 10;
        drawPixelPanel(bmp, bmp.width, panelHeight);

        bmp.fontFace = CustomFont.FAMILY;
        bmp.outlineColor = "#000000";
        // El panel es blanco con texto negro; un outline negro aquí duplica
        // los trazos y vuelve ilegibles los rótulos pequeños.
        bmp.outlineWidth = 0;
        members.forEach((actor, index) => {
            const y = 6 + index * rowHeight;
            const hpBarY = y + 20;
            const spBarY = y + 45;
            bmp.fontSize = 17;
            bmp.textColor = "#ffffff";
            bmp.drawText(actor.name(), 10, y, 128, 21, "left");
            bmp.textColor = "#eaf6fa";
            bmp.drawText(`HP ${actor.hp} / ${actor.mhp}`, 132, y, 148, 21, "right");
            const rate = actor.mhp > 0 ? Math.max(0, Math.min(1, actor.hp / actor.mhp)) : 0;
            ctx.fillStyle = "#284052";
            ctx.fillRect(10, hpBarY, 270, 8);
            ctx.fillStyle = "#07101a";
            ctx.fillRect(11, hpBarY + 1, 268, 6);
            const color = hpMeterColor(rate);
            ctx.fillStyle = color;
            ctx.fillRect(12, hpBarY + 2, Math.round(266 * rate), 4);
            ctx.fillStyle = meterHighlight(color);
            ctx.fillRect(12, hpBarY + 2, Math.round(266 * rate), 1);

            bmp.fontSize = 14;
            bmp.textColor = "#cbd4ff";
            bmp.drawText(`SP ${actor.mp} / ${actor.mmp}`, 10, y + 29, 270, 17, "left");
            ctx.fillStyle = "#284052";
            ctx.fillRect(10, spBarY, 270, 7);
            ctx.fillStyle = "#07101a";
            ctx.fillRect(11, spBarY + 1, 268, 5);
            const spRate = actor.mmp > 0 ? Math.max(0, Math.min(1, actor.mp / actor.mmp)) : 0;
            ctx.fillStyle = "#5969f2";
            ctx.fillRect(12, spBarY + 2, Math.round(266 * spRate), 3);
            ctx.fillStyle = "#bbc5ff";
            ctx.fillRect(12, spBarY + 2, Math.round(266 * spRate), 1);

            if (index < members.length - 1) {
                ctx.fillStyle = "#203346";
                ctx.fillRect(8, y + rowHeight - 2, bmp.width - 16, 1);
            }
        });
        bmp._baseTexture.update();
    };

    function Sprite_PartyDodgeHud() {
        this.initialize(...arguments);
    }
    Sprite_PartyDodgeHud.prototype = Object.create(Sprite.prototype);
    Sprite_PartyDodgeHud.prototype.constructor = Sprite_PartyDodgeHud;

    Sprite_PartyDodgeHud.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this._visibleHeight = 108;
        this.x = 0;
        this.y = Graphics.height + 144;
        this._shown = false;
        this._lastState = "";
        // Durante la esquiva, las tarjetas del grupo usan la caja original.
        this._cardBgBitmap = loadBattlePanel();
        this.visible = false;
    };

    Sprite_PartyDodgeHud.prototype.update = function () {
        Sprite.prototype.update.call(this);
        const scene = SceneManager._scene;
        const members = $gameParty.battleMembers();
        const allies = members.filter(actor => actor.actorId() !== 1);
        const partyActionsCommitted = BattleManager._phase === "turn" || BattleManager._phase === "action";
        const wantsVisible = !!(scene && partyActionsCommitted && allies.length > 0);
        this.visible = wantsVisible || this._shown;
        if (wantsVisible) this._shown = true;

        if (wantsVisible) {
            const state = allies.map(actor => `${actor.actorId()}:${actor.name()}:${actor.hp}:${actor.mhp}:${actor.mp}:${actor.mmp}`).join("|");
            if (state !== this._lastState) {
                this._lastState = state;
                this._redraw(allies);
            }
            // Ancla las tarjetas al panel de Paul durante el desplazamiento.
            // El borde inferior de pantalla dejaba las barras 17 px más abajo.
            const targetY = Math.round(BOX_Y - BOX_SIZE / 2) + SLIDE_OFFSET;
            this.y += (targetY - this.y) * 0.24;
        } else if (this._shown) {
            this.y += (Graphics.height + 144 - this.y) * 0.24;
            if (this.y >= Graphics.height + 136) {
                this.y = Graphics.height + 144;
                this._shown = false;
                this.visible = false;
            }
        }
    };

    Sprite_PartyDodgeHud.prototype._redraw = function (members) {
        for (const child of this._cardSprites || []) this.removeChild(child);
        this._cardSprites = [];
        // Cada tarjeta reutiliza el panel pixelado y los medidores del HUD
        // principal, con el retrato correspondiente a su personaje.
        const hudPad = Math.round(BOX_SIZE * 0.06);
        const portraitSize = Math.round(BOX_SIZE * 0.32);
        const colX = Math.round(hudPad + portraitSize + BOX_SIZE * 0.035);
        const colW = Math.max(Math.round((BOX_SIZE - hudPad) - colX), 10);
        const nameY = hudPad - 2;
        const hpBarY = nameY + 38;
        const hpBarH = Math.round(BOX_SIZE * 0.06);
        const spBarY = hpBarY + hpBarH + 30;
        const spBarH = Math.max(7, Math.round(BOX_SIZE * 0.028));
        const partyMembers = $gameParty.battleMembers();
        const partyHasPaul = partyMembers.some(actor => actor.actorId() === 1);
        const commandHudLeft = Math.round(BOX_X - BOX_SIZE / 2) - (partyHasPaul && partyMembers.length > 1 ? MULTI_PARTY_HUD_X_OFFSET : 0);
        const startX = partyHasPaul ? commandHudLeft + BOX_SIZE : 10;
        const cardWidth = BOX_SIZE;
        const cardGap = 1;
        members.forEach((actor, index) => {
            const x = Math.round(startX + index * (cardWidth + cardGap));
            const card = new Sprite();
            card.x = x;
            card.y = 0;
            this.addChild(card);
            this._cardSprites.push(card);

            const frame = new Sprite(this._cardBgBitmap);
            frame.anchor.set(0, 0);
            frame.x = 0;
            frame.y = 0;
            frame.scale.set(BOX_SIZE / 48, BOX_SIZE / 48);
            card.addChild(frame);

            const portrait = new Sprite();
            portrait.anchor.set(0, 0);
            portrait.x = hudPad;
            portrait.y = hudPad;
            setHudPortrait(portrait, actor, portraitSize);
            card.addChild(portrait);

            const nameSprite = new Sprite(new Bitmap(colW, 36));
            nameSprite.bitmap.smooth = false;
            nameSprite.bitmap.fontFace = CustomFont.FAMILY;
            nameSprite.bitmap.fontSize = 31;
            nameSprite.bitmap.textColor = "#000000";
            nameSprite.bitmap.outlineWidth = 0;
            nameSprite.x = colX;
            nameSprite.y = nameY;
            CustomFont.sharpDrawText(nameSprite.bitmap, actor.name(), 0, 0, colW, 36, "left");
            card.addChild(nameSprite);

            const hpRate = actor.mhp > 0 ? Math.max(0, Math.min(1, actor.hp / actor.mhp)) : 0;
            const spRate = actor.mmp > 0 ? Math.max(0, Math.min(1, actor.mp / actor.mmp)) : 0;

            const hpBarBitmap = new Bitmap(colW, hpBarH);
            hpBarBitmap.smooth = false;
            const hpColor = hpMeterColor(hpRate);
            drawPixelMeter(hpBarBitmap, colW, hpBarH, hpRate, hpColor);
            const hpBar = new Sprite(hpBarBitmap);
            hpBar.x = colX;
            hpBar.y = hpBarY;
            card.addChild(hpBar);

            const hpText = new Sprite(new Bitmap(colW, 24));
            hpText.bitmap.smooth = false;
            hpText.bitmap.fontSize = 18;
            hpText.bitmap.fontFace = CustomFont.FAMILY;
            hpText.bitmap.textColor = "#000000";
            hpText.bitmap.outlineWidth = 0;
            hpText.x = colX;
            hpText.y = hpBarY + hpBarH + 4;
            CustomFont.sharpDrawText(hpText.bitmap, `HP: ${Math.ceil(actor.hp)} / ${actor.mhp}`, 0, 0, colW, 24, "left");
            card.addChild(hpText);

            const spBarBitmap = new Bitmap(colW, spBarH);
            spBarBitmap.smooth = false;
            drawPixelMeter(spBarBitmap, colW, spBarH, spRate, "#5969f2");
            const spBar = new Sprite(spBarBitmap);
            spBar.x = colX;
            spBar.y = spBarY;
            card.addChild(spBar);

            const spText = new Sprite(new Bitmap(colW, 22));
            spText.bitmap.smooth = false;
            spText.bitmap.fontSize = 16;
            spText.bitmap.fontFace = CustomFont.FAMILY;
            spText.bitmap.textColor = "#30304a";
            spText.bitmap.outlineWidth = 0;
            spText.x = colX;
            spText.y = spBarY + spBarH + 2;
            CustomFont.sharpDrawText(spText.bitmap, `SP: ${Math.ceil(actor.mp)} / ${actor.mmp}`, 0, 0, colW, 22, "left");
            card.addChild(spText);
        });
    };

    //-------------------------------------------------------------------------
    // Enganche a Scene_Battle
    //-------------------------------------------------------------------------
    const _Scene_Battle_createDisplayObjects = Scene_Battle.prototype.createDisplayObjects;
    Scene_Battle.prototype.createDisplayObjects = function () {
        _Scene_Battle_createDisplayObjects.call(this);
        this._commandHud = new Sprite_CommandHud();
        this.addChild(this._commandHud);
        this._partyHpHud = new Sprite_PartyHpHud();
        this.addChild(this._partyHpHud);
        this._partyDodgeHud = new Sprite_PartyDodgeHud();
        this.addChild(this._partyDodgeHud);
    };

    const _Scene_Battle_createActorCommandWindow = Scene_Battle.prototype.createActorCommandWindow;
    Scene_Battle.prototype.createActorCommandWindow = function () {
        _Scene_Battle_createActorCommandWindow.call(this);
        if (this._actorCommandWindow) {
            this._actorCommandWindow.opacity = 0;
            this._actorCommandWindow.backOpacity = 0;
            this._actorCommandWindow.contentsOpacity = 0;
            this._actorCommandWindow.x = -1000;
        }
    };

    const _Scene_Battle_createPartyCommandWindow = Scene_Battle.prototype.createPartyCommandWindow;
    Scene_Battle.prototype.createPartyCommandWindow = function () {
        _Scene_Battle_createPartyCommandWindow.call(this);
        if (this._partyCommandWindow) {
            this._partyCommandWindow.opacity = 0;
            this._partyCommandWindow.backOpacity = 0;
            this._partyCommandWindow.contentsOpacity = 0;
            this._partyCommandWindow.x = -1000;
        }
    };

    const _Scene_Battle_createStatusWindow = Scene_Battle.prototype.createStatusWindow;
    Scene_Battle.prototype.createStatusWindow = function () {
        _Scene_Battle_createStatusWindow.call(this);
        if (this._statusWindow) {
            this._statusWindow.opacity = 0;
            this._statusWindow.backOpacity = 0;
            this._statusWindow.contentsOpacity = 0;
            this._statusWindow.x = -1000;
        }
    };

    Window_BattleStatus.prototype.placeBasicGauges = function (actor, x, y) {
        this.placeGauge(actor, "mp", x, y);
        if ($dataSystem.optDisplayTp) {
            this.placeGauge(actor, "tp", x, y + this.gaugeLineHeight());
        }
    };

    Window_ActorCommand.prototype.maxCols = function () {
        return this._list ? this.maxItems() : 1;
    };

    // El HUD solo tiene tres botones: Luchar, Habilidad (tipo Especial) y Objeto.
    // Defender se omite y la habilidad conserva el tipo requerido por MZ.
    Window_ActorCommand.prototype.makeCommandList = function () {
        if (!this._actor) return;
        this.addCommand(TextManager.fight, "attack", this._actor.canAttack());
        const canUseSpecial = this._actor.skillTypes().includes(2) && !this._actor.isSkillTypeSealed(2);
        this.addCommand(TextManager.skill, "skill", canUseSpecial, 2);
        this.addCommand(TextManager.item, "item");
    };

    const _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _Scene_Battle_update.call(this);
        this._updateCommandHud();
    };

    Scene_Battle.prototype._updateCommandHud = function () {
        if (!this._commandHud || !this._actorCommandWindow) return;
        const win = this._actorCommandWindow;
        const partyWin = this._partyCommandWindow;
        const statusWin = this._statusWindow;

        const actorActive = win.active && win.openness > 0;
        const partyActive = partyWin && partyWin.active && partyWin.openness > 0;

        const isSkillOrItemListOpen = [this._skillWindow, this._itemWindow].some(
            subWindow => subWindow && subWindow.visible && subWindow.openness > 0
        );
        const isTargetingNonAttack = win.currentSymbol() !== "attack" && [
            this._actorWindow,
            this._enemyWindow
        ].some(subWindow => subWindow && subWindow.visible && subWindow.openness > 0);
        const isSubWindowActive = isSkillOrItemListOpen || isTargetingNonAttack;

        const messageActive = $gameMessage.isBusy() ||
            (this._messageWindow && this._messageWindow.visible && this._messageWindow.openness > 0);
        if (messageActive) {
            this._commandHud.visible = false;
            this._commandHud.setSlideMode(false);
            return;
        }

        win.opacity = 0;
        win.backOpacity = 0;
        win.contentsOpacity = 0;
        if (partyWin) {
            partyWin.opacity = 0;
            partyWin.backOpacity = 0;
            partyWin.contentsOpacity = 0;
        }
        if (statusWin) {
            statusWin.opacity = 0;
            statusWin.backOpacity = 0;
            statusWin.contentsOpacity = 0;
            statusWin.x = -1000;
        }

        if (!isSubWindowActive) {
            this._commandHud.visible = true;
            this._commandHud.setPartyLayout($gameParty.battleMembers().length >= 2);
            const activeActor = BattleManager.actor() || $gameParty.leader();
            this._commandHud.setActor(activeActor);

            // AÑADIDO: Comprueba si el motor de batalla está ejecutando una acción
            const isActionRunning = BattleManager._phase === "turn" || BattleManager._phase === "action";

            // MODIFICADO: Mantiene la HUD abajo si hay combo, esquiva, o si la acción está en progreso
            if (this._comboActive || this._dodgeActive || isActionRunning) {
                this._commandHud.setSlideMode(true);
                this._commandHud.setSelectedIndex(-1);
            } else {
                this._commandHud.setSlideMode(false);
                if (actorActive) {
                    this._commandHud.setSelectedIndex(win.index());
                } else {
                    this._commandHud.setSelectedIndex(0);
                }
            }
        } else {
            this._commandHud.visible = false;
            this._commandHud.setSlideMode(false);
        }
    };

    Scene_Battle.prototype.startPartyCommandSelection = function() {
        this.selectNextCommand();
    };

})();

//=============================================================================
// Sección: PatronFilter
//=============================================================================

var PatronFilter = PatronFilter || {};

(() => {
    "use strict";

    const params = PluginManager.parameters("DreamlinkBattleStage");
    const golpeCuando = params.golpeCuando || "hacer";
    const intensidadGolpe = Number(params.intensidadGolpe || 1);

    // GLSL ES 1.00 (WebGL1, lo que usa PIXI 5 en MZ por defecto)
    const fragmentShader = `
        #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
        #else
        precision mediump float;
        #endif

        varying vec2 vTextureCoord;

        uniform float time;
        uniform float speed;
        uniform float waveFreq;
        uniform float waveAmp;
        uniform float scrollX;
        uniform float scrollY;
        uniform float pattern;     // 0 = rayas, 1 = cuadros, 2 = rombos
        uniform float pixelSize;
        uniform float screenAspect;
        uniform vec3  colorBase;
        uniform vec3  colorVariacion;
        uniform vec3  colorFrecuencia;
        uniform vec3  colorFase;

        uniform float layerMix;    // peso de la segunda capa
        uniform float colorLevels; // niveles por canal, 0 = sin cuantizar
        uniform float vignette;
        uniform float scanlines;
        uniform float hit;         // 0 a 1, decae solo en update()
        uniform float hitInvert;   // 1 = el golpe fuerte invierte colores
        uniform vec3  hitColor;

        vec3 palette(float t) {
            return colorBase + colorVariacion * cos(6.28318 * (colorFrecuencia * t + colorFase));
        }

        float patron(vec2 uv) {
            if (pattern < 0.5) {
                // rayas
                return step(0.5, mod((uv.x + uv.y) * 8.0, 1.0));
            } else if (pattern < 1.5) {
                // cuadros
                vec2 g = floor(uv * 8.0);
                return mod(g.x + g.y, 2.0);
            }
            // rombos
            vec2 g = fract(uv * 6.0) - 0.5;
            return step(0.35, 1.0 - (abs(g.x) + abs(g.y)));
        }

        // Una capa completa: ondulación, patrón y color.
        // dir invierte el sentido del movimiento, fase desfasa las ondas.
        vec3 capa(vec2 uv, float fase, float dir) {
            float t = time * dir;
            float w = waveAmp * (1.0 + hit * 3.0);

            uv.x += t * scrollX + sin(uv.y * waveFreq + t * speed + fase) * w;
            uv.y += t * scrollY + sin(uv.x * waveFreq * 0.7 + t * speed * 0.8 + fase) * w * 0.5;

            float cell = patron(uv);

            float tc = uv.x * 0.15 + uv.y * 0.10 + t * 0.06;
            vec3 colA = palette(tc);
            vec3 colB = palette(tc + 0.30);
            return mix(colA, colB, cell * 0.55);
        }

        void main(void) {
            // Normaliza ambos ejes a unidades de píxel cuadradas. Sin esta
            // corrección, las celdas se estiran cuando el fondo no es 1:1.
            float aspect = max(screenAspect, 0.001);
            vec2 pixelCount = vec2(pixelSize * aspect, pixelSize);
            vec2 uv = (floor(vTextureCoord * pixelCount) + 0.5) / pixelCount;
            uv.x *= aspect;

            // El golpe agranda el fondo desde el centro
            vec2 centro = vec2(0.5 * aspect, 0.5);
            uv = centro + (uv - centro) * (1.0 + hit * 0.25);

            // Capa 1 y capa 2 (más grande, desplazada y en sentido contrario)
            vec3 c1 = capa(uv, 0.0, 1.0);
            vec2 uv2 = centro + (uv - centro) * 1.35 + vec2(0.37, -0.21);
            vec3 c2 = capa(uv2, 2.3, -0.8);
            vec3 finalCol = mix(c1, c2, clamp(layerMix, 0.0, 1.0));

            // Viñeta
            vec2 n = vTextureCoord - 0.5;
            float vig = smoothstep(0.95, 0.15, length(n * vec2(1.0, 1.25)));
            finalCol *= mix(1.0 - clamp(vignette, 0.0, 1.0), 1.0, vig);

            // Scanlines suaves sobre las filas del pixelado
            float fila = floor(vTextureCoord.y * pixelSize);
            if (mod(fila, 2.0) < 1.0) {
                finalCol *= 1.0 - clamp(scanlines, 0.0, 1.0);
            }

            // Golpe: tinte y, si es fuerte, inversión de color
            finalCol += hitColor * hit * vig;
            if (hitInvert > 0.5 && hit > 0.8) {
                finalCol = 1.0 - clamp(finalCol, 0.0, 1.0);
            }

            // Cuantizado a pocos niveles por canal
            if (colorLevels > 1.0) {
                float niveles = colorLevels - 1.0;
                finalCol = floor(clamp(finalCol, 0.0, 1.0) * niveles + 0.5) / niveles;
            }

            gl_FragColor = vec4(finalCol, 1.0);
        }
    `;

    const defaultUniforms = {
        time: 0.0,
        speed: 1.2,
        waveFreq: 12.0,
        waveAmp: 0.03,
        scrollX: 0.12,
        scrollY: 0.06,
        pattern: 1.0,        // 0 rayas, 1 cuadros, 2 rombos
        pixelSize: 120.0,
        colorBase: [0.55, 0.45, 0.65],
        colorVariacion: [0.18, 0.18, 0.18],
        colorFrecuencia: [1.0, 1.0, 1.0],
        colorFase: [0.00, 0.15, 0.40],

        layerMix: 0.35,
        colorLevels: 32.0,
        vignette: 0.30,
        scanlines: 0.05,
        hit: 0.0,
        hitInvert: 1.0,
        hitColor: [0.35, 0.04, 0.06]
    };

    // Filtros vivos, para poder dar un golpe a todos sin guardar referencias
    const activos = [];
    PatronFilter._activos = activos;

    // Duración del golpe: el valor baja de 1 a 0 a esta velocidad por segundo
    PatronFilter.hitDecay = 2.2;

    // Crea una nueva instancia del filtro (uniforms independientes por copia)
    PatronFilter.create = function (overrides, width, height) {
        const filterWidth = width || Graphics.width;
        const filterHeight = height || Graphics.height;
        const uniforms = Object.assign({}, defaultUniforms, overrides || {}, {
            screenAspect: filterWidth / filterHeight
        });
        const filter = new PIXI.Filter(null, fragmentShader, uniforms);

        activos.push(filter);
        const destroyOriginal = filter.destroy;
        filter.destroy = function () {
            const i = activos.indexOf(filter);
            if (i >= 0) activos.splice(i, 1);
            return destroyOriginal.apply(this, arguments);
        };
        return filter;
    };

    // Llamar cada frame desde el update() de la escena para animar el shader
    PatronFilter.update = function (filter, deltaSeconds) {
        filter.uniforms.time += deltaSeconds;
        if (filter.uniforms.hit > 0) {
            filter.uniforms.hit = Math.max(0, filter.uniforms.hit - deltaSeconds * PatronFilter.hitDecay);
        }
    };

    // Da un golpe al filtro indicado, o a todos los activos si filter es null
    PatronFilter.hit = function (filter, intensity) {
        let valor = Number(intensity);
        if (isNaN(valor)) valor = 1;
        valor = Math.max(0, Math.min(1, valor));
        const objetivos = filter ? [filter] : activos;
        for (const f of objetivos) {
            f.uniforms.hit = Math.max(f.uniforms.hit || 0, valor);
        }
    };

    // Atajos legibles para cambiar de patrón sin recordar los números
    PatronFilter.PATTERN_RAYAS = 0.0;
    PatronFilter.PATTERN_CUADROS = 1.0;
    PatronFilter.PATTERN_ROMBOS = 2.0;

    // Comando de plugin: "Golpe al fondo"
    const golpeCommand = args => {
        PatronFilter.hit(null, args && args.intensidad !== undefined ? args.intensidad : 1);
    };
    PluginManager.registerCommand("DreamlinkBattleStage", "golpe", golpeCommand);
    // Compatibilidad: los eventos antiguos guardan el nombre del plugin original.
    PluginManager.registerCommand("PatronFilter", "golpe", golpeCommand);

    // Golpe automático según el parámetro "Cuándo golpear".
    // Se engancha al momento en que una acción aplica daño de PV (value > 0;
    // un valor negativo es curación y no golpea).
    if (golpeCuando !== "nunca") {
        const executeDamageOriginal = Game_Action.prototype.executeDamage;
        Game_Action.prototype.executeDamage = function (target, value) {
            executeDamageOriginal.call(this, target, value);
            if (value > 0 && this.isHpEffect()) {
                const hace = this.subject().isActor();
                const recibe = target.isActor();
                if (
                    ((golpeCuando === "hacer" || golpeCuando === "ambos") && hace) ||
                    ((golpeCuando === "recibir" || golpeCuando === "ambos") && recibe)
                ) {
                    PatronFilter.hit(null, intensidadGolpe);
                }
            }
        };
    }
})();

//=============================================================================
// Sección: PatronFilterEnemyLink
//=============================================================================

var PatronFilterEnemyLink = PatronFilterEnemyLink || {};

(() => {
    "use strict";

    const PATTERN_NAMES = {
        rayas: 0.0,
        cuadros: 1.0,
        rombos: 2.0
    };

    function parseVec3(str) {
        const parts = str.split(",").map(s => parseFloat(s.trim()));
        if (parts.length !== 3 || parts.some(isNaN)) return null;
        return parts;
    }

    function parsePattern(str) {
        const trimmed = str.trim().toLowerCase();
        if (trimmed in PATTERN_NAMES) return PATTERN_NAMES[trimmed];
        const asNumber = parseFloat(trimmed);
        return isNaN(asNumber) ? null : asNumber;
    }

    // Busca en el troop actual el primer enemigo con <bgPattern> definido y
    // arma el objeto de overrides para PatronFilter.create()
    PatronFilterEnemyLink.buildOverridesFromTroop = function () {
        const members = $gameTroop.members();
        for (const member of members) {
            const enemy = member.enemy();
            if (!enemy || !enemy.meta) continue;
            if (enemy.meta.bgPattern === undefined) continue;

            const overrides = {};

            const pattern = parsePattern(String(enemy.meta.bgPattern));
            if (pattern !== null) overrides.pattern = pattern;

            if (enemy.meta.bgColorBase) {
                const v = parseVec3(enemy.meta.bgColorBase);
                if (v) overrides.colorBase = v;
            }
            if (enemy.meta.bgColorVariacion) {
                const v = parseVec3(enemy.meta.bgColorVariacion);
                if (v) overrides.colorVariacion = v;
            }
            if (enemy.meta.bgColorFrecuencia) {
                const v = parseVec3(enemy.meta.bgColorFrecuencia);
                if (v) overrides.colorFrecuencia = v;
            }
            if (enemy.meta.bgColorFase) {
                const v = parseVec3(enemy.meta.bgColorFase);
                if (v) overrides.colorFase = v;
            }
            if (enemy.meta.bgSpeed) {
                const v = parseFloat(enemy.meta.bgSpeed);
                if (!isNaN(v)) overrides.speed = v;
            }
            if (enemy.meta.bgPixelSize) {
                const v = parseFloat(enemy.meta.bgPixelSize);
                if (!isNaN(v)) overrides.pixelSize = v;
            }

            return overrides; // primer enemigo con notetag manda
        }
        return null; // ningún enemigo del troop especificó fondo -> usar default
    };

    //-------------------------------------------------------------------------
    // Enganche a Scene_Battle: crea el filtro al arrancar la escena y lo
    // aplica sobre un sprite PROPIO a pantalla completa (no sobre
    // Sprite_Battleback1). Sprite_Battleback1 es en realidad un TilingSprite
    // sobredimensionado (1000x740, descentrado verticalmente a propósito por
    // el motor para permitir scroll/zoom) — aplicar ahí un filtro puramente
    // procedural como el nuestro (que no lee la textura original, solo usa
    // las coordenadas) hacía que el patrón saliera descuadrado y cortado.
    // Con un sprite propio del tamaño exacto de pantalla, el UV del shader
    // mapea 0..1 limpio sobre toda el área visible, sin sorpresas.
    //-------------------------------------------------------------------------
    const _Scene_Battle_start = Scene_Battle.prototype.start;
    Scene_Battle.prototype.start = function () {
        _Scene_Battle_start.call(this);
        this._applyEnemyBackgroundFilter();
    };

    Scene_Battle.prototype._applyEnemyBackgroundFilter = function () {
        if (typeof PatronFilter === "undefined") {
            console.warn("PatronFilterEnemyLink requiere que PatronFilter.js esté activo.");
            return;
        }
        const overrides = PatronFilterEnemyLink.buildOverridesFromTroop();
        // Si ningún enemigo trae notetag, no tocamos el fondo (se queda el normal)
        if (!overrides) return;

        const spriteset = this._spriteset;
        if (!spriteset || !spriteset._battleField) {
            console.warn("PatronFilterEnemyLink: no se encontró el battleField.");
            return;
        }

        // Sprite en blanco a pantalla completa, detrás de todo lo demás
        // (se inserta el primero en _battleField, así que queda al fondo).
        // Más grande que la pantalla y centrado con margen: cuando hay un
        // shake de cámara (BattleFeel.flashScreen/$gameScreen.startShake
        // mueve TODO el spriteset unos píxeles), un fondo del tamaño exacto
        // de la pantalla dejaba ver un borde negro al desplazarse. Con
        // margen de sobra alrededor, el shake nunca llega a revelar el borde.
        const margin = 60;
        const bgW = Graphics.width + margin * 2;
        const bgH = Graphics.height + margin * 2;
        this._enemyBgFilter = PatronFilter.create(overrides, bgW, bgH);
        this._enemyBgSprite = new Sprite(new Bitmap(bgW, bgH));
        this._enemyBgSprite.bitmap.fillRect(0, 0, bgW, bgH, "#000000");
        this._enemyBgSprite.x = -margin;
        this._enemyBgSprite.y = -margin;
        this._enemyBgSprite.filters = [this._enemyBgFilter];
        spriteset._battleField.addChildAt(this._enemyBgSprite, 0);

        // Ocultamos el battleback original (si existe) para que no se vea
        // debajo/alrededor del nuestro.
        if (spriteset._back1Sprite) spriteset._back1Sprite.visible = false;
        if (spriteset._back2Sprite) spriteset._back2Sprite.visible = false;
    };

    const _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _Scene_Battle_update.call(this);
        if (this._enemyBgFilter) {
            PatronFilter.update(this._enemyBgFilter, 1 / 60);
        }
    };
})();

//=============================================================================
// Sección: BattleProfiles
//=============================================================================

var BattleProfiles = BattleProfiles || {};

(() => {
    "use strict";

    const pluginName = "DreamlinkBattleStage";
    const params = PluginManager.parameters(pluginName);

    const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

    const PATTERNS = { rayas: 0.0, cuadros: 1.0, rombos: 2.0 };

    // Paletas coseno del shader: color(t) = base + variación * cos(2π (frecuencia * t + fase))
    const PALETTES = {
        violeta:      { colorBase: [0.55, 0.45, 0.65], colorVariacion: [0.18, 0.18, 0.18], colorFrecuencia: [1, 1, 1], colorFase: [0.00, 0.15, 0.40] },
        rojo:         { colorBase: [0.45, 0.10, 0.12], colorVariacion: [0.25, 0.10, 0.10], colorFrecuencia: [1, 1, 1], colorFase: [0.00, 0.05, 0.05] },
        azul:         { colorBase: [0.10, 0.22, 0.50], colorVariacion: [0.08, 0.15, 0.30], colorFrecuencia: [1, 1, 1], colorFase: [0.00, 0.05, 0.00] },
        verde:        { colorBase: [0.10, 0.45, 0.20], colorVariacion: [0.10, 0.30, 0.12], colorFrecuencia: [1, 1, 1], colorFase: [0.00, 0.00, 0.05] },
        naranja:      { colorBase: [0.65, 0.35, 0.08], colorVariacion: [0.30, 0.20, 0.08], colorFrecuencia: [1, 1, 1], colorFase: [0.00, 0.00, 0.00] },
        rosa:         { colorBase: [0.70, 0.35, 0.55], colorVariacion: [0.25, 0.20, 0.20], colorFrecuencia: [1, 1, 1], colorFase: [0.00, 0.05, 0.05] },
        blancoynegro: { colorBase: [0.50, 0.50, 0.50], colorVariacion: [0.40, 0.40, 0.40], colorFrecuencia: [1, 1, 1], colorFase: [0.00, 0.00, 0.00] },
        arcoiris:     { colorBase: [0.50, 0.50, 0.50], colorVariacion: [0.50, 0.50, 0.50], colorFrecuencia: [1, 1, 1], colorFase: [0.00, 0.33, 0.67] }
    };

    const isAuto = v => v === undefined || v === null || v === "" || v === "auto";
    const num = (v, fallback) => {
        const n = Number(v);
        return (v === undefined || v === null || v === "" || isNaN(n)) ? fallback : n;
    };
    const warned = new Set();
    const warnOnce = msg => {
        if (warned.has(msg)) return;
        warned.add(msg);
        console.warn("BattleProfiles: " + msg);
    };

    function normalize(raw) {
        return {
            name: String(raw.name || "").trim(),
            pattern: String(raw.pattern || "auto").trim().toLowerCase(),
            palette: String(raw.palette || "auto").trim().toLowerCase(),
            customColor: String(raw.customColor || "").trim(),
            colorVariation: num(raw.colorVariation, 0.18),
            speed: num(raw.speed, 0),
            pixelSize: num(raw.pixelSize, 0),
            bgm: String(raw.bgm || "").trim(),
            bgmVolume: num(raw.bgmVolume, 0),
            bgmPitch: num(raw.bgmPitch, 0),
            useChart: String(raw.useChart) !== "false"
        };
    }

    function parseProfileList(raw) {
        try {
            const arr = JSON.parse(raw || "[]");
            return arr.map(item => {
                try { return typeof item === "string" ? JSON.parse(item) : item; }
                catch (e) { return null; }
            }).filter(Boolean).map(normalize);
        } catch (e) {
            console.warn("BattleProfiles: no se pudo leer la lista de perfiles.", e);
            return [];
        }
    }

    const profiles = parseProfileList(params.profiles);

    function findProfile(name) {
        const key = String(name || "").trim().toLowerCase();
        if (!key) return null;
        const found = profiles.find(p => p.name.toLowerCase() === key);
        if (!found) warnOnce(`no existe el perfil "${String(name).trim()}".`);
        return found || null;
    }

    function parseHex(str) {
        let s = String(str || "").trim().replace(/^#/, "");
        if (/^[0-9a-f]{3}$/i.test(s)) s = s.split("").map(c => c + c).join("");
        if (!/^[0-9a-f]{6}$/i.test(s)) return null;
        return [0, 2, 4].map(i => parseInt(s.substr(i, 2), 16) / 255);
    }

    function troopHasSongTag() {
        if (typeof $gameTroop === "undefined" || !$gameTroop) return false;
        return $gameTroop.members().some(m => {
            const e = m.enemy();
            return !!(e && e.meta && e.meta.song);
        });
    }

    BattleProfiles.profiles = () => profiles.slice();

    // Devuelve { style, source } con la prioridad: comando > enemigo > defecto
    BattleProfiles.resolve = function () {
        // 1) Comando de plugin "Estilo de la próxima batalla"
        const cmd = (typeof $gameSystem !== "undefined" && $gameSystem) ? $gameSystem._dreamlinkBattleStyle : null;
        if (cmd) {
            const style = Object.assign(normalize({}), findProfile(cmd.profile) || {});
            if (!isAuto(cmd.pattern)) style.pattern = String(cmd.pattern).toLowerCase();
            if (!isAuto(cmd.palette)) style.palette = String(cmd.palette).toLowerCase();
            if (cmd.customColor) {
                style.customColor = String(cmd.customColor);
                if (isAuto(cmd.palette)) style.palette = "custom";
            }
            if (cmd.bgm) style.bgm = String(cmd.bgm);
            if (num(cmd.bgmVolume, 0) > 0) style.bgmVolume = Number(cmd.bgmVolume);
            if (num(cmd.bgmPitch, 0) > 0) style.bgmPitch = Number(cmd.bgmPitch);
            return { style, source: "command" };
        }
        // 2) <battleProfile: Nombre> en un enemigo del grupo
        if (typeof $gameTroop !== "undefined" && $gameTroop) {
            for (const member of $gameTroop.members()) {
                const data = member.enemy();
                if (data && data.meta && data.meta.battleProfile) {
                    const p = findProfile(data.meta.battleProfile);
                    if (p) return { style: p, source: "enemy" };
                }
            }
        }
        // 3) Perfil por defecto
        const def = findProfile(params.defaultProfile);
        if (def) return { style: def, source: "default" };
        return null;
    };

    // Overrides para PatronFilter.create() a partir de un estilo
    BattleProfiles.overridesFor = function (style) {
        const o = {};
        if (has(PATTERNS, style.pattern)) o.pattern = PATTERNS[style.pattern];
        if (style.palette === "custom") {
            const rgb = parseHex(style.customColor);
            if (rgb) {
                const v = Math.max(0, Math.min(0.5, style.colorVariation));
                o.colorBase = rgb;
                o.colorVariacion = [v, v, v];
                o.colorFrecuencia = [1, 1, 1];
                o.colorFase = [0, 0, 0];
            } else {
                warnOnce(`el color "${style.customColor}" no es un hex válido (usa #rrggbb).`);
            }
        } else if (has(PALETTES, style.palette)) {
            const pal = PALETTES[style.palette];
            o.colorBase = pal.colorBase.slice();
            o.colorVariacion = pal.colorVariacion.slice();
            o.colorFrecuencia = pal.colorFrecuencia.slice();
            o.colorFase = pal.colorFase.slice();
        }
        if (style.speed > 0) o.speed = style.speed;
        if (style.pixelSize > 0) o.pixelSize = style.pixelSize;
        return o;
    };

    // Un estilo puesto por comando de plugin con música manda sobre <song:>
    function commandHasBgm(r) {
        return !!(r && r.source === "command" && r.style.bgm);
    }
    BattleProfiles.commandOverridesSong = function () {
        return commandHasBgm(BattleProfiles.resolve());
    };

    // Música del estilo activo (null = no tocar). <song:> del enemigo manda,
    // salvo que el estilo venga de un comando de plugin.
    BattleProfiles.bgm = function () {
        const r = BattleProfiles.resolve();
        if (troopHasSongTag() && !commandHasBgm(r)) return null;
        if (!r || !r.style.bgm) return null;
        return {
            name: r.style.bgm,
            volume: r.style.bgmVolume > 0 ? r.style.bgmVolume : 45,
            pitch: r.style.bgmPitch > 0 ? r.style.bgmPitch : 100,
            pan: 0
        };
    };

    // Nombre de canción para cargar su chart de ritmo (null = ninguno)
    BattleProfiles.songName = function () {
        const r = BattleProfiles.resolve();
        if (troopHasSongTag() && !commandHasBgm(r)) return null;
        return (r && r.style.bgm && r.style.useChart) ? r.style.bgm : null;
    };

    //-------------------------------------------------------------------------
    // Fondo: se suma a las notetags sueltas de PatronFilterEnemyLink
    //-------------------------------------------------------------------------
    const _buildOverrides = PatronFilterEnemyLink.buildOverridesFromTroop;
    PatronFilterEnemyLink.buildOverridesFromTroop = function () {
        const base = _buildOverrides.call(this);
        const r = BattleProfiles.resolve();
        const extra = r ? BattleProfiles.overridesFor(r.style) : null;
        const extraCount = extra ? Object.keys(extra).length : 0;
        // Un comando de plugin que toca el fondo manda sobre TODAS las notas:
        // las notas no se mezclan ni se ven ni un fotograma.
        if (r && r.source === "command" && extraCount > 0) return extra;
        if (!base && extraCount === 0) return null;
        // En los demás casos las notetags sueltas del enemigo (más
        // específicas) mandan sobre el perfil.
        return Object.assign({}, extra || {}, base || {});
    };

    //-------------------------------------------------------------------------
    // Música: se aplica ya en la transición de encuentro, así no suena un
    // instante la música normal antes de cambiar.
    //-------------------------------------------------------------------------
    const _playBattleBgm = BattleManager.playBattleBgm;
    BattleManager.playBattleBgm = function () {
        const bgm = BattleProfiles.bgm();
        if (bgm) {
            AudioManager.playBgm(bgm);
            AudioManager.stopBgs();
        } else {
            _playBattleBgm.call(this);
        }
    };

    // Un estilo sin "Mantener" vale solo para una batalla
    const _endBattle = BattleManager.endBattle;
    BattleManager.endBattle = function (result) {
        _endBattle.call(this, result);
        const s = (typeof $gameSystem !== "undefined" && $gameSystem) ? $gameSystem._dreamlinkBattleStyle : null;
        if (s && (!s.keep || s._pre)) $gameSystem._dreamlinkBattleStyle = null;
    };

    //-------------------------------------------------------------------------
    // Si el comando se lanza DENTRO de una batalla (p. ej. evento de batalla,
    // turno 0), rehace al momento el fondo y la música de esa misma batalla.
    // Fuera de batalla no hace nada: el estilo queda guardado para la próxima.
    // Devuelve true si había una batalla en curso.
    //-------------------------------------------------------------------------
    BattleProfiles.refreshCurrentBattle = function (restoreMusic) {
        const scene = (typeof SceneManager !== "undefined") ? SceneManager._scene : null;
        if (typeof Scene_Battle === "undefined" || !(scene instanceof Scene_Battle) || !scene._spriteset) {
            return false;
        }
        // Fondo: quitar el filtro anterior, devolver los battlebacks y volver
        // a montar el que toque (si no toca ninguno, queda el fondo normal).
        if (scene._enemyBgSprite) {
            if (scene._enemyBgSprite.parent) scene._enemyBgSprite.parent.removeChild(scene._enemyBgSprite);
            scene._enemyBgSprite.destroy();
        }
        scene._enemyBgSprite = null;
        scene._enemyBgFilter = null;
        const spriteset = scene._spriteset;
        if (spriteset._back1Sprite) spriteset._back1Sprite.visible = true;
        if (spriteset._back2Sprite) spriteset._back2Sprite.visible = true;
        scene._applyEnemyBackgroundFilter();

        // Música (y su chart de ritmo)
        const bgm = BattleProfiles.bgm();
        if (bgm) {
            AudioManager.playBgm(bgm);
        } else if (restoreMusic) {
            BattleManager.playBattleBgm(); // la normal del juego
        }
        if ((bgm || restoreMusic) && typeof BattleFlowHook !== "undefined") {
            BattleFlowHook._setupSongForTroop();
        }
        return true;
    };

    //-------------------------------------------------------------------------
    // Comandos de plugin
    //-------------------------------------------------------------------------
    function styleFromArgs(args) {
        return {
            profile: String(args.profile || "").trim(),
            pattern: args.pattern || "auto",
            palette: args.palette || "auto",
            customColor: String(args.customColor || "").trim(),
            bgm: String(args.bgm || "").trim(),
            bgmVolume: Number(args.bgmVolume || 0),
            bgmPitch: Number(args.bgmPitch || 0),
            keep: args.keep === "true"
        };
    }

    const STYLE_KEYS = ["profile", "pattern", "palette", "customColor", "bgm", "bgmVolume", "bgmPitch", "keep"];
    const sameStyle = (a, b) => STYLE_KEYS.every(k => a[k] === b[k]);

    //-------------------------------------------------------------------------
    // Pre-lectura: al preparar la batalla se mira el evento del grupo de
    // enemigos. Si su primera página que se cumple en el turno 0 trae el
    // comando "Estilo de batalla" (al nivel principal), se aplica YA, antes
    // de que se pinte nada. Así no se ve ni se oye lo de las notas primero.
    // Cuando el comando se ejecuta de verdad, ve que ya está aplicado y no
    // rehace nada.
    //-------------------------------------------------------------------------
    BattleProfiles.prescanTroopEvents = function () {
        if (typeof $gameSystem === "undefined" || !$gameSystem) return;
        const stale = $gameSystem._dreamlinkBattleStyle;
        if (stale && stale._pre) $gameSystem._dreamlinkBattleStyle = null;
        if (typeof $dataTroops === "undefined" || typeof $gameTroop === "undefined" || !$gameTroop) return;
        const troop = $dataTroops[$gameTroop._troopId];
        if (!troop || !troop.pages) return;
        for (const page of troop.pages) {
            if (!$gameTroop.meetsConditions(page)) continue;
            for (const cmd of page.list) {
                if (cmd.code === 357 && cmd.indent === 0 &&
                    cmd.parameters[0] === pluginName && cmd.parameters[1] === "setBattleStyle") {
                    const style = styleFromArgs(cmd.parameters[3] || {});
                    style._pre = true;
                    $gameSystem._dreamlinkBattleStyle = style;
                    return;
                }
            }
        }
    };

    const _setupBattle = BattleManager.setup;
    BattleManager.setup = function (troopId, canEscape, canLose) {
        _setupBattle.call(this, troopId, canEscape, canLose);
        BattleProfiles.prescanTroopEvents();
    };

    PluginManager.registerCommand(pluginName, "setBattleStyle", args => {
        const style = styleFromArgs(args);
        if (style.profile) findProfile(style.profile); // avisa por consola si no existe
        const current = $gameSystem._dreamlinkBattleStyle;
        const alreadyApplied = !!(current && current._pre && sameStyle(current, style));
        $gameSystem._dreamlinkBattleStyle = style;
        if (!alreadyApplied) BattleProfiles.refreshCurrentBattle(false);
    });

    PluginManager.registerCommand(pluginName, "clearBattleStyle", () => {
        // Si el estilo cambiaba la música, hay que devolver la normal
        const hadMusic = !!BattleProfiles.bgm();
        $gameSystem._dreamlinkBattleStyle = null;
        BattleProfiles.refreshCurrentBattle(hadMusic);
    });
})();
