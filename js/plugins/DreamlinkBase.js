//=============================================================================
// DreamlinkBase.js
// Secciones (en este orden): PixelPerfectScaling, CustomFont
//=============================================================================

/*:
 * @target MZ
 * @plugindesc Base técnica del proyecto: nitidez de píxeles (sin blur) y fuente personalizada. v1.0.0
 * @author Kris
 *
 * @param disableSmoothing
 * @text [PixelPerfectScaling] Desactivar suavizado global
 * @desc Fuerza el renderizado "nearest neighbor" en todo el juego (WebGL/PIXI). Elimina el blur al escalar la pantalla.
 * @type boolean
 * @default true
 *
 * @param pixelatedCanvas
 * @text [PixelPerfectScaling] CSS image-rendering: pixelated
 * @desc Aplica "image-rendering: pixelated" al <canvas> del juego. Ayuda especialmente en pantalla completa o ventana redimensionada.
 * @type boolean
 * @default true
 *
 * @param fixBitmapSmoothing
 * @text [PixelPerfectScaling] Desactivar suavizado en Bitmaps
 * @desc Desactiva imageSmoothingEnabled en cada Bitmap creado (incluye los bitmaps de texto de las ventanas).
 * @type boolean
 * @default true
 *
 * @help DreamlinkBase.js
 * ============================================================================
 * Plugin agrupado. Contiene las secciones: PixelPerfectScaling, CustomFont.
 * Todos los parámetros llevan delante el nombre de su sección entre corchetes.
 * ============================================================================
 *
 * ----------------------------------------------------------------------------
 *  [PixelPerfectScaling]
 * ----------------------------------------------------------------------------
 * ============================================================================
 * Basado en las soluciones discutidas en el hilo del foro oficial de RPG Maker:
 * "Removing Font Blur" (forums.rpgmakerweb.com/threads/removing-font-blur.75294)
 * y en el hilo original "How to remove blur"
 * (forums.rpgmakerweb.com/threads/how-to-remove-blur.47504).
 *
 * El desenfoque del texto en MV/MZ suele deberse a dos causas combinadas:
 *
 *  1) El renderer (PIXI/WebGL) usa filtrado bilineal (LINEAR) al escalar la
 *     pantalla, lo que difumina TODO, incluido el texto ya dibujado en los
 *     bitmaps de las ventanas.
 *  2) El <canvas> del navegador/NW.js también puede aplicar su propio
 *     suavizado al estirarse (pantalla completa, ventana redimensionada).
 *
 * Este plugin ataca ambos frentes:
 *  - Cambia el SCALE_MODE por defecto de PIXI a NEAREST.
 *  - Desactiva imageSmoothingEnabled en los contextos 2D de los Bitmaps
 *    (donde se dibuja el texto de las ventanas de diálogo, menús, etc).
 *  - Añade la propiedad CSS "image-rendering: pixelated" al canvas.
 *
 * NOTA IMPORTANTE:
 *  - Esta solución da mejores resultados con fuentes de tipo pixel-art o
 *    tamaños de fuente pequeños/enteros. Con fuentes suavizadas (antialiased)
 *    y tamaños grandes, el resultado será texto más "duro"/con bordes
 *    marcados en vez de una mejora mágica: es la naturaleza del método
 *    (nearest neighbor en vez de interpolación).
 *  - Si usas una resolución de pantalla que no es múltiplo entero de la
 *    resolución nativa del juego, el pixelado puede introducir artefactos.
 *    Para mejores resultados, usa una ventana/pantalla completa a un
 *    múltiplo exacto (x2, x3, x4) de tu resolución base.
 *  - Coloca este plugin lo más ARRIBA posible en la lista de plugins,
 *    para que aplique sus ajustes antes de que se creen los bitmaps.
 *
 * No hay comandos de plugin. Solo actívalo y configura los parámetros.
 *
 * Términos de uso: Libre para uso comercial y no comercial. Se agradece
 * mención pero no es obligatoria.
 * ============================================================================
 *
 * ----------------------------------------------------------------------------
 *  [CustomFont]
 * ----------------------------------------------------------------------------
 * No tiene parámetros. Expone la constante global CustomFont.FAMILY con el
 * nombre de familia ya registrado ("EarthboundDialogue"), para que otros
 * plugins hagan simplemente:
 *
 *   bitmap.fontFace = CustomFont.FAMILY;
 *
 * Debe cargarse ANTES que ComboPhase.js, DodgePhase.js, BattleGauges.js y
 * BattleCommandHud.js en el gestor de plugins.
 *
 * TEXTO NÍTIDO (sin borrosidad y sin engordar el trazo):
 * El Canvas2D del navegador SIEMPRE aplica antialiasing a drawText(), aunque
 * bitmap.smooth = false — ese flag solo afecta al escalado posterior de la
 * textura, no a cómo se rasteriza la letra. Con una fuente pixel-art como
 * earthbound-dialogue-gold.ttf eso se nota como un halo gris borroso en los
 * bordes.
 *
 * (v1 de este arreglo binarizaba el canal alfa directamente sobre el texto
 * ya dibujado a tamaño normal, pero eso redondeaba hacia arriba cada borde
 * suavizado y el texto salía en negrita. v2, la de abajo, en vez de eso
 * dibuja el texto en un lienzo temporal varias veces más grande de lo
 * necesario (supermuestreo) y lo reduce con muestreo de vecino más cercano
 * -sin suavizado-, así el resultado es nítido pero conserva el grosor real
 * de la fuente.)
 *
 * USO (en vez de bmp.drawText(...)):
 *   bmp.fontSize = 28; bmp.textColor = "#000000"; bmp.outlineWidth = 0;
 *   CustomFont.sharpDrawText(bmp, texto, x, y, w, h, "left");
 */

//=============================================================================
// Sección: PixelPerfectScaling
//=============================================================================

(() => {
  "use strict";

  const pluginName = "DreamlinkBase";
  const params = PluginManager.parameters(pluginName);
  const disableSmoothing = params.disableSmoothing !== "false";
  const pixelatedCanvas = params.pixelatedCanvas !== "false";
  const fixBitmapSmoothing = params.fixBitmapSmoothing !== "false";

  //--------------------------------------------------------------------------
  // 1) Forzar NEAREST en PIXI (evita el filtrado bilineal al escalar)
  //--------------------------------------------------------------------------
  if (disableSmoothing) {
    try {
      if (typeof PIXI !== "undefined" && PIXI.settings) {
        if (PIXI.SCALE_MODES) {
          PIXI.settings.SCALE_MODE = PIXI.SCALE_MODES.NEAREST;
        }
        // Compatibilidad con versiones distintas de PIXI (MZ usa PIXI 5/6)
        if (PIXI.settings.ROUND_PIXELS !== undefined) {
          PIXI.settings.ROUND_PIXELS = true;
        }
      }
    } catch (e) {
      console.warn(pluginName + ": no se pudo ajustar PIXI.settings", e);
    }
  }

  //--------------------------------------------------------------------------
  // 2) Desactivar el suavizado en cada Bitmap (contexto 2D del canvas donde
  //    se dibuja el texto de ventanas, mensajes, menús, etc.)
  //--------------------------------------------------------------------------
  if (fixBitmapSmoothing) {
    const _Bitmap_initialize = Bitmap.prototype._createCanvas;
    if (_Bitmap_initialize) {
      Bitmap.prototype._createCanvas = function (width, height) {
        _Bitmap_initialize.call(this, width, height);
        if (this._context) {
          this._context.imageSmoothingEnabled = false;
        }
      };
    }

    // Asegura que también se desactive tras cualquier resize del bitmap
    const _Bitmap_resize = Bitmap.prototype.resize;
    if (_Bitmap_resize) {
      Bitmap.prototype.resize = function (width, height) {
        _Bitmap_resize.call(this, width, height);
        if (this._context) {
          this._context.imageSmoothingEnabled = false;
        }
      };
    }

    // Refuerza el ajuste justo antes de dibujar cualquier texto
    const _Bitmap_drawText = Bitmap.prototype.drawText;
    Bitmap.prototype.drawText = function (
      text, x, y, maxWidth, lineHeight, align
    ) {
      if (this._context) {
        this._context.imageSmoothingEnabled = false;
      }
      _Bitmap_drawText.call(this, text, x, y, maxWidth, lineHeight, align);
    };

    if (Bitmap.prototype._drawTextOutline) {
      const _Bitmap_drawTextOutline = Bitmap.prototype._drawTextOutline;
      Bitmap.prototype._drawTextOutline = function (text, tx, ty, maxWidth) {
        if (this._context) {
          this._context.imageSmoothingEnabled = false;
        }
        _Bitmap_drawTextOutline.call(this, text, tx, ty, maxWidth);
      };
    }

    // Marca cada textura PIXI generada a partir de un Bitmap como NEAREST
    if (typeof PIXI !== "undefined" && PIXI.BaseTexture) {
      const _Bitmap_checkDirty = Bitmap.prototype._setDirty;
      if (_Bitmap_checkDirty) {
        Bitmap.prototype._setDirty = function () {
          _Bitmap_checkDirty.call(this);
          if (this.baseTexture && PIXI.SCALE_MODES) {
            this.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
          }
        };
      }
    }
  }

  //--------------------------------------------------------------------------
  // 3) CSS "image-rendering: pixelated" en el <canvas> del juego
  //--------------------------------------------------------------------------
  if (pixelatedCanvas) {
    const applyCanvasStyle = () => {
      const canvas = document.getElementById("GameCanvas") ||
        document.querySelector("canvas");
      if (canvas) {
        canvas.style.imageRendering = "pixelated";
        canvas.style.imageRendering = "-moz-crisp-edges";
        canvas.style.imageRendering = "crisp-edges";
        canvas.style.imageRendering = "pixelated";
      }
    };

    // El canvas puede no existir todavía al cargar el plugin, así que
    // reintentamos tras el arranque del motor gráfico.
    const _SceneManager_run = SceneManager.run;
    SceneManager.run = function (sceneClass) {
      _SceneManager_run.call(this, sceneClass);
      applyCanvasStyle();
    };

    document.addEventListener("DOMContentLoaded", applyCanvasStyle);
    window.addEventListener("load", applyCanvasStyle);
  }
})();

//=============================================================================
// Sección: CustomFont
//=============================================================================

var CustomFont = CustomFont || {};

(() => {
    "use strict";

    CustomFont.FAMILY = "EarthboundDialogue";
    FontManager.load(CustomFont.FAMILY, "earthbound-dialogue-gold.ttf");

    // Factor de supermuestreo: cuántas veces más grande se dibuja el texto
    // antes de reducirlo. 4 da buena nitidez sin coste notable (las cajas de
    // texto de este HUD son pequeñas). Súbelo a 6-8 si aún ves algo de
    // suavizado en fuentes grandes.
    const SUPERSAMPLE = 8;

    // Lienzo temporal reutilizable, se agranda bajo demanda y no se vuelve
    // a encoger, para no crear un Bitmap nuevo (y su textura PIXI) cada
    // vez que se redibuja el HP, que aquí pasa una vez por frame.
    const _scratch = new Bitmap(1, 1);

    function ensureScratchSize(w, h) {
        const newW = Math.max(_scratch.width, w);
        const newH = Math.max(_scratch.height, h);
        if (newW > _scratch.width || newH > _scratch.height) {
            _scratch.resize(newW, newH);
        }
    }

    CustomFont.sharpDrawText = function (bitmap, text, x, y, w, h, align, expandOutline) {
        const destCtx = bitmap.context;
        destCtx.imageSmoothingEnabled = false;

        // En textos compuestos por sílabas/palabras, el contorno puede
        // sobresalir del rectángulo medido por measureTextWidth(). Si el
        // lienzo temporal termina justo ahí, Canvas recorta esos píxeles.
        // Este modo añade margen alrededor y NO limpia el destino, porque
        // los márgenes de dos fragmentos consecutivos pueden solaparse.
        if (expandOutline) {
            const pad = Math.ceil((bitmap.outlineWidth || 0) + 2);
            const paddedW = w + pad * 2;
            const paddedH = h + pad * 2;
            const sw = Math.max(1, Math.ceil(paddedW * SUPERSAMPLE));
            const sh = Math.max(1, Math.ceil(paddedH * SUPERSAMPLE));
            const scaledPad = pad * SUPERSAMPLE;
            const contentW = Math.max(1, Math.ceil(w * SUPERSAMPLE));
            const contentH = Math.max(1, Math.ceil(h * SUPERSAMPLE));
            ensureScratchSize(sw, sh);

            _scratch.clear();
            _scratch.fontFace = bitmap.fontFace;
            _scratch.fontSize = bitmap.fontSize * SUPERSAMPLE;
            _scratch.textColor = bitmap.textColor;
            _scratch.outlineColor = bitmap.outlineColor;
            _scratch.outlineWidth = (bitmap.outlineWidth || 0) * SUPERSAMPLE;
            _scratch.drawText(
                text,
                scaledPad,
                scaledPad,
                contentW,
                contentH,
                align || "left"
            );

            // Se dibuja con el margen incluido. El fondo del scratch es
            // transparente, así que no tapa los fragmentos ya renderizados.
            destCtx.drawImage(
                _scratch._canvas,
                0, 0, sw, sh,
                x - pad, y - pad, paddedW, paddedH
            );
        } else {
            // Comportamiento original para no alterar los otros plugins
            // que utilizan sharpDrawText con rectángulos de tamaño fijo.
            const sw = Math.max(1, Math.ceil(w * SUPERSAMPLE));
            const sh = Math.max(1, Math.ceil(h * SUPERSAMPLE));
            ensureScratchSize(sw, sh);

            _scratch.clear();
            _scratch.fontFace = bitmap.fontFace;
            _scratch.fontSize = bitmap.fontSize * SUPERSAMPLE;
            _scratch.textColor = bitmap.textColor;
            _scratch.outlineColor = bitmap.outlineColor;
            _scratch.outlineWidth = (bitmap.outlineWidth || 0) * SUPERSAMPLE;
            _scratch.drawText(text, 0, 0, sw, sh, align || "left");

            destCtx.clearRect(x, y, w, h);
            destCtx.drawImage(_scratch._canvas, 0, 0, sw, sh, x, y, w, h);
        }

        bitmap._baseTexture.update(); // avisa a PIXI de que el pixel data cambió a mano
    };
})();
