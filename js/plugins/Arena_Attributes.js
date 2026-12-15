/*:
 * @plugindesc v0.2.0 Pontos persistentes, acesso pelo inventário e laboratório isolado.
 * @author Codex
 * @help Após MV_AttributePoints, MV_StateStore, Arena_Resources, Arena_Inventory e Arena_BalanceLab.
 * Configuração: data/ArenaAttributes.json. Namespace interno arenaAttributes v1.
 * API ArenaAttributes: snapshot(), preview(allocation), apply(preview), canOpen(), open().
 * IDs: ATQ2 DEF3 MAT4 MDF5 AGI6 SOR7. Sem distribuição em batalha ou E05.
 * Título > Laboratório de atributos (sem saves). Guardar/carregar somente em memória.
 * Sem arquivos do motor alterados. doc/plugins/Arena_Attributes.md.
 */
var ArenaAttributes;
(function() {
    'use strict';
    DataManager._databaseFiles.push({name:'$arenaAttributes',src:'ArenaAttributes.json'});
    var loaded=DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded=function() {
        if(!loaded.apply(this,arguments))return false;
        var c=$arenaAttributes;
        if(!c || c.schemaVersion!==1 || !$dataActors[c.actorId] || !Number.isInteger(c.firstLevel) || c.firstLevel<2 ||
            !Number.isSafeInteger(c.pointsPerLevel) || c.pointsPerLevel<1 || !Number.isSafeInteger(c.valuePerPoint) || c.valuePerPoint<1 ||
            JSON.stringify(c.attributes)!=='[2,3,4,5,6,7]')throw Error('Arena: configuração de atributos inválida.');
        return true;
    };
    MVStateStore.register('arenaAttributes',1,MVAttributePoints.defaults());
    function actor(){return $gameActors.actor($arenaAttributes.actorId);}
    function e05(){return typeof ArenaBalanceLab!=='undefined'&&ArenaBalanceLab&&ArenaBalanceLab.active();}
    function owned(a){return $gameSystem&&typeof $arenaAttributes!=='undefined'&&$arenaAttributes&&a.actorId()===$arenaAttributes.actorId;}
    function read(){var s=MVStateStore.read('arenaAttributes');MVAttributePoints.validate(s);return s;}
    function ensure(){
        var s=read();if(e05())return s;
        var next=MVAttributePoints.grant(s,actor().level,$arenaAttributes);
        if(next.revision!==s.revision)MVStateStore.replace('arenaAttributes',next);
        return next;
    }
    var plus=Game_Actor.prototype.paramPlus;
    Game_Actor.prototype.paramPlus=function(id){
        return plus.apply(this,arguments)+(owned(this)&&id>=2&&id<=7&&!e05()?(read().increases[String(id)]||0):0);
    };
    var up=Game_Actor.prototype.levelUp;
    Game_Actor.prototype.levelUp=function(){if(owned(this))ensure();up.apply(this,arguments);if(owned(this))ensure();};
    var extract=DataManager.extractSaveContents;
    DataManager.extractSaveContents=function(contents){extract.apply(this,arguments);if($gameActors._data[$arenaAttributes.actorId])ensure();};
    var names=['ATQ','DEF','MAT','MDF','AGI','SOR'];
    function rows(s,a){return $arenaAttributes.attributes.map(function(id,i){
        var equipment=a.equips().reduce(function(n,e){return n+(e?e.params[id]:0);},0);
        return {id:id,name:names[i],base:a.paramBase(id),spent:s.spent[id]||0,increase:s.increases[id]||0,equipment:equipment,
            otherAdditive:a.paramPlus(id)-equipment-(s.increases[id]||0),rate:a.paramRate(id)*a.paramBuffRate(id),total:a.param(id)};
    });}
    ArenaAttributes={
        snapshot:function(){var s=ensure();return {level:actor().level,highestLevel:s.highestLevel,granted:Object.keys(s.grants).reduce(function(n,k){return n+s.grants[k];},0),
            available:MVAttributePoints.balance(s),revision:s.revision,rows:rows(s,actor()),excluded:e05()};},
        preview:function(allocation){
            if($gameParty.inBattle()||e05())return {ok:false,reason:'Indisponível em batalha ou no E05.'};
            var s=ensure(),next=MVAttributePoints.allocate(s,allocation,$arenaAttributes);
            if(!next)return {ok:false,reason:'Distribuição inválida ou saldo insuficiente.'};
            var a=actor(),clone=JsonEx.makeDeepCopy(a),original=clone.paramPlus;
            clone.paramPlus=function(id){return original.call(this,id)+(next.increases[id]||0)-(s.increases[id]||0);};
            return {ok:true,revision:s.revision,config:JSON.stringify($arenaAttributes),allocation:JSON.parse(JSON.stringify(allocation)),
                rows:rows(s,a).map(function(r){r.after=clone.param(r.id);return r;}),available:MVAttributePoints.balance(next)};
        },
        apply:function(plan){
            if(!plan||!plan.ok||$gameParty.inBattle()||e05())return false;
            var s=ensure();if(plan.revision!==s.revision||plan.config!==JSON.stringify($arenaAttributes))return false;
            var next=MVAttributePoints.allocate(s,plan.allocation,$arenaAttributes);if(!next)return false;
            MVStateStore.replace('arenaAttributes',next);return true;
        }
    };
    // Disposable laboratory. No normal slot, index, backup or serialization path allowed.
    var session=null;
    function active(){return !!(session&&session.system===$gameSystem);}
    function clear(){if(session)DataManager._lastAccessedId=session.previousSlot;session=null;}
    ['setupNewGame','extractSaveContents'].forEach(function(key){var f=DataManager[key];DataManager[key]=function(){clear();return f.apply(this,arguments);};});
    ['saveGame','saveGameWithoutRescue','saveGlobalInfo'].forEach(function(key){var f=DataManager[key];DataManager[key]=function(){if(active())return false;return f.apply(this,arguments);};});
    var contents=DataManager.makeSaveContents;
    DataManager.makeSaveContents=function(){if(active())throw Error('Atributos: laboratório sem saves normais.');return contents.apply(this,arguments);};
    var saveEnabled=Game_System.prototype.isSaveEnabled;
    Game_System.prototype.isSaveEnabled=function(){return !active()&&saveEnabled.apply(this,arguments);};
    ArenaAttributes.labActive=active;
    ArenaAttributes.startLab=function(){
        if($gameParty&&$gameParty.inBattle())return false;
        var previous=active()?session.previousSlot:DataManager._lastAccessedId;
        DataManager.setupNewGame();ArenaCharacterCreation.confirmCurrent({name:'Atributos · piloto',raceId:'breton',genderId:'female'});
        $gamePlayer.clearTransferInfo();session={system:$gameSystem,previousSlot:previous,memory:null};
        actor().setHp(35);actor().setMp(10);ArenaPersistence.setResource('vigor',20,ArenaResources.snapshot().vigor.maximum);
        SceneManager.clearStack();SceneManager.goto(Laboratory);return true;
    };
    ArenaAttributes.memorySave=function(){if(!active()||$gameParty.inBattle())return false;session.memory=JsonEx.stringify(contents.call(DataManager));return true;};
    ArenaAttributes.memoryLoad=function(){
        if(!active()||!session.memory||$gameParty.inBattle())return false;
        var saved=session;DataManager.createGameObjects();DataManager.extractSaveContents(JsonEx.parse(saved.memory));
        session={system:$gameSystem,previousSlot:saved.previousSlot,memory:saved.memory};return true;
    };
    ArenaAttributes.leaveLab=function(){clear();DataManager.createGameObjects();SceneManager.goto(Scene_Title);};
    var titleStart=Scene_Title.prototype.start;Scene_Title.prototype.start=function(){clear();return titleStart.apply(this,arguments);};
    function Commands(){this.initialize.apply(this,arguments);}
    Commands.prototype=Object.create(Window_Command.prototype);Commands.prototype.constructor=Commands;
    Commands.prototype.windowWidth=function(){return Graphics.boxWidth-32;};
    Commands.prototype.standardFontSize=function(){return 20;};
    Commands.prototype.maxCols=function(){return 2;};
    Commands.prototype.makeCommandList=function(){
        var s=ArenaAttributes.snapshot();names.forEach(function(name,i){this.addCommand(name+' +'+$arenaAttributes.valuePerPoint,'point',s.available>0,i+2);},this);
        this.addCommand('Ganhar 1 nível','level1');this.addCommand('Ganhar 3 níveis','level3');
        this.addCommand('Escolha Vida/Mana/Vigor','resources');this.addCommand('Reiniciar sessão técnica','reset');
        this.addCommand('Guardar em memória','store');this.addCommand('Carregar da memória','load',!!session.memory);
        this.addCommand('Inventário / acesso normal','inventory');
        this.addCommand('Voltar ao título','exit');
    };
    Commands.prototype.numVisibleRows=function(){return 7;};
    function Confirm(){this.initialize.apply(this,arguments);}
    Confirm.prototype=Object.create(Window_Command.prototype);Confirm.prototype.constructor=Confirm;
    Confirm.prototype.windowWidth=function(){return 320;};
    Confirm.prototype.standardFontSize=function(){return 22;};
    Confirm.prototype.makeCommandList=function(){this.addCommand('Confirmar distribuição','yes');this.addCommand('Cancelar prévia','cancel');};
    function Laboratory(){this.initialize.apply(this,arguments);}
    Laboratory.prototype=Object.create(Scene_MenuBase.prototype);Laboratory.prototype.constructor=Laboratory;
    Laboratory.prototype.createBackground=function(){
        this._backgroundSprite=new Sprite(new Bitmap(Graphics.boxWidth,Graphics.boxHeight));
        this._backgroundSprite.bitmap.fillAll('#101216');this.addChild(this._backgroundSprite);
    };
    Laboratory.prototype.create=function(){
        Scene_MenuBase.prototype.create.call(this);
        this._info=new Window_Base(16,8,Graphics.boxWidth-32,300);this.addWindow(this._info);
        this._choices=new Commands(16,312);this._choices.contents.fontSize=20;this.addWindow(this._choices);
        var w=this._choices,self=this;
        w.setHandler('point',function(){var a={};a[w.currentExt()]=1;self._plan=ArenaAttributes.preview(a);w.deactivate();self._confirm.show();self._confirm.select(0);self._confirm.deactivate();self._armed=false;self.draw();});
        [1,3].forEach(function(n){w.setHandler('level'+n,function(){actor().changeLevel(actor().level+n,false);self.refresh();});});
        w.setHandler('resources',function(){ArenaResources.open();});w.setHandler('reset',ArenaAttributes.startLab);
        w.setHandler('store',function(){ArenaAttributes.memorySave();self.refresh();});w.setHandler('load',function(){ArenaAttributes.memoryLoad();self.refresh();});
        w.setHandler('inventory',function(){ArenaInventory.open('inventory');});
        w.setHandler('exit',ArenaAttributes.leaveLab);w.setHandler('cancel',ArenaAttributes.leaveLab);
        this._confirm=new Confirm((Graphics.boxWidth-320)/2,340);this._confirm.hide();this._confirm.deactivate();this.addWindow(this._confirm);
        this._confirm.setHandler('yes',function(){ArenaAttributes.apply(self._plan);self.review();});this._confirm.setHandler('cancel',this.review.bind(this));this.draw();
        this._choices.deactivate();this._armed=false;
    };
    Laboratory.prototype.start=function(){Scene_MenuBase.prototype.start.call(this);this.refresh();};
    Laboratory.prototype.draw=function(){
        var s=ArenaAttributes.snapshot(),w=this._info,b=w.contents;b.clear();b.fontSize=20;
        var r=ArenaResources.snapshot();w.drawText('Atributos — laboratório sem saves · nível '+s.level+' · saldo '+s.available,0,0,w.contentsWidth());
        w.drawText('Vida '+r.hp.current+'/'+r.hp.maximum+' · Mana '+r.mp.current+'/'+r.mp.maximum+' · Vigor '+r.vigor.current+'/'+r.vigor.maximum,0,28,w.contentsWidth());
        drawTable(w,this._plan&&this._plan.ok?this._plan.rows:s.rows);
    };
    function drawTable(w,items){
        w.drawText('Atributo     Base     Pontos     Equip.     Outros     Total / prévia',0,58,w.contentsWidth());
        items.forEach(function(row,i){
            [row.name,row.base,'+'+row.increase,'+'+row.equipment,row.otherAdditive,row.total+(row.after===undefined?'':' → '+row.after)].forEach(function(v,j){w.drawText(String(v),[0,118,230,342,454,566][j],90+i*26,j===5?180:108);});
        });
    }
    Laboratory.prototype.refresh=function(armed){
        this._choices.refresh();this._choices.contents.fontSize=20;
        if(armed)this._choices.activate();else{this._choices.deactivate();this._armed=false;}
        this.draw();
    };
    Laboratory.prototype.review=function(){this._plan=null;this._confirm.hide();this._confirm.deactivate();this._choices.deactivate();this._armed=false;this.draw();};
    Laboratory.prototype.update=function(){
        Scene_MenuBase.prototype.update.call(this);
        if(!this._armed&&!Input.isPressed('ok')&&!Input.isPressed('cancel')&&!TouchInput.isPressed()){
            this._armed=true;if(this._confirm.visible)this._confirm.activate();else this.refresh(true);
        }
    };
    // Same primitives/table as the pilot, but only a local draft and normal campaign actions.
    ArenaAttributes.canOpen=function(){return !$gameParty.inBattle()&&!e05()&&ArenaCharacterCreation.isCreated();};
    ArenaAttributes.open=function(){if(!this.canOpen())return false;SceneManager.push(Distribution);return true;};
    // Presentation only (REF15 visual). Same 15 commands/order/handlers as before:
    // per attribute "+" (even index) then "−"; then confirm, clear, back.
    // Each attribute is one table row with [−] draft [+] at the right.
    var layout={headerH:104,tableH:460,pad:12,head:34,rowH:56,gap:14,buttonsH:52,
        cols:{name:12,base:170,points:232,equip:300,other:368,total:440,after:506,minus:626,draft:676,plus:730},btnW:46,btnH:40};
    function fullName(id,i){var t=TextManager.param(id);return t&&t!==names[i]?t:names[i];}
    function frame(b,x,y,w,h,fill,stroke,width){var c=b._context;c.save();c.beginPath();c.moveTo(x+5,y);c.lineTo(x+w-5,y);c.quadraticCurveTo(x+w,y,x+w,y+5);c.lineTo(x+w,y+h-5);c.quadraticCurveTo(x+w,y+h,x+w-5,y+h);c.lineTo(x+5,y+h);c.quadraticCurveTo(x,y+h,x,y+h-5);c.lineTo(x,y+5);c.quadraticCurveTo(x,y,x+5,y);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width||1;c.stroke();}c.restore();b._setDirty();}
    function DraftCommands(scene){this._distribution=scene;this.initialize(0,layout.headerH);ArenaBattleUI.theme(this);}
    DraftCommands.prototype=Object.create(Window_Command.prototype);DraftCommands.prototype.constructor=DraftCommands;
    DraftCommands.prototype.windowWidth=function(){return Graphics.boxWidth;};
    DraftCommands.prototype.windowHeight=function(){return layout.tableH;};
    DraftCommands.prototype.standardFontSize=Commands.prototype.standardFontSize;
    DraftCommands.prototype.standardPadding=function(){return layout.pad;};
    DraftCommands.prototype.itemHeight=function(){return layout.btnH;};
    DraftCommands.prototype.maxCols=function(){return 2;};DraftCommands.prototype.numVisibleRows=function(){return 8;};
    DraftCommands.prototype.maxPageRows=function(){return 8;};DraftCommands.prototype.topRow=function(){return 0;};
    DraftCommands.prototype.ensureCursorVisible=function(){};
    DraftCommands.prototype.makeCommandList=function(){
        var scene=this._distribution,left=scene.remaining(),has=scene.count()>0;
        names.forEach(function(name,i){var id=i+2,n=scene._draft[id]||0;
            this.addCommand('+ '+name+' ('+n+')','add',left>0,id);this.addCommand('− '+name,'remove',n>0,id);
        },this);
        this.addCommand('Confirmar conjunto','confirm',has);this.addCommand('Limpar prévia','clear',has);this.addCommand('Voltar sem aplicar','back');
    };
    DraftCommands.prototype.itemRect=function(index){
        var c=layout.cols,w=this.contentsWidth();
        if(index<12){var row=Math.floor(index/2),y=layout.head+row*layout.rowH+(layout.rowH-layout.btnH)/2;return new Rectangle(index%2?c.minus:c.plus,y,layout.btnW,layout.btnH);}
        var bw=Math.floor((w-16)/3);return new Rectangle((index-12)*(bw+8),layout.head+6*layout.rowH+layout.gap,bw,layout.buttonsH-4);
    };
    // Visual navigation: ←/→ choose −/+ inside a row (and between bottom buttons), ↑/↓ change row.
    DraftCommands.prototype.cursorRight=function(){var i=this.index();if(i<12){if(i%2)this.select(i-1);}else if(i<14)this.select(i+1);};
    DraftCommands.prototype.cursorLeft=function(){var i=this.index();if(i<12){if(!(i%2))this.select(i+1);}else if(i>12)this.select(i-1);};
    DraftCommands.prototype.cursorDown=function(){var i=this.index();if(i<10)this.select(i+2);else if(i<12)this.select(12);};
    DraftCommands.prototype.cursorUp=function(){var i=this.index();if(i>=12)this.select(10);else if(i>=2)this.select(i-2);};
    DraftCommands.prototype.cursorPagedown=function(){};DraftCommands.prototype.cursorPageup=function(){};
    DraftCommands.prototype.select=function(index){var old=this._index;Window_Command.prototype.select.call(this,index);if(old!==index&&this.contents&&this._list)this.refresh();};
    DraftCommands.prototype.activate=function(){Window_Command.prototype.activate.call(this);if(this._list)this.refresh();};
    DraftCommands.prototype.deactivate=function(){Window_Command.prototype.deactivate.call(this);if(this._list&&this.contents)this.refresh();};
    DraftCommands.prototype.drawAllItems=function(){
        var b=this.contents,c=layout.cols,w=this.contentsWidth(),scene=this._distribution,s=ArenaAttributes.snapshot(),plan=scene.count()?ArenaAttributes.preview(scene._draft):null,rows=plan&&plan.ok?plan.rows:s.rows,sel=this.index();
        b.fontSize=16;b.textColor='#b7c1bc';
        [['Atributo',c.name,150,'left'],['Base',c.base,56,'center'],['Pontos',c.points,64,'center'],['Equip.',c.equip,64,'center'],['Outros',c.other,64,'center'],['Atual',c.total,60,'center'],['Prévia',c.after,104,'center'],['Ajuste',c.minus,c.plus+layout.btnW-c.minus,'center']].forEach(function(h){b.drawText(h[0],h[1],2,h[2],26,h[3]);});
        b.fillRect(0,layout.head-4,w,1,'#4a5b58');
        rows.forEach(function(r,i){
            var y=layout.head+i*layout.rowH,current=sel<12&&Math.floor(sel/2)===i,draft=scene._draft[r.id]||0,changed=r.after!==undefined&&r.after!==r.total;
            if(i%2===0)b.fillRect(0,y,w,layout.rowH,'rgba(25,44,47,.45)');
            if(current){b.fillRect(0,y,w,layout.rowH,'rgba(55,102,105,.22)');b.fillRect(0,y+4,3,layout.rowH-8,'#cbb785');}
            b.fontSize=21;b.textColor='#e0dfd4';b.drawText(fullName(r.id,i),c.name,y+2,150,30);
            b.fontSize=15;b.textColor='#8e9b98';b.drawText(names[i],c.name,y+27,150,22);
            b.fontSize=20;b.textColor='#c6ccc4';
            b.drawText(String(r.base),c.base,y+12,56,30,'center');b.drawText('+'+r.increase,c.points,y+12,64,30,'center');
            b.drawText('+'+r.equipment,c.equip,y+12,64,30,'center');b.drawText(String(r.otherAdditive),c.other,y+12,64,30,'center');
            b.fontSize=22;b.textColor='#e8dfc6';b.drawText(String(r.total),c.total,y+11,60,30,'center');
            if(changed){b.textColor='#9cda9b';b.drawText('→ '+r.after,c.after,y+11,70,30,'right');b.fontSize=16;b.drawText('(+'+(r.after-r.total)+')',c.after+72,y+14,36,26,'left');}
            else{b.fontSize=20;b.textColor='#65716a';b.drawText('—',c.after,y+11,104,30,'center');}
            b.fontSize=20;b.textColor=draft?'#cbb785':'#71807c';b.drawText(draft?'+'+draft:'0',c.draft,y+12,c.plus-c.draft-4,30,'center');
        });
        b.fillRect(0,layout.head+6*layout.rowH+layout.gap/2,w,1,'#4a5b58');
        for(var i=0;i<this.maxItems();i++)this.drawItem(i);
    };
    DraftCommands.prototype.drawItem=function(index){
        var r=this.itemRect(index),b=this.contents,on=this.isCommandEnabled(index),focus=index===this.index()&&this.active,sym=this.commandSymbol(index);
        var primary=sym==='confirm'&&on,stroke=focus?'#d8c18a':primary?'#82775c':on?'#596760':'#34494b';
        b.paintOpacity=on?255:140;frame(b,r.x+1,r.y+1,r.width-2,r.height-2,focus?null:'rgba(20,33,38,.55)',stroke,focus?2:1);
        if(index<12){b.fontSize=28;b.textColor=on?(sym==='add'?'#9cda9b':'#f09c91'):'#71807c';b.drawText(sym==='add'?'+':'−',r.x,r.y+(r.height-36)/2,r.width,36,'center');}
        else{b.fontSize=20;b.textColor=primary?'#e7d39a':on?'#e0dfd4':'#71807c';b.drawText(this.commandName(index),r.x+8,r.y+(r.height-30)/2,r.width-16,30,'center');}
        b.paintOpacity=255;
    };
    DraftCommands.prototype.redrawItem=function(){this.refresh();};
    function Header(){this.initialize.apply(this,arguments);}
    Header.prototype=Object.create(Window_Base.prototype);Header.prototype.constructor=Header;
    Header.prototype.standardPadding=function(){return layout.pad;};
    function HelpBar(){this.initialize.apply(this,arguments);}
    HelpBar.prototype=Object.create(Window_Base.prototype);HelpBar.prototype.constructor=HelpBar;
    HelpBar.prototype.standardPadding=function(){return 8;};
    HelpBar.prototype.initialize=function(y,h){Window_Base.prototype.initialize.call(this,0,y,Graphics.boxWidth,h);ArenaBattleUI.theme(this);this.contents.fontSize=17;this.changeTextColor('#bfc7bd');this.drawText('←/→: reduzir/aumentar · ↑/↓: atributo · Enter/clique: usar · Esc: voltar sem aplicar',4,0,this.contentsWidth()-8,'center');};
    function Distribution(){this.initialize.apply(this,arguments);}
    Distribution.prototype=Object.create(Scene_MenuBase.prototype);Distribution.prototype.constructor=Distribution;
    Distribution.prototype.createBackground=function(){this._backgroundSprite=new Sprite(new Bitmap(Graphics.width,Graphics.height));this._backgroundSprite.bitmap.gradientFillRect(0,0,Graphics.width,Graphics.height,'#142027','#080f13',true);this.addChild(this._backgroundSprite);};
    Distribution.prototype.count=function(){return Object.keys(this._draft).reduce(function(n,k){return n+this._draft[k];}.bind(this),0);};
    Distribution.prototype.remaining=function(){return ArenaAttributes.snapshot().available-this.count();};
    Distribution.prototype.create=function(){
        Scene_MenuBase.prototype.create.call(this);this._draft={};this._message='';this._armed=false;this._modal=false;
        this._info=new Header(0,0,Graphics.boxWidth,layout.headerH);ArenaBattleUI.theme(this._info);this.addWindow(this._info);
        this._choices=new DraftCommands(this);this.addWindow(this._choices);
        var helpY=layout.headerH+layout.tableH;this._help=new HelpBar(helpY,Graphics.boxHeight-helpY);this.addWindow(this._help);
        this._prompt=new Window_Base((Graphics.boxWidth-380)/2,196,380,112);ArenaBattleUI.theme(this._prompt);this._prompt.hide();this.addWindow(this._prompt);
        this._choices.setHandler('add',this.adjust.bind(this,1));this._choices.setHandler('remove',this.adjust.bind(this,-1));
        this._choices.setHandler('confirm',this.ask.bind(this));this._choices.setHandler('clear',this.clearDraft.bind(this));
        this._choices.setHandler('back',this.leave.bind(this));this._choices.setHandler('cancel',this.leave.bind(this));
        this._confirm=new Confirm((Graphics.boxWidth-380)/2,308);ArenaBattleUI.theme(this._confirm);this._confirm.width=380;this._confirm.refresh();this._confirm.hide();this._confirm.deactivate();this.addWindow(this._confirm);
        this._confirm.setHandler('yes',this.commit.bind(this));this._confirm.setHandler('cancel',this.clearDraft.bind(this));this.refresh();
    };
    Distribution.prototype.drawHeader=function(s){
        var w=this._info,b=w.contents,cw=w.contentsWidth(),draft=this.count(),left=this.remaining();b.clear();
        b.fontSize=26;b.textColor='#dcc892';b.drawText('Atributos',4,0,300,34);
        b.fontSize=19;b.textColor='#bfc7bd';b.drawText(actor().name()+' · nível '+s.level,300,2,cw-304,30,'right');
        if(this._message){b.fontSize=19;b.textColor='#e0c68b';b.drawText(this._message,4,44,cw-8,30);return;}
        var chips=[['Disponíveis',s.available,'#e8dfc6'],['Na prévia',draft,draft?'#cbb785':'#8e9b98'],['Restantes',left,left?'#9cda9b':'#8e9b98']],cwid=Math.floor((cw-16)/3);
        chips.forEach(function(c,i){var x=i*(cwid+8);frame(b,x,40,cwid,38,'rgba(20,33,38,.6)','#4a5b58',1);b.fontSize=17;b.textColor='#b7c1bc';b.drawText(c[0],x+12,44,cwid-80,30);b.fontSize=24;b.textColor=c[2];b.drawText(String(c[1]),x+cwid-72,43,60,30,'right');});
    };
    Distribution.prototype.drawPrompt=function(){
        var w=this._prompt,b=w.contents,cw=w.contentsWidth(),parts=[];b.clear();
        $arenaAttributes.attributes.forEach(function(id,i){var n=this._draft[id];if(n)parts.push(fullName(id,i)+' +'+n*$arenaAttributes.valuePerPoint);},this);
        b.fontSize=21;b.textColor='#dcc892';b.drawText('Aplicar '+this.count()+(this.count()===1?' ponto?':' pontos?'),0,0,cw,30,'center');
        b.fontSize=18;b.textColor='#e0dfd4';var lines=[],line='';parts.forEach(function(p){var next=line?line+' · '+p:p;if(b.measureTextWidth(next)>cw&&line){lines.push(line);line=p;}else line=next;});if(line)lines.push(line);
        lines.slice(0,2).forEach(function(t,i){b.drawText(t,0,34+i*26,cw,26,'center');});
    };
    Distribution.prototype.start=function(){Scene_MenuBase.prototype.start.call(this);this.refresh();};
    Distribution.prototype.adjust=function(delta){
        var id=this._choices.currentExt(),n=this._draft[id]||0;
        if(delta>0&&this.remaining()>0||delta<0&&n>0){this._draft[id]=n+delta;if(!this._draft[id])delete this._draft[id];}
        this._message='';this.refresh();
    };
    Distribution.prototype.refresh=function(){
        this._choices.refresh();this._choices.deactivate();this._armed=false;
        this.drawHeader(ArenaAttributes.snapshot());
    };
    Distribution.prototype.ask=function(){
        this._plan=ArenaAttributes.preview(this._draft);
        if(!this._plan.ok){this._message=this._plan.reason;this.refresh();return;}
        this._modal=true;this._choices.deactivate();this._choices.contentsOpacity=120;this.drawPrompt();this._prompt.show();this._confirm.show();this._confirm.select(0);this._confirm.deactivate();this._armed=false;
    };
    Distribution.prototype.clearDraft=function(){
        this._draft={};this._plan=null;this._message='';this._modal=false;this._choices.contentsOpacity=255;this._prompt.hide();this._confirm.hide();this._confirm.deactivate();this.refresh();
    };
    Distribution.prototype.commit=function(){
        var ok=ArenaAttributes.apply(this._plan);this.clearDraft();
        if(!ok){this._message='A prévia mudou; revise a distribuição.';this.refresh();}
    };
    var returnToInventory=false;
    Distribution.prototype.leave=function(){this._draft={};returnToInventory=SceneManager._stack[SceneManager._stack.length-1]===Scene_ArenaInventory;this.popScene();};
    Distribution.prototype.update=function(){
        Scene_MenuBase.prototype.update.call(this);
        if(!this._armed&&!Input.isPressed('ok')&&!Input.isPressed('cancel')&&!TouchInput.isPressed()){
            this._armed=true;if(this._modal)this._confirm.activate();else this._choices.activate();
        }
    };
    var inventoryStart=Scene_ArenaInventory.prototype.start;
    Scene_ArenaInventory.prototype.start=function(){
        inventoryStart.apply(this,arguments);if(!returnToInventory)return;returnToInventory=false;this._attributeReturn=true;
        [this._nav,this._itemWindow,this._slots,this._pager].forEach(function(w){w.deactivate();});
    };
    var inventoryUpdate=Scene_ArenaInventory.prototype.update;
    Scene_ArenaInventory.prototype.update=function(){
        if(this._attributeReturn){
            Scene_ItemBase.prototype.update.call(this);
            if(!Input.isPressed('ok')&&!Input.isPressed('cancel')&&!TouchInput.isPressed()){
                this._attributeReturn=false;this._nav.selectSymbol('attributes');this.focus(this._nav);
            }
            return;
        }
        inventoryUpdate.apply(this,arguments);
    };
    var title=Window_TitleCommand.prototype.makeCommandList;
    Window_TitleCommand.prototype.makeCommandList=function(){title.apply(this,arguments);this.addCommand('Laboratório de atributos (sem saves)','arenaAttributeLab');};
    var createTitle=Scene_Title.prototype.createCommandWindow;
    Scene_Title.prototype.createCommandWindow=function(){createTitle.apply(this,arguments);this._commandWindow.setHandler('arenaAttributeLab',ArenaAttributes.startLab);};
})();
