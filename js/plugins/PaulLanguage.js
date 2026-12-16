//=============================================================================
// PaulLanguage.js
// Localización Español / English para menús, mensajes y combate.
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Selección de idioma Español / English y traducciones del juego.
 * @author PaulBattleProject
 * @help El idioma se cambia desde Opciones y se guarda automáticamente.
 *
 * Diálogos bilingües (en una misma página de evento):
 *   <es>Hola, Paul.</es>
 *   <en>Hello, Paul.</en>
 * El juego muestra solo el bloque correspondiente al idioma seleccionado.
 *
 * Terminaciones de género en los estados (solo español):
 *   En los textos de estado, "@" se sustituye por o / a / e según el apodo
 *   del personaje afectado. Ejemplo: "¡%1 está envenenad@!"
 *   Apodo "o" -> envenenado, "a" -> envenenada, "e" -> envenenade.
 *   También vale "él", "ella" o "elle". Sin apodo válido se usa "o".
 *   Enemigos: etiqueta en su nota, <terminacion: a>. Por defecto, "o".
 */

var PaulLanguage = PaulLanguage || {};
(() => {
    "use strict";

    const UI = {
        es: {
            language: "Idioma", languageNames: ["Español", "English"],
            basic: ["Nivel", "Nv", "HP", "HP", "MP", "MP", "TP", "TP", "EXP", "EXP"],
            commands: ["Luchar", "Huir", "Atacar", "Defender", "Objeto", "Habilidad", "Equipo", "Estado", "Formación", "Guardar", "Salir", "Opciones", "Arma", "Armadura", "Objetos clave", "Equipar", "Optimizar", "Quitar", "Nueva partida", "Continuar", null, "Al título", "Cancelar", null, "Comprar", "Vender"],
            params: ["HP máximo", "MP máximo", "Ataque", "Defensa", "Ataque mágico", "Defensa mágica", "Agilidad", "Suerte", "Precisión", "Evasión"],
            messages: {
                alwaysDash: "Correr siempre", commandRemember: "Recordar comando", touchUI: "Controles táctiles",
                bgmVolume: "Volumen de música", bgsVolume: "Volumen de ambiente", meVolume: "Volumen de melodías", seVolume: "Volumen de efectos", possession: "Posesión",
                expTotal: "Actual %1", expNext: "Siguiente %1", saveMessage: "¿En qué archivo quieres guardar?", loadMessage: "¿Qué archivo quieres cargar?", file: "Archivo", autosave: "Autoguardado", partyName: "Grupo de %1",
                emerge: "¡Aparece %1!", preemptive: "¡%1 se adelanta!", surprise: "¡%1 ha sido sorprendido!", escapeStart: "¡%1 intenta huir!", escapeFailure: "¡Pero no pudo escapar!", victory: "¡%1 ha ganado!", defeat: "%1 ha sido derrotado.",
                obtainExp: "¡Obtienes %1 %2!", obtainGold: "¡Obtienes %1\\G!", obtainItem: "¡Obtienes %1!", levelUp: "¡%1 sube de nivel a %3!", obtainSkill: "¡Aprendes %1!", useItem: "¡%1 usa %2!",
                criticalToEnemy: "¡¡SMAAAAH!!", criticalToActor: "¡¡AUCH!!", actorDamage: "¡%1 recibe %2 de daño!", actorRecovery: "¡%1 recupera %2 %3!", actorGain: "¡%1 obtiene %2 %3!", actorLoss: "¡%1 pierde %2 %3!", actorDrain: "¡Le roban %2 %3 a %1!", actorNoDamage: "¡%1 no recibe daño!", actorNoHit: "¡Falló! %1 no recibe daño!",
                enemyDamage: "¡%1 recibe %2 de daño!", enemyRecovery: "¡%1 recupera %2 %3!", enemyGain: "¡%1 obtiene %2 %3!", enemyLoss: "¡%1 pierde %2 %3!", enemyDrain: "¡Le roban %2 %3 a %1!", enemyNoDamage: "¡%1 no recibe daño!", enemyNoHit: "¡Falló! %1 no recibe daño!",
                evasion: "¡%1 esquiva el ataque!", magicEvasion: "¡%1 anula la magia!", magicReflection: "¡%1 refleja la magia!", counterAttack: "¡%1 contraataca!", substitute: "¡%1 protege a %2!", buffAdd: "¡Aumenta %2 de %1!", debuffAdd: "¡Disminuye %2 de %1!", buffRemove: "¡%2 de %1 vuelve a la normalidad!", actionFailure: "¡No tuvo efecto en %1!"
            }, skillTypes: ["", "Magia", "Especial"], itemCategories: ["Objetos", "Armas", "Armaduras", "Objetos clave"],
            runtime: { "¡Paul ataca!": "¡Paul ataca!", "FALLO": "FALLO", "GENIAL": "GENIAL", "REGULAR": "REGULAR", "¡YA!": "¡YA!", "¡HORA DE ESQUIVAR!": "¡HORA DE ESQUIVAR!", "¡Obtienes Potion!": "¡Obtienes Potion!", "SONANDO": "SONANDO" }
        },
        en: {
            language: "Language", languageNames: ["Español", "English"],
            basic: ["Level", "Lv", "HP", "HP", "MP", "MP", "TP", "TP", "EXP", "EXP"],
            commands: ["Fight", "Escape", "Attack", "Guard", "Item", "Skill", "Equip", "Status", "Formation", "Save", "Quit", "Options", "Weapon", "Armor", "Key Items", "Equip", "Optimize", "Clear", "New Game", "Continue", null, "To Title", "Cancel", null, "Buy", "Sell"],
            params: ["Max HP", "Max MP", "Attack", "Defense", "M. Attack", "M. Defense", "Agility", "Luck", "Hit", "Evasion"],
            messages: {
                alwaysDash: "Always Dash", commandRemember: "Command Remember", touchUI: "Touch UI", bgmVolume: "BGM Volume", bgsVolume: "BGS Volume", meVolume: "ME Volume", seVolume: "SE Volume", possession: "Possession",
                expTotal: "Current %1", expNext: "To Next %1", saveMessage: "Which file would you like to save to?", loadMessage: "Which file would you like to load?", file: "File", autosave: "Autosave", partyName: "%1’s Party",
                emerge: "%1 appeared!", preemptive: "%1 got the upper hand!", surprise: "%1 was surprised!", escapeStart: "%1 has started to escape!", escapeFailure: "However, it was unable to escape!", victory: "%1 was victorious!", defeat: "%1 was defeated.",
                obtainExp: "%1 %2 received!", obtainGold: "%1G found!", obtainItem: "%1 found!", levelUp: "%1 is now %2 %3!", obtainSkill: "%1 learned!", useItem: "%1 uses %2!",
                criticalToEnemy: "SMAASH!!", criticalToActor: "OUCH!!", actorDamage: "%1 took %2 damage!", actorRecovery: "%1 recovered %2 %3!", actorGain: "%1 gained %2 %3!", actorLoss: "%1 lost %2 %3!", actorDrain: "%1 was drained of %2 %3!", actorNoDamage: "%1 took no damage!", actorNoHit: "Miss! %1 took no damage!",
                enemyDamage: "%1 took %2 damage!", enemyRecovery: "%1 recovered %2 %3!", enemyGain: "%1 gained %2 %3!", enemyLoss: "%1 lost %2 %3!", enemyDrain: "%1 was drained of %2 %3!", enemyNoDamage: "%1 took no damage!", enemyNoHit: "Miss! %1 took no damage!",
                evasion: "%1 evaded the attack!", magicEvasion: "%1 nullified the magic!", magicReflection: "%1 reflected the magic!", counterAttack: "%1 made a counterattack!", substitute: "%1 protected %2!", buffAdd: "%1’s %2 went up!", debuffAdd: "%1’s %2 went down!", buffRemove: "%1’s %2 returned to normal!", actionFailure: "There was no effect on %1!"
            }, skillTypes: ["", "Magic", "Special"], itemCategories: ["Items", "Weapons", "Armor", "Key Items"],
            runtime: { "¡Paul ataca!": "Paul attacks!", "FALLO": "MISS", "GENIAL": "GREAT", "REGULAR": "OK", "¡YA!": "GO!", "¡HORA DE ESQUIVAR!": "GET READY TO DODGE!", "¡Obtienes Potion!": "You got a Potion!", "SONANDO": "NOW PLAYING" }
        }
    };

    const BASE_SKILL_MESSAGES = {};
    const PAUL_RHYTHM_SKILLS = {
        236: {
            es: ["Homerun", "Dos golpes amplios. Si clavas ambos, aturdes al enemigo.", "¡%1 va a por un Homerun!"],
            en: ["Homerun", "Two heavy hits. Land both perfectly to stun the enemy.", "%1 goes for a Homerun!"]
        },
        237: {
            es: ["Ráfaga", "Cinco golpes rápidos. Si clavas todos, puedes cegar al enemigo.", "¡%1 desata una Ráfaga!"],
            en: ["Flurry", "Five quick hits. Land them all perfectly for a chance to blind.", "%1 unleashes a Flurry!"]
        },
        238: {
            es: ["Pétalos de plomo", "Apunta bien y dispara. Si clavas los tres golpes, puedes aturdir.", "¡%1 usa Pétalos de plomo!"],
            en: ["Lead petals", "Aim well and shoot. Land all three perfectly for a chance to stun.", "%1 uses Lead petals!"]
        },
        239: {
            es: ["Ritmo constante", "Demuestra lo que vales con los enemigos. Inflinge daño extra.", "¡%1 mantiene el Ritmo Constante!"],
            en: ["Steady Rhythm", "Show 'em what you've got to the enemies. Deals extra damage.", "%1 keeps a Steady Rhythm!"]
        }
    };
    const RHYTHM_COMBO_EQUIPMENT = {
        es: ["Brazalete de racha", "Cada golpe rítmico consecutivo aumenta el daño un 5%, hasta un 50%. Fallar rompe la racha."],
        en: ["Combo Band", "Each consecutive rhythm hit increases damage by 5%, up to 50%. A miss breaks the streak."]
    };
    const BASE_STATE_TEXTS = {};
    // En los textos de estado, "@" marca la terminación de género (o/a/e) y se
    // sustituye según el apodo del personaje afectado (ver genderEnding).
    const STATE_ES = {
        1: { name: "Derrotado", message1: "¡%1 ha caído!", message2: "¡%1 ha sido derrotad@!", message4: "¡%1 revive!" },
        4: { name: "Veneno", message1: "¡%1 está envenenad@!", message2: "¡%1 está envenenad@!", message4: "¡%1 ya no está envenenad@!" },
        5: { name: "Ceguera", message1: "¡%1 está cegad@!", message2: "¡%1 está cegad@!", message4: "¡%1 ya no está cegad@!" },
        6: { name: "Silencio", message1: "¡%1 ha sido silenciad@!", message2: "¡%1 ha sido silenciad@!", message4: "¡%1 ya no está silenciad@!" },
        7: { name: "Furia", message1: "¡%1 está enfurecid@!", message2: "¡%1 está enfurecid@!", message4: "¡%1 ya no está enfurecid@!" },
        8: { name: "Confusión", message1: "¡%1 está confundid@!", message2: "¡%1 está confundid@!", message4: "¡%1 ya no está confundid@!" },
        9: { name: "Encanto", message1: "¡%1 está hechizad@!", message2: "¡%1 está hechizad@!", message4: "¡%1 ya no está hechizad@!" },
        10: { name: "Sueño", message1: "¡%1 se duerme!", message2: "¡%1 se duerme!", message3: "%1 está dormid@.", message4: "¡%1 se despierta!" },
        12: { name: "Parálisis", message1: "¡%1 está paralizad@ y no puede moverse!", message2: "¡%1 está paralizad@!", message3: "¡%1 está paralizad@ y no puede moverse!", message4: "¡%1 ya no está paralizad@!" },
        13: { name: "Aturdimiento", message1: "¡%1 pierde el equilibrio!", message2: "¡%1 pierde el equilibrio!", message3: "%1 sigue tambaleándose...", message4: "¡%1 recupera el equilibrio!" },
        20: { name: "Provocar", message1: "¡Ahora es más fácil golpear a %1!" },
        21: { name: "Ocultarse", message1: "¡Ahora es más difícil golpear a %1!" },
        25: { name: "Aura de fuego", message1: "%1 queda envuelt@ en un aura de fuego.", message2: "%1 queda envuelt@ en un aura de fuego." },
        26: { name: "Aura de hielo", message1: "%1 queda envuelt@ en un aura helada.", message2: "%1 queda envuelt@ en un aura helada." },
        27: { name: "Aura eléctrica", message1: "%1 queda envuelt@ en un aura eléctrica.", message2: "%1 queda envuelt@ en un aura eléctrica." }
    };

    // Terminación de género (o/a/e) según el apodo del personaje. Los enemigos
    // no tienen apodo: se lee <terminacion: a> de su nota (por defecto, "o").
    const GENDER_ENDINGS = new Map([["o", "o"], ["a", "a"], ["e", "e"], ["el", "o"], ["él", "o"], ["ella", "a"], ["elle", "e"]]);
    function genderEnding(battler) {
        let raw = "";
        if (battler && battler.isActor && battler.isActor()) {
            raw = battler.nickname();
        } else if (battler && battler.enemy && battler.enemy()) {
            const match = /<terminaci[oó]n\s*:\s*([^>]+)>/i.exec(battler.enemy().note || "");
            raw = match ? match[1] : "";
        }
        const key = String(raw || "").trim().replace(/^-+/, "").toLowerCase();
        return GENDER_ENDINGS.get(key) || "o";
    }

    // Sustituye "@" en los mensajes de los estados dados mientras dura fn().
    // El log de batalla formatea el texto de forma síncrona, así que basta con
    // resolver la terminación justo antes y restaurar el original después.
    function withEnding(battler, states, fn) {
        const ending = genderEnding(battler);
        const saved = [];
        for (const state of states || []) {
            if (!state) continue;
            for (const key of ["message1", "message2", "message3", "message4"]) {
                const text = state[key];
                if (typeof text === "string" && text.includes("@")) {
                    saved.push([state, key, text]);
                    state[key] = text.replace(/@/g, ending);
                }
            }
        }
        try {
            return fn();
        } finally {
            for (const [state, key, text] of saved) state[key] = text;
        }
    }

    // Se instala tras cargar todos los plugins (desde Scene_Boot.start) para
    // envolver la versión final de Window_BattleLog, sea la base o la de VisuMZ.
    let genderHooksInstalled = false;
    function installGenderedStateMessages() {
        if (genderHooksInstalled || typeof Window_BattleLog === "undefined") return;
        genderHooksInstalled = true;
        const proto = Window_BattleLog.prototype;

        const displayAddedStates = proto.displayAddedStates;
        proto.displayAddedStates = function(target) {
            return withEnding(target, target.result().addedStateObjects(), () => displayAddedStates.call(this, target));
        };
        const displayRemovedStates = proto.displayRemovedStates;
        proto.displayRemovedStates = function(target) {
            return withEnding(target, target.result().removedStateObjects(), () => displayRemovedStates.call(this, target));
        };
        const displayCurrentState = proto.displayCurrentState;
        proto.displayCurrentState = function(subject) {
            return withEnding(subject, subject.states(), () => displayCurrentState.call(this, subject));
        };
        // Red de seguridad: si algún "@" llega sin resolver, se muestra como "o".
        const addText = proto.addText;
        proto.addText = function(text, ...rest) {
            if (typeof text === "string") text = text.replace(/@/g, "o");
            return addText.call(this, text, ...rest);
        };
    }
    PaulLanguage.current = () => ConfigManager.language === "en" ? "en" : "es";
    PaulLanguage.text = key => (UI[PaulLanguage.current()].runtime[key] ?? key);
    PaulLanguage.label = key => key === "language" ? UI[PaulLanguage.current()].language : key;
    PaulLanguage.languageName = () => UI[PaulLanguage.current()].languageNames[PaulLanguage.current() === "en" ? 1 : 0];

    PaulLanguage.apply = function() {
        if (!$dataSystem) return;
        const lang = PaulLanguage.current();
        const words = UI[lang];
        const terms = $dataSystem.terms;
        terms.basic = words.basic.slice();
        // El MP es el recurso de habilidades del juego y se presenta como SP.
        terms.basic[4] = "SP";
        terms.basic[5] = "SP";
        terms.commands = words.commands.slice();
        terms.params = words.params.slice();
        terms.messages = Object.assign({}, terms.messages, words.messages);
        $dataSystem.skillTypes = words.skillTypes.slice();
        if (lang === "es") {
            $dataSystem.armorTypes = ["", "Armadura general", "Armadura mágica", "Armadura ligera", "Armadura pesada", "Escudo pequeño", "Escudo grande"];
            $dataSystem.weaponTypes = ["", "Daga", "Espada", "Mayal", "Hacha", "Látigo", "Bastón", "Arco", "Ballesta", "Pistola", "Garra", "Guante", "Lanza"];
        } else {
            $dataSystem.armorTypes = ["", "General Armor", "Magic Armor", "Light Armor", "Heavy Armor", "Small Shield", "Large Shield"];
            $dataSystem.weaponTypes = ["", "Dagger", "Sword", "Flail", "Axe", "Whip", "Staff", "Bow", "Crossbow", "Gun", "Claw", "Glove", "Spear"];
        }
        if ($dataSkills && $dataSkills[1]) {
            if (BASE_SKILL_MESSAGES[1] === undefined) BASE_SKILL_MESSAGES[1] = $dataSkills[1].message1;
            $dataSkills[1].message1 = lang === "es" ? "¡%1 ataca!" : "%1 attacks!";
        }
        for (const [idText, variants] of Object.entries(PAUL_RHYTHM_SKILLS)) {
            const skill = $dataSkills && $dataSkills[Number(idText)];
            if (!skill) continue;
            const [name, description, message1] = variants[lang];
            skill.name = name;
            skill.description = description;
            skill.message1 = message1;
        }
        if ($dataArmors && $dataArmors[101]) {
            const [name, description] = RHYTHM_COMBO_EQUIPMENT[lang];
            $dataArmors[101].name = name;
            $dataArmors[101].description = description;
        }
        if ($dataClasses && $dataClasses[1]) {
            $dataClasses[1].name = lang === "es" ? "Bateador" : "Batter";
        }
        if ($dataStates) {
            for (const state of $dataStates) {
                if (!state) continue;
                if (!BASE_STATE_TEXTS[state.id]) {
                    BASE_STATE_TEXTS[state.id] = {
                        name: state.name,
                        message1: state.message1,
                        message2: state.message2,
                        message3: state.message3,
                        message4: state.message4
                    };
                }
                const localized = lang === "es" ? STATE_ES[state.id] : null;
                Object.assign(state, localized || BASE_STATE_TEXTS[state.id]);
            }
        }
        if ($gameMap && $gameMap.requestRefresh) $gameMap.requestRefresh();
    };

    const _ConfigManager_makeData = ConfigManager.makeData;
    ConfigManager.makeData = function() {
        const config = _ConfigManager_makeData.call(this);
        config.language = this.language || "es";
        return config;
    };
    const _ConfigManager_applyData = ConfigManager.applyData;
    ConfigManager.applyData = function(config) {
        _ConfigManager_applyData.call(this, config);
        this.language = config.language === "en" ? "en" : "es";
    };
    ConfigManager.language = "es";

    // VisuMZ analiza los notetags de cada clase durante el arranque y espera
    // que todas tengan `note` como texto. Algunos proyectos/copias antiguas
    // pueden traer clases sin ese campo, lo que provoca `note.match` fallando
    // antes de que la escena de inicio llegue a mostrarse.
    const _DataManager_onLoad = DataManager.onLoad;
    DataManager.onLoad = function(object) {
        if (Array.isArray(object)) {
            for (const entry of object) {
                if (entry && Array.isArray(entry.expParams) &&
                    Array.isArray(entry.learnings) && Array.isArray(entry.params) &&
                    typeof entry.note !== "string") {
                    entry.note = "";
                }
            }
        }
        _DataManager_onLoad.call(this, object);
    };

    // Migra partidas creadas antes de que se añadieran los aprendizajes:
    // MZ normalmente solo los concede al subir de nivel, no retroactivamente.
    const _DataManager_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        _DataManager_extractSaveContents.call(this, contents);
        const actors = $gameActors && $gameActors._data ? $gameActors._data : [];
        for (const actor of actors) {
            if (!actor || !actor.currentClass) continue;
            const classData = actor.currentClass();
            for (const learning of classData.learnings || []) {
                if (learning.level <= actor.level) actor.learnSkill(learning.skillId);
            }
        }
        const paul = $gameActors && $gameActors.actor ? $gameActors.actor(1) : null;
        const comboGear = $dataArmors && $dataArmors[101];
        if (paul && comboGear && $gameParty && $gameSystem && !$gameSystem._rhythmComboGearMigrationDone) {
            if (!paul.isEquipped(comboGear) && !$gameParty.hasItem(comboGear, true)) {
                $gameParty.gainItem(comboGear, 1);
            }
            if (!paul.isEquipped(comboGear) && paul.equips()[4] == null && $gameParty.hasItem(comboGear, true)) {
                paul.changeEquip(4, comboGear);
            }
            $gameSystem._rhythmComboGearMigrationDone = true;
        }
    };

    // Ejecuta una segunda comprobación justo antes del parser de VisuMZ.
    // Su onDatabaseLoaded se instaló antes que este plugin, por lo que este
    // envoltorio corre primero y garantiza que todas las clases tengan note.
    const _Scene_Boot_onDatabaseLoaded = Scene_Boot.prototype.onDatabaseLoaded;
    Scene_Boot.prototype.onDatabaseLoaded = function() {
        if (Array.isArray($dataClasses)) {
            for (const entry of $dataClasses) {
                if (!entry) continue;
                if (typeof entry.note !== "string") entry.note = "";
                // VisuMZ's class parser calls learning.note.match() too,
                // although vanilla MZ learning records do not define `note`.
                for (const learning of entry.learnings || []) {
                    if (learning && typeof learning.note !== "string") learning.note = "";
                }
            }
        }
        _Scene_Boot_onDatabaseLoaded.call(this);
    };

    const _Scene_Boot_start = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function() {
        _Scene_Boot_start.call(this);
        PaulLanguage.apply();
        installGenderedStateMessages();
    };

    // Usa EarthboundDialogue en el registro de combate y en los mensajes que
    // aparezcan durante una batalla. El resto de diálogos conserva su fuente.
    const _Window_Base_resetFontSettings = Window_Base.prototype.resetFontSettings;
    Window_Base.prototype.resetFontSettings = function() {
        _Window_Base_resetFontSettings.call(this);
        const inBattle = SceneManager._scene instanceof Scene_Battle;
        const isBattleText = this instanceof Window_BattleLog ||
            ((this instanceof Window_Message || this instanceof Window_NameBox || this instanceof Window_Help ||
                this instanceof Window_BattleSkill || this instanceof Window_BattleItem) && inBattle);
        if (isBattleText && typeof CustomFont !== "undefined") {
            this.contents.fontFace = CustomFont.FAMILY;
            this.contents.outlineWidth = 0;
        }
    };

    // En batalla, el cuadro de diálogo usa una caja inferior propia, con
    // fondo negro y borde gris, como la referencia visual del proyecto.
    Scene_Battle.prototype.messageWindowRect = function() {
        return new Rectangle(8, Graphics.boxHeight - 208, Graphics.boxWidth - 16, 192);
    };

    const _Window_Message_updatePlacement = Window_Message.prototype.updatePlacement;
    Window_Message.prototype.updatePlacement = function() {
        if (SceneManager._scene instanceof Scene_Battle) {
            this._positionType = $gameMessage.positionType();
            this.x = 8;
            this.y = Graphics.boxHeight - this.height - 16;
            return;
        }
        _Window_Message_updatePlacement.call(this);
    };

    const _Window_Message_updateBackground = Window_Message.prototype.updateBackground;
    Window_Message.prototype.updateBackground = function() {
        if (!(SceneManager._scene instanceof Scene_Battle)) {
            _Window_Message_updateBackground.call(this);
            return;
        }
        this._background = 2;
        this.setBackgroundType(2);
        this.opacity = 0;
        this.backOpacity = 0;
        this._drawBattleDialogPanel();
    };

    Window_Message.prototype._drawBattleDialogPanel = function() {
        this._battleDialogPanel = this._battleDialogPanel || createBattlePanel(this);
        if (!this._battleDialogPanel.parent) this.addChildAt(this._battleDialogPanel, 0);
    };

    function createBattlePanel(window) {
        const bitmap = new Bitmap(window.width, window.height);
        const context = bitmap.context;
        const inset = 1.5;
        const radius = 6;
        const right = bitmap.width - inset;
        const bottom = bitmap.height - inset;
        context.beginPath();
        context.moveTo(inset + radius, inset);
        context.lineTo(right - radius, inset);
        context.quadraticCurveTo(right, inset, right, inset + radius);
        context.lineTo(right, bottom - radius);
        context.quadraticCurveTo(right, bottom, right - radius, bottom);
        context.lineTo(inset + radius, bottom);
        context.quadraticCurveTo(inset, bottom, inset, bottom - radius);
        context.lineTo(inset, inset + radius);
        context.quadraticCurveTo(inset, inset, inset + radius, inset);
        context.closePath();
        context.fillStyle = "#000000";
        context.fill();
        context.strokeStyle = "#c9c9c9";
        context.lineWidth = 3;
        context.stroke();
        bitmap._baseTexture.update();
        return new Sprite(bitmap);
    }

    function styleBattleSelectionWindow(window, styleList) {
        if (!window) return;
        window.opacity = 0;
        window.backOpacity = 0;
        window._battleUiPanel = createBattlePanel(window);
        window.addChildAt(window._battleUiPanel, 0);
        if (window.contents && typeof CustomFont !== "undefined") {
            window.contents.fontFace = CustomFont.FAMILY;
            window.contents.outlineWidth = 0;
        }
        if (!styleList) return;

        window.drawItemBackground = function(index) {
            if (index !== this.index()) return;
            const rect = this.itemRect(index);
            const x = rect.x + 2;
            const y = rect.y + 2;
            const width = Math.max(0, rect.width - 4);
            const height = Math.max(0, rect.height - 4);
            this.contents.fillRect(x, y, width, height, "#252525");
            const context = this.contents.context;
            context.strokeStyle = "#888888";
            context.lineWidth = 1;
            context.strokeRect(x + 0.5, y + 0.5, Math.max(0, width - 1), Math.max(0, height - 1));
            this.contents._baseTexture.update();
        };

        const originalRefreshCursor = window._refreshCursor;
        window._refreshCursor = function() {
            originalRefreshCursor.call(this);
            if (this._cursorSprite) this._cursorSprite.visible = false;
        };
        const originalSelect = window.select;
        window.select = function(index) {
            originalSelect.call(this, index);
            if (this.contents) this.refresh();
        };
        window._refreshCursor();
    }

    const _Scene_Battle_createHelpWindow = Scene_Battle.prototype.createHelpWindow;
    Scene_Battle.prototype.createHelpWindow = function() {
        _Scene_Battle_createHelpWindow.call(this);
        styleBattleSelectionWindow(this._helpWindow, false);
    };

    const _Scene_Battle_createSkillWindow = Scene_Battle.prototype.createSkillWindow;
    Scene_Battle.prototype.createSkillWindow = function() {
        _Scene_Battle_createSkillWindow.call(this);
        styleBattleSelectionWindow(this._skillWindow, true);
    };

    const _Scene_Battle_createItemWindow = Scene_Battle.prototype.createItemWindow;
    Scene_Battle.prototype.createItemWindow = function() {
        _Scene_Battle_createItemWindow.call(this);
        styleBattleSelectionWindow(this._itemWindow, true);
    };

    const _Window_Base_updateBattleUiPanel = Window_Base.prototype.update;
    Window_Base.prototype.update = function() {
        _Window_Base_updateBattleUiPanel.call(this);
        if (this._battleUiPanel) {
            this._battleUiPanel.alpha = this.visible ? this.openness / 255 : 0;
        }
    };

    const _Window_NameBox_updateBackground = Window_NameBox.prototype.updateBackground;
    Window_NameBox.prototype.updateBackground = function() {
        if (!(SceneManager._scene instanceof Scene_Battle)) {
            _Window_NameBox_updateBackground.call(this);
            return;
        }
        this.setBackgroundType(2);
        this.opacity = 0;
        this.backOpacity = 0;
        if (this.width > 0) {
            if (!this._battleNamePanel || this._battleNamePanel.bitmap.width !== this.width ||
                this._battleNamePanel.bitmap.height !== this.height) {
                if (this._battleNamePanel && this._battleNamePanel.parent) {
                    this.removeChild(this._battleNamePanel);
                }
                this._battleNamePanel = createBattlePanel(this);
            }
            if (!this._battleNamePanel.parent) this.addChildAt(this._battleNamePanel, 0);
            this._battleNamePanel.alpha = 1;
        } else if (this._battleNamePanel) {
            this._battleNamePanel.alpha = 0;
        }
    };

    const _Window_NameBox_update = Window_NameBox.prototype.update;
    Window_NameBox.prototype.update = function() {
        _Window_NameBox_update.call(this);
        if (this._battleNamePanel) {
            const inBattle = SceneManager._scene instanceof Scene_Battle;
            this._battleNamePanel.alpha = inBattle && this._name ? this.openness / 255 : 0;
        }
    };

    const _Window_Message_update = Window_Message.prototype.update;
    Window_Message.prototype.update = function() {
        _Window_Message_update.call(this);
        if (this._battleDialogPanel) {
            const inBattle = SceneManager._scene instanceof Scene_Battle;
            this._battleDialogPanel.alpha = inBattle ? this.openness / 255 : 0;
        }
    };

    // No mostrar el mensaje automático «X apareció» al entrar en batalla.
    // Se conserva el narrador para acciones y también los avisos de sorpresa
    // o ataque preventivo.
    BattleManager.displayStartMessages = function() {
        if (this._preemptive) {
            $gameMessage.add(TextManager.preemptive.format($gameParty.name()));
        } else if (this._surprise) {
            $gameMessage.add(TextManager.surprise.format($gameParty.name()));
        }
    };

    const _Window_Options_addGeneralOptions = Window_Options.prototype.addGeneralOptions;
    Window_Options.prototype.addGeneralOptions = function() {
        _Window_Options_addGeneralOptions.call(this);
        this.addCommand(PaulLanguage.label("language"), "language");
    };
    const _Window_Options_statusText = Window_Options.prototype.statusText;
    Window_Options.prototype.statusText = function(index) {
        if (this.commandSymbol(index) === "language") return PaulLanguage.languageName();
        return _Window_Options_statusText.call(this, index);
    };
    const _Window_Options_processOk = Window_Options.prototype.processOk;
    Window_Options.prototype.processOk = function() {
        if (this.commandSymbol(this.index()) === "language") {
            ConfigManager.language = PaulLanguage.current() === "es" ? "en" : "es";
            PaulLanguage.apply();
            ConfigManager.save();
            this._list[this.index()].name = PaulLanguage.label("language");
            this.redrawItem(this.index());
            SoundManager.playCursor();
            return;
        }
        _Window_Options_processOk.call(this);
    };
    for (const method of ["cursorRight", "cursorLeft"]) {
        const original = Window_Options.prototype[method];
        Window_Options.prototype[method] = function(wrap) {
            if (this.commandSymbol(this.index()) === "language") return this.processOk();
            original.call(this, wrap);
        };
    }

    const _Game_Message_allText = Game_Message.prototype.allText;
    Game_Message.prototype.allText = function() {
        const language = PaulLanguage.current();
        return _Game_Message_allText.call(this)
            .replace(/<es>([\s\S]*?)<\/es>\s*<en>([\s\S]*?)<\/en>|<en>([\s\S]*?)<\/en>\s*<es>([\s\S]*?)<\/es>/gi,
                (_match, esFirst, enSecond, enFirst, esSecond) => language === "en" ? (enSecond ?? enFirst) : (esFirst ?? esSecond))
            .replace(/¡Obtienes Potion!/g, PaulLanguage.text("¡Obtienes Potion!"));
    };
})();
