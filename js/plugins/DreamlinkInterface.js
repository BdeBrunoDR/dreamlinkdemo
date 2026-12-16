//=============================================================================
// DreamlinkInterface.js
// Secciones (en este orden): OverworldCamera, BlackBoxWindows
//=============================================================================

/*:
 * @target MZ
 * @plugindesc Interfaz y mapa: cámara del overworld y ventanas con caja oscura. v1.0.0
 * @author Kris
 *
 * @param zoomScale
 * @text [OverworldCamera] Acercamiento
 * @type number
 * @decimals 2
 * @min 1.00
 * @max 5.00
 * @default 1.20
 *
 * @param smoothing
 * @text [OverworldCamera] Suavidad de seguimiento
 * @type number
 * @decimals 2
 * @min 0.02
 * @max 0.50
 * @default 0.14
 *
 * @param fillColor
 * @text [BlackBoxWindows] Color de fondo
 * @default rgba(5, 8, 16, 0.9)
 *
 * @param borderColor
 * @text [BlackBoxWindows] Color del borde
 * @default #78e0ff
 *
 * @param borderWidth
 * @text [BlackBoxWindows] Grosor del borde (px)
 * @type number
 * @min 1
 * @default 3
 *
 * @help DreamlinkInterface.js
 * ============================================================================
 * Plugin agrupado. Contiene las secciones: OverworldCamera, BlackBoxWindows.
 * Todos los parámetros llevan delante el nombre de su sección entre corchetes.
 * ============================================================================
 *
 * ----------------------------------------------------------------------------
 *  [OverworldCamera]
 * ----------------------------------------------------------------------------
 * Acerca la cámara del mapa y la centra en el personaje. El zoom se
 * restablece al entrar en batalla para conservar el encuadre de combate.
 *
 * ----------------------------------------------------------------------------
 *  [BlackBoxWindows]
 * ----------------------------------------------------------------------------
 * Repinta en memoria el windowskin (img/system/Window.png) para que TODAS
 * las ventanas (título, menú, opciones, guardar, mensajes, tienda...) usen
 * el mismo estilo que el panel de estado de BattleCommandHud: fondo
 * rgba(5, 8, 16, 0.9) y borde cian #78e0ff de 3 px. El cursor de selección
 * también pasa a cian. La paleta de colores del texto NO se toca. El marco
 * usa cortes y brillos por bloques para conservar un acabado pixel art.
 *
 * Colócalo el ÚLTIMO de la lista de plugins (después de VisuMZ_0_CoreEngine).
 * No modifica ningún archivo de imagen.
 */

//=============================================================================
// Sección: OverworldCamera
//=============================================================================

(() => {
    "use strict";

    const params = PluginManager.parameters("DreamlinkInterface");
    const TARGET_SCALE = Math.max(1, Math.min(5, Number(params.zoomScale || 1.20)));
    const SMOOTHING = Math.max(0.02, Math.min(0.5, Number(params.smoothing || 0.14)));

    const _Scene_Map_start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function() {
        _Scene_Map_start.call(this);
        this._overworldCameraScale = $gameScreen.zoomScale() || 1;
    };

    const _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        if (!$gamePlayer || !$gameScreen || !$gameMap || $gameMap.isEventRunning()) return;

        const current = this._overworldCameraScale || $gameScreen.zoomScale() || 1;
        const next = current + (TARGET_SCALE - current) * SMOOTHING;
        this._overworldCameraScale = Math.abs(TARGET_SCALE - next) < 0.002 ? TARGET_SCALE : next;
        $gameScreen.setZoom($gamePlayer.screenX(), $gamePlayer.screenY(), this._overworldCameraScale);
    };

    const _Scene_Battle_start = Scene_Battle.prototype.start;
    Scene_Battle.prototype.start = function() {
        _Scene_Battle_start.call(this);
        $gameScreen.setZoom(Graphics.width / 2, Graphics.height / 2, 1);
    };
})();

//=============================================================================
// Sección: BlackBoxWindows
//=============================================================================

(() => {
    "use strict";

    const params = PluginManager.parameters("DreamlinkInterface");
    const FILL = String(params.fillColor || "rgba(5, 8, 16, 0.9)");
    const BORDER = String(params.borderColor || "#78e0ff");
    const BW = Math.max(1, Number(params.borderWidth || 3));

    // Diseño del windowskin de MZ (192x192):
    //   (0,0,96,96)    fondo estirado      (0,96,96,96)  fondo en mosaico
    //   (96,0,96,96)   marco 9-slice (m=24)  (96,96,48,48) cursor 9-slice (m=4)
    //   (96,144,96,48) paleta de colores del texto -> NO se toca
    function paint(bmp) {
        const ctx = bmp.context;
        if (!ctx) return;

        ctx.clearRect(0, 0, 96, 96);
        ctx.fillStyle = FILL;
        ctx.fillRect(0, 0, 96, 96);
        // Textura de baja intensidad: da profundidad al panel sin competir
        // con el arte del juego ni suavizar los bordes de los píxeles.
        ctx.fillStyle = "rgba(120, 224, 255, 0.035)";
        for (let y = 8; y < 96; y += 16) ctx.fillRect(0, y, 96, 1);
        ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
        ctx.fillRect(0, 0, 96, 4);
        ctx.fillRect(0, 92, 96, 4);

        ctx.clearRect(0, 96, 96, 96); // sin mosaico encima

        ctx.clearRect(96, 0, 96, 96);
        // Marco recto de grosor uniforme. Las esquinas usan el mismo borde
        // que los lados, sin bloques añadidos ni salientes.
        const fx = 96;
        const edge = Math.max(2, Math.round(BW));
        ctx.fillStyle = BORDER;
        ctx.fillRect(fx, 0, 96, edge);
        ctx.fillRect(fx, 96 - edge, 96, edge);
        ctx.fillRect(fx, 0, edge, 96);
        ctx.fillRect(fx + 96 - edge, 0, edge, 96);
        ctx.fillStyle = "rgba(220, 248, 255, 0.45)";
        ctx.fillRect(fx + edge, edge, 96 - edge * 2, 1);

        ctx.clearRect(96, 96, 48, 48);
        ctx.fillStyle = "rgba(120, 224, 255, 0.1)";
        ctx.fillRect(96, 96, 48, 48);
        ctx.fillStyle = BORDER;
        ctx.fillRect(100, 96, 40, 2);
        ctx.fillRect(96, 100, 2, 40);
        ctx.fillRect(142, 100, 2, 40);
        ctx.fillRect(100, 142, 40, 2);
        ctx.fillStyle = "rgba(220, 248, 255, 0.78)";
        ctx.fillRect(101, 100, 38, 1);

        bmp._baseTexture.update();
    }

    // El listener se registra en la primera petición del skin, antes que el
    // de cualquier ventana, así que pinta antes de que se haga el refresh.
    const _loadSystem = ImageManager.loadSystem;
    ImageManager.loadSystem = function (filename) {
        const bmp = _loadSystem.apply(this, arguments);
        if (filename === "Window" && !bmp._blackBoxHooked) {
            bmp._blackBoxHooked = true;
            bmp.addLoadListener(paint);
        }
        return bmp;
    };

    // Fondo totalmente opaco y sin tinte del sistema, para que el color
    // sea exactamente el del panel de batalla.
    Window_Base.prototype.updateBackOpacity = function () {
        this.backOpacity = 255;
    };
    Window_Base.prototype.updateTone = function () {
        this.setTone(0, 0, 0);
    };
})();
