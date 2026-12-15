/*:
 * @plugindesc v0.1.0 Técnicas derivadas da arma, magias conhecidas e livros transacionais.
 * @author Codex
 * @help Após Arena_Resources e MV_AbilityRules. Sem plugins externos/parâmetros.
 * Configuração data/ArenaAbilities.json. API ArenaAbilities.available(actor),
 * invalidateShortcuts(actor), learnBook(actor,item). Sem novo namespace de save.
 * Vigor: apenas o consumidor Arena_Resources; Mana e aprendizado nativos.
 * Valida BattleManager.startAction, inclusive ação forçada e seleção antiga.
 * Menu de itens informa livros conhecidos; não concede livros na campanha.
 * Consulta Scene_Skill no tema dos menus (subclasses locais; batalha intacta).
 */
var ArenaAbilities;
(function() {
    'use strict';
    DataManager._databaseFiles.push({ name: '$arenaAbilities', src: 'ArenaAbilities.json' });
    var executions = new WeakMap();
    function owned(a) { return a && a.isActor() && a.actorId() === $arenaAbilities.actorId; }
    function technique(id) { return $arenaAbilities.techniques.some(function(d) { return d.skillId === id; }); }
    function spell(id) { return $arenaAbilities.spellIds.indexOf(id) >= 0; }
    function managed(a) { return a && a.isSkill() && owned(a.subject()) && (technique(a.item().id) || spell(a.item().id)); }
    function book(item) { return DataManager.isItem(item) && $arenaAbilities.books.filter(function(d) { return d.itemId === item.id; })[0]; }
    ArenaAbilities = {
        available: function(a) {
            var weapon = a.weapons()[0];
            return MVAbilityRules.available($arenaAbilities.techniques, weapon ? weapon.wtypeId : 0);
        },
        invalidateShortcuts: function(a) {
            if (!owned(a)) return;
            var available = this.available(a), slots = ArenaPersistence.snapshot().hotbar;
            Object.keys(slots).forEach(function(slot) {
                var ref = slots[slot];
                if (ref && ref.kind === 'skill' && technique(ref.id) && available.indexOf(ref.id) < 0) ArenaPersistence.setShortcut(slot, null);
            });
        },
        learnBook: function(a, item) {
            var definition = DataManager.isItem(item) && book(item);
            if (!owned(a) || !definition || $gameParty.inBattle()) return 'invalid';
            if (a.isLearnedSkill(definition.skillId)) return 'already-known';
            if (!$gameParty.hasItem(item)) return 'missing';
            if (!a.canUse(item)) return 'unavailable';
            var oldSkills = a._skills.slice(), count = $gameParty.numItems(item);
            try {
                a.learnSkill(definition.skillId);
                if (!a.isLearnedSkill(definition.skillId)) throw new Error('Aprendizado não confirmado');
                $gameParty.consumeItem(item);
                if ($gameParty.numItems(item) !== count - 1) throw new Error('Consumo incompleto');
                return 'learned';
            } catch (error) {
                a._skills = oldSkills;
                $gameParty.gainItem(item, count - $gameParty.numItems(item), false);
                return 'failed';
            }
        }
    };
    var skills = Game_Actor.prototype.skills;
    Game_Actor.prototype.skills = function() {
        var list = skills.apply(this, arguments);
        if (!owned(this)) return list;
        list = list.filter(function(s) { return !technique(s.id); });
        ArenaAbilities.available(this).forEach(function(id) { list.push($dataSkills[id]); });
        return list.sort(function(a, b) { return a.id - b.id; });
    };
    var conditions = Game_BattlerBase.prototype.meetsSkillConditions;
    Game_BattlerBase.prototype.meetsSkillConditions = function(skill) {
        if (owned(this) && (technique(skill.id) && ArenaAbilities.available(this).indexOf(skill.id) < 0 ||
                spell(skill.id) && !this.isLearnedSkill(skill.id))) return false;
        return conditions.apply(this, arguments);
    };
    var refresh = Game_Actor.prototype.refresh;
    Game_Actor.prototype.refresh = function() {
        refresh.apply(this, arguments);
        if ($gameSystem && $gameActors && owned(this) && $gameActors._data[this.actorId()] === this) ArenaAbilities.invalidateShortcuts(this);
    };
    var extract = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        extract.apply(this, arguments);
        var a = $gameActors._data[$arenaAbilities.actorId];
        if (a) ArenaAbilities.invalidateShortcuts(a);
    };
    var valid = Game_Action.prototype.isValid;
    Game_Action.prototype.isValid = function() {
        return managed(this) ? this.subject().canUse(this.item()) : valid.apply(this, arguments);
    };
    var nativeUse = Game_Battler.prototype.useItem;
    Game_Battler.prototype.useItem = function(item) {
        if (owned(this) && book(item)) return ArenaAbilities.learnBook(this, item);
        if (owned(this) && DataManager.isSkill(item) && (technique(item.id) || spell(item.id)) && !this.canUse(item)) return false;
        return nativeUse.apply(this, arguments);
    };
    var start = BattleManager.startAction;
    BattleManager.startAction = function() {
        var action = this._subject && this._subject.currentAction();
        this._arenaFailure = null;
        if (action && action.isItem() && owned(action.subject()) && book(action.item())) {
            this._arenaFailure = 'book-menu-only'; this._targets = []; this._phase = 'turn'; return false;
        }
        if (!managed(action)) return start.apply(this, arguments);
        if (executions.has(action)) { this._arenaFailure = 'already-executed'; return false; }
        if (!action.isValid()) {
            this._arenaFailure = 'unavailable';
            this._targets = []; this._phase = 'turn'; return false;
        }
        // Generate targets once: never reroll random targets during revalidation.
        var targets = action.makeTargets();
        if (!targets.length) { this._arenaFailure = 'no-target'; this._targets = []; this._phase = 'turn'; return false; }
        var makeTargets = action.makeTargets;
        executions.set(action, true);
        action.makeTargets = function() { return targets; };
        try { return start.apply(this, arguments); }
        finally { action.makeTargets = makeTargets; }
    };
    var itemConditions = Game_BattlerBase.prototype.meetsItemConditions;
    Game_BattlerBase.prototype.meetsItemConditions = function(item) {
        var definition = book(item);
        if (owned(this) && definition && this.isLearnedSkill(definition.skillId)) return false;
        return itemConditions.apply(this, arguments);
    };
    var help = Window_ItemList.prototype.updateHelp;
    Window_ItemList.prototype.updateHelp = function() {
        help.apply(this, arguments);
        var definition = book(this.item()), a = $gameActors.actor($arenaAbilities.actorId);
        if (definition && a.isLearnedSkill(definition.skillId) && this._helpWindow) {
            this._helpWindow.setText('Já conhece ' + $dataSkills[definition.skillId].name + '. Livro preservado.');
        }
    };
    var useItem = Scene_ItemBase.prototype.useItem;
    Scene_ItemBase.prototype.useItem = function() {
        var item = this.item(), definition = DataManager.isItem(item) && book(item);
        if (!definition) return useItem.apply(this, arguments);
        var result = ArenaAbilities.learnBook(this.user(), item);
        this._itemWindow.refresh(); this._actorWindow.refresh();
        this._helpWindow.setText(result === 'learned' ? 'Aprendeu ' + $dataSkills[definition.skillId].name + '. Um livro consumido.' :
            result === 'already-known' ? 'Magia já conhecida. Livro preservado.' : 'Não foi possível aprender. Livro preservado.');
    };
    var drawCost = Window_SkillList.prototype.drawSkillCost;
    Window_SkillList.prototype.drawSkillCost = function(skill, x, y, width) {
        if (skill.meta.ArenaVigorCost && technique(skill.id)) {
            this.changeTextColor(this.systemColor());
            this.drawText(skill.meta.ArenaVigorCost + ' V', x, y, width, 'right');
        } else drawCost.apply(this, arguments);
    };
    // Consulta de habilidades no menu (REF15, apresentação). Somente Scene_Skill:
    // subclasses locais; listas/ajuda nativas e a seleção da batalha ficam intactas.
    // Uso, custos, requisitos e handlers continuam os nativos/Resources.
    var SK = { header: 100, typeW: 212, listH: 288, detailH: 176, pad: 12, rowH: 52, typeH: 48 };
    var C = { gold: '#dcc892', text: '#e0dfd4', soft: '#bfc7bd', dim: '#8e9b98', mute: '#71807c', line: '#4a5b58',
        vigor: '#b0ce9c', mana: '#a5c6df', hp: '#e39a8f', warn: '#e0c68b', row: 'rgba(25,44,47,.45)', chip: 'rgba(20,33,38,.6)' };
    function theme(w) { if (window.ArenaBattleUI) ArenaBattleUI.theme(w); }
    function frame(b, x, y, w, h, fill, stroke) {
        var c = b._context; c.save(); c.beginPath(); c.moveTo(x + 5, y); c.lineTo(x + w - 5, y); c.quadraticCurveTo(x + w, y, x + w, y + 5);
        c.lineTo(x + w, y + h - 5); c.quadraticCurveTo(x + w, y + h, x + w - 5, y + h); c.lineTo(x + 5, y + h); c.quadraticCurveTo(x, y + h, x, y + h - 5);
        c.lineTo(x, y + 5); c.quadraticCurveTo(x, y, x + 5, y); c.closePath();
        if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } c.restore(); b._setDirty();
    }
    // Long text: shrink down to min, then ellipsis. Never draws past width.
    function fit(b, text, x, y, w, h, size, min, align) {
        var t = String(text), s = size; b.fontSize = s;
        while (s > min && b.measureTextWidth(t) > w) b.fontSize = --s;
        if (b.measureTextWidth(t) > w) { while (t.length > 1 && b.measureTextWidth(t + '…') > w) t = t.slice(0, -1); t += '…'; }
        b.drawText(t, x, y, w, h, align || 'left');
    }
    function wrapText(b, text, width, max) {
        var lines = [];
        String(text || '').split('\n').forEach(function(p) {
            var line = '';
            p.split(/\s+/).filter(Boolean).forEach(function(word) {
                var next = line ? line + ' ' + word : word;
                if (b.measureTextWidth(next) > width && line) { lines.push(line); line = word; } else line = next;
            });
            if (line) lines.push(line);
        });
        if (lines.length > max) { lines = lines.slice(0, max); var last = lines[max - 1];
            while (last.length > 1 && b.measureTextWidth(last + '…') > width) last = last.slice(0, -1); lines[max - 1] = last + '…'; }
        return lines;
    }
    function techniqueDef(id) { return $arenaAbilities.techniques.filter(function(d) { return d.skillId === id; })[0]; }
    function kindOf(s) { return technique(s.id) || s.stypeId === stypeOf($arenaAbilities.techniques) ? 'Técnica' : spell(s.id) || s.stypeId === stypeOf($arenaAbilities.spellIds) ? 'Magia' : ($dataSystem.skillTypes[s.stypeId] || 'Habilidade'); }
    function weaponOf(s) { var d = techniqueDef(s.id); return d ? (d.weaponType ? $dataSystem.weaponTypes[d.weaponType] || '' : 'Desarmado') : ''; }
    function costsOf(a, s) {
        var list = [], v = Number(s.meta && s.meta.ArenaVigorCost || 0), mp = a ? a.skillMpCost(s) : s.mpCost, tp = a ? a.skillTpCost(s) : s.tpCost;
        if (v) list.push([v + ' Vigor', C.vigor]); if (mp) list.push([mp + ' Mana', C.mana]); if (tp) list.push([tp + ' ' + TextManager.tpA, C.warn]);
        return list;
    }
    function usageOf(s) {
        return s.occasion === 1 ? ['Somente em combate', C.warn] : s.occasion === 2 ? ['Somente fora de combate', C.soft] :
            s.occasion === 3 ? ['Sem uso direto', C.dim] : ['Em combate e no menu', C.soft];
    }
    function stypeOf(list) { var s = list.length && $dataSkills[list[0].skillId || list[0]]; return s ? s.stypeId : -1; }
    function emptyText(stypeId) {
        return stypeId === stypeOf($arenaAbilities.techniques) ? 'Nenhuma técnica disponível com a arma equipada.' :
            stypeId === stypeOf($arenaAbilities.spellIds) ? 'Nenhuma magia conhecida.' : 'Nenhuma habilidade nesta categoria.';
    }
    function drawIcon(w, s, x, y, size) { if (window.ArenaBattleUI && ArenaBattleUI.itemIcon) ArenaBattleUI.itemIcon(w, s, x, y, size); }
    function chipRow(b, chips, x, y, maxX) {
        chips.forEach(function(c) {
            b.fontSize = 16; var w = Math.min(b.measureTextWidth(c[0]) + 22, maxX - x); if (w < 40) return;
            frame(b, x, y, w, 28, C.chip, C.line); b.textColor = c[1]; fit(b, c[0], x + 11, y, w - 22, 28, 16, 13, 'center'); x += w + 8;
        });
    }
    function skillsOf(a, stypeId) { return a ? a.skills().filter(function(s) { return s.stypeId === stypeId; }) : []; }

    function SkillHeader() { this.initialize.apply(this, arguments); }
    SkillHeader.prototype = Object.create(Window_SkillStatus.prototype); SkillHeader.prototype.constructor = SkillHeader;
    SkillHeader.prototype.initialize = function(x, y, w, h) { Window_SkillStatus.prototype.initialize.call(this, x, y, w, h); theme(this); };
    SkillHeader.prototype.standardPadding = function() { return SK.pad; };
    SkillHeader.prototype.refresh = function() {
        var b = this.contents, cw = this.contentsWidth(), a = this._actor; b.clear(); if (!a) return;
        b.fontSize = 26; b.textColor = C.gold; b.drawText('Habilidades', 4, 0, 260, 34);
        b.textColor = C.soft; fit(b, a.name() + ' · nível ' + a.level, 270, 2, cw - 274, 30, 19, 14, 'right');
        var chips = [['Vida', a.hp + ' / ' + a.mhp, C.hp], ['Mana', a.mp + ' / ' + a.mmp, C.mana]];
        if (owned(a) && window.ArenaResources) { var v = ArenaResources.snapshot().vigor; chips.push(['Vigor', v.current + ' / ' + v.maximum, C.vigor]); }
        var cwid = Math.floor((cw - 8 * (chips.length - 1)) / chips.length);
        chips.forEach(function(c, i) { var x = i * (cwid + 8); frame(b, x, 40, cwid, 38, C.chip, C.line);
            b.fontSize = 17; b.textColor = '#b7c1bc'; b.drawText(c[0], x + 12, 44, 80, 30); b.textColor = c[2]; fit(b, c[1], x + 92, 43, cwid - 104, 30, 22, 15, 'right'); });
    };

    function SkillTypes() { this.initialize.apply(this, arguments); }
    SkillTypes.prototype = Object.create(Window_SkillType.prototype); SkillTypes.prototype.constructor = SkillTypes;
    SkillTypes.prototype.initialize = function(x, y) { Window_SkillType.prototype.initialize.call(this, x, y); theme(this); };
    SkillTypes.prototype.windowWidth = function() { return SK.typeW; };
    SkillTypes.prototype.windowHeight = function() { return SK.listH; };
    SkillTypes.prototype.standardPadding = function() { return SK.pad; };
    SkillTypes.prototype.itemHeight = function() { return SK.typeH; };
    SkillTypes.prototype.drawItem = function(index) {
        var r = this.itemRect(index), b = this.contents, n = skillsOf(this._actor, this._list[index].ext).length;
        b.textColor = n ? C.text : C.mute; fit(b, this.commandName(index), r.x + 10, r.y + 9, r.width - 64, 30, 21, 15);
        frame(b, r.x + r.width - 46, r.y + 11, 36, 26, C.chip, C.line); b.fontSize = 16; b.textColor = n ? C.gold : C.mute;
        b.drawText(String(n), r.x + r.width - 46, r.y + 11, 36, 26, 'center');
    };
    SkillTypes.prototype.updateHelp = function() { if (this._helpWindow.setCategory) this._helpWindow.setCategory(this._actor, this.currentExt()); };
    SkillTypes.prototype.activate = function() { Window_SkillType.prototype.activate.call(this); this.callUpdateHelp(); };

    function SkillList() { this.initialize.apply(this, arguments); }
    SkillList.prototype = Object.create(Window_SkillList.prototype); SkillList.prototype.constructor = SkillList;
    SkillList.prototype.initialize = function(x, y, w, h) { Window_SkillList.prototype.initialize.call(this, x, y, w, h); theme(this); };
    SkillList.prototype.standardPadding = function() { return SK.pad; };
    SkillList.prototype.maxCols = function() { return 1; };
    SkillList.prototype.spacing = function() { return 0; };
    SkillList.prototype.itemHeight = function() { return SK.rowH; };
    SkillList.prototype.drawAllItems = function() {
        Window_SkillList.prototype.drawAllItems.call(this);
        if (!this.maxItems() && this._actor && this._stypeId) {
            var b = this.contents; b.fontSize = 19; b.textColor = C.dim;
            b.drawText(emptyText(this._stypeId), 0, Math.floor(this.contentsHeight() / 2) - 30, this.contentsWidth(), 30, 'center');
        }
    };
    SkillList.prototype.drawItem = function(index) {
        var s = this._data[index]; if (!s) return;
        var r = this.itemRect(index), b = this.contents, a = this._actor, use = usageOf(s), costs = costsOf(a, s);
        // Battle-only entries are a consultation here: not dimmed, tagged instead.
        var dim = (s.occasion === 0 || s.occasion === 2) && !this.isEnabled(s);
        if (index % 2 === 0) b.fillRect(r.x, r.y, r.width, r.height, C.row);
        b.paintOpacity = dim ? 150 : 255;
        drawIcon(this, s, r.x + 8, r.y + 9, 34);
        var costW = 116, tagW = 150, nameW = r.width - 56 - costW - tagW - 16;
        b.textColor = C.text; fit(b, s.name, r.x + 52, r.y + 2, nameW, 28, 21, 15);
        b.textColor = C.dim; var sub = kindOf(s) + (weaponOf(s) ? ' · ' + weaponOf(s) : ''); fit(b, sub, r.x + 52, r.y + 27, nameW, 22, 15, 12);
        var tx = r.x + r.width - costW - tagW - 4; frame(b, tx, r.y + 12, tagW - 8, 28, C.chip, C.line);
        b.textColor = use[1]; fit(b, use[0], tx + 6, r.y + 12, tagW - 20, 28, 15, 12, 'center');
        if (costs.length) { var cx = r.x + r.width - 8, parts = costs.slice().reverse();
            parts.forEach(function(c) { b.fontSize = 18; var w = Math.min(b.measureTextWidth(c[0]), costW - 8); b.textColor = c[1]; fit(b, c[0], cx - w, r.y + 11, w, 30, 18, 13, 'right'); cx -= w + 10; }); }
        else { b.fontSize = 17; b.textColor = C.mute; b.drawText('Sem custo', r.x + r.width - costW - 4, r.y + 11, costW - 4, 30, 'right'); }
        b.paintOpacity = 255;
    };
    SkillList.prototype.updateHelp = function() {
        if (this._helpWindow.setCategory && !this.item()) this._helpWindow.setCategory(this._actor, this._stypeId, true);
        else this.setHelpWindowItem(this.item());
    };

    function SkillDetail() { this.initialize.apply(this, arguments); }
    SkillDetail.prototype = Object.create(Window_Help.prototype); SkillDetail.prototype.constructor = SkillDetail;
    SkillDetail.prototype.initialize = function(y, h) { Window_Base.prototype.initialize.call(this, 0, y, Graphics.boxWidth, h); this._text = ''; this._mode = 'text'; theme(this); };
    SkillDetail.prototype.standardPadding = function() { return SK.pad; };
    SkillDetail.prototype.setText = function(text) { this._mode = 'text'; this._text = text; this.refresh(); };
    SkillDetail.prototype.clear = function() { this.setText(''); };
    SkillDetail.prototype.setItem = function(item) { this._mode = item ? 'item' : 'text'; this._item = item; this._text = ''; this.refresh(); };
    SkillDetail.prototype.setCategory = function(a, stypeId, inList) { this._mode = 'category'; this._actor = a; this._stypeId = stypeId; this._inList = !!inList; this.refresh(); };
    SkillDetail.prototype.refresh = function() {
        var b = this.contents, cw = this.contentsWidth(); b.clear();
        if (this._mode === 'item' && this._item) {
            var s = this._item, a = SceneManager._scene && SceneManager._scene.actor && SceneManager._scene.actor(), kind = kindOf(s);
            drawIcon(this, s, 4, 2, 44);
            b.textColor = C.gold; fit(b, s.name, 60, 0, cw - 60 - 152, 34, 24, 16);
            frame(b, cw - 140, 4, 136, 28, C.chip, '#82775c'); b.fontSize = 16; b.textColor = C.gold; b.drawText(kind, cw - 140, 4, 136, 28, 'center');
            var costs = costsOf(a, s), use = usageOf(s), chips = [];
            chips.push(costs.length ? ['Custo: ' + costs.map(function(c) { return c[0]; }).join(' + '), costs[0][1]] : ['Sem custo', C.dim]);
            chips.push(use); if (weaponOf(s)) chips.push(['Arma: ' + weaponOf(s), C.soft]);
            chipRow(b, chips, 60, 40, cw);
            b.fontSize = 18; b.textColor = C.soft;
            wrapText(b, s.description, cw - 64, 3).forEach(function(line, i) { b.drawText(line, 60, 76 + i * 24, cw - 64, 24); });
        } else if (this._mode === 'category' && this._actor) {
            var list = skillsOf(this._actor, this._stypeId), name = $dataSystem.skillTypes[this._stypeId] || 'Habilidades';
            b.fontSize = 24; b.textColor = C.gold; b.drawText(name, 4, 0, cw - 8, 34);
            b.fontSize = 18; b.textColor = C.soft;
            b.drawText(list.length ? list.length + (list.length === 1 ? ' disponível.' : ' disponíveis.') : emptyText(this._stypeId), 4, 40, cw - 8, 28);
            if (this._stypeId === stypeOf($arenaAbilities.techniques)) {
                var weapon = this._actor.weapons()[0];
                b.drawText('Técnicas acompanham a arma equipada: ' + (weapon ? weapon.name : 'desarmado') + '.', 4, 68, cw - 8, 28);
            } else if (this._stypeId === stypeOf($arenaAbilities.spellIds)) b.drawText('Novas magias são aprendidas por livros.', 4, 68, cw - 8, 28);
            b.textColor = C.dim; b.drawText(this._inList ? 'Esc: voltar às categorias.' : 'Enter ou clique: ver a lista desta categoria.', 4, 104, cw - 8, 28);
        } else if (this._text) { b.fontSize = 18; b.textColor = C.soft; wrapText(b, this._text, cw - 8, 5).forEach(function(line, i) { b.drawText(line, 4, i * 26, cw - 8, 26); }); }
    };

    function SkillKeys() { this.initialize.apply(this, arguments); }
    SkillKeys.prototype = Object.create(Window_Base.prototype); SkillKeys.prototype.constructor = SkillKeys;
    SkillKeys.prototype.initialize = function(scene, y, h) { Window_Base.prototype.initialize.call(this, 0, y, Graphics.boxWidth, h); this._scene = scene; this._shown = null; theme(this); };
    SkillKeys.prototype.standardPadding = function() { return 8; };
    SkillKeys.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        var s = this._scene, mode = s._itemWindow && s._itemWindow.active ? 'list' : s._skillTypeWindow && s._skillTypeWindow.active ? 'type' : this._shown;
        if (mode === this._shown) return; this._shown = mode; this.contents.clear(); this.contents.fontSize = 17; this.changeTextColor(C.soft);
        this.drawText(mode === 'list' ? '↑/↓: habilidade · Esc: voltar às categorias' :
            '↑/↓: categoria · Enter/clique: ver habilidades · Esc: fechar', 4, 0, this.contentsWidth() - 8, 'center');
    };

    Scene_Skill.prototype.createBackground = function() {
        this._backgroundSprite = new Sprite(new Bitmap(Graphics.width, Graphics.height));
        this._backgroundSprite.bitmap.gradientFillRect(0, 0, Graphics.width, Graphics.height, '#142027', '#080f13', true);
        this.addChild(this._backgroundSprite);
    };
    Scene_Skill.prototype.createHelpWindow = function() {
        var y = SK.header + SK.listH;
        this._helpWindow = new SkillDetail(y, SK.detailH); this.addWindow(this._helpWindow);
        this._keysWindow = new SkillKeys(this, y + SK.detailH, Graphics.boxHeight - y - SK.detailH); this.addWindow(this._keysWindow);
    };
    Scene_Skill.prototype.createSkillTypeWindow = function() {
        this._skillTypeWindow = new SkillTypes(0, SK.header);
        this._skillTypeWindow.setHelpWindow(this._helpWindow);
        this._skillTypeWindow.setHandler('skill', this.commandSkill.bind(this));
        this._skillTypeWindow.setHandler('cancel', this.popScene.bind(this));
        this._skillTypeWindow.setHandler('pagedown', this.nextActor.bind(this));
        this._skillTypeWindow.setHandler('pageup', this.previousActor.bind(this));
        this.addWindow(this._skillTypeWindow);
    };
    Scene_Skill.prototype.createStatusWindow = function() {
        this._statusWindow = new SkillHeader(0, 0, Graphics.boxWidth, SK.header);
        this._statusWindow.reserveFaceImages(); this.addWindow(this._statusWindow);
    };
    Scene_Skill.prototype.createItemWindow = function() {
        this._itemWindow = new SkillList(SK.typeW, SK.header, Graphics.boxWidth - SK.typeW, SK.listH);
        this._itemWindow.setHelpWindow(this._helpWindow);
        this._itemWindow.setHandler('ok', this.onItemOk.bind(this));
        this._itemWindow.setHandler('cancel', this.onItemCancel.bind(this));
        this._skillTypeWindow.setSkillWindow(this._itemWindow);
        this.addWindow(this._itemWindow);
    };
})();
