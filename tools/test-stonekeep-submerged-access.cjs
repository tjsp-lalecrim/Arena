// Delta audit, native movement/roof/contact and RAM persistence; no personal slots.
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const assert = require('node:assert/strict'), { chromium } = require('playwright');
const { coverage, url } = require('./test-stonekeep-coverage.cjs');
const { spec, world } = require('./stonekeep-submerged-access.cjs');
const root = path.resolve(__dirname, '..'), source = spec();
const read = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const base = 'df336aef188e35dae496f72484227a852eb955dc';
const before = f => JSON.parse(cp.execFileSync('git', ['show', base + ':' + f], { cwd: root, encoding: 'utf8', maxBuffer: 20e6 }));
const map = read('data/Map015.json'), config = read('data/ArenaStonekeepWhole.json');
const oldMap = before('data/Map015.json'), oldConfig = before('data/ArenaStonekeepWhole.json');
const out = path.join(root, 'doc/evidencias/stonekeep-acessos-finais-v01');
fs.mkdirSync(out, { recursive: true });
assert.deepEqual(map.events, oldMap.events);
for (const field of ['encounters', 'doors', 'treasures', 'mapping', 'context']) assert.deepEqual(config[field], oldConfig[field]);
assert.deepEqual(config.access.dryPassage, oldConfig.access.dryPassage);
assert.deepEqual(config.easternWings.uncertainWater, oldConfig.easternWings.uncertainWater);
assert.equal(config.encounters.entries.length, 180);
assert.equal(config.doors.length, 70);
assert.equal(config.treasures.length, 18);
const n = map.width * map.height, changedTiles = new Set(config.access.submergedPassages.flatMap(p => p.pathTiles.map(([x,y]) => y * map.width + x)));
assert.equal(changedTiles.size, 39);
for (let at = 0; at < n; at++) for (let z = 0; z < 6; z++) {
    const index = z * n + at;
    if (!changedTiles.has(at)) assert.equal(map.data[index], oldMap.data[index]);
    else assert.equal(map.data[index], z === 0 ? 2048 : z === 5 ? 5 : oldMap.data[index]);
}
for (const route of source.routes) for (const e of route.encounters) {
    const current = config.encounters.entries.find(v => v.id === e.id);
    assert.equal(current.eventId, e.eventId);
    assert.deepEqual(current.origin, world(e.original));
}
assert.deepEqual(read('data/ArenaPursuit.json'), before('data/ArenaPursuit.json'));

(async () => {
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    try {
        const page = await browser.newPage({ viewport: { width: 1080, height: 850 } });
        const errors = [], missing = [], checks = [], walks = [], battles = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('response', response => { if (response.status() >= 400) missing.push(response.url()); });
        const ready = () => page.waitForFunction(() => SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted() && !SceneManager.isSceneChanging() && !$gamePlayer.isTransferring() && $gamePlayer.canMove());
        const hold = () => page.evaluate(() => ArenaEncounters.currentConfiguration().config.entries.forEach(e => { $gameMap.event(e.eventId)._locked = true; }));
        const core = () => page.evaluate(() => ({ mq1: ArenaQuests.snapshot('MQ01'), mq2: ArenaQuests.snapshot('MQ02'), items: $gameParty._items, gold: $gameParty.gold(), exp: $gameActors.actor(1).currentExp(), resources: ArenaResources.snapshot(), loot: ArenaLoot.snapshot(), enemies: ArenaPersistence.snapshot().enemies, doors: $gameSelfSwitches._data }));
        await page.goto(url);
        await page.waitForFunction(() => SceneManager._scene instanceof Scene_Title && SceneManager._scene._commandWindow.isOpenAndActive());
        await page.evaluate(() => ArenaStonekeepWhole.preview());
        await page.waitForFunction(() => $gameMap.mapId() === 15 && !$gamePlayer.isTransferring());
        await ready();
        assert.equal(await page.evaluate(() => $gameMap.mapId()), 15);
        await hold();
        assert.equal(await page.evaluate(() => DataManager.saveGame(16)), false);
        const initial = await core();
        const audit = await coverage(page, [...source.reachableTreasuresNotInstantiated, [50,60]].map(world));
        assert.deepEqual(audit.unreachable, []);
        assert.deepEqual(audit.blockedDoors, []);
        assert.deepEqual(audit.provisions, []);
        assert.equal(audit.opened.length, 70);
        assert(audit.source && audit.exit && audit.dryCrossing);
        assert(audit.positions.slice(0,4).every(p => p.reachable));
        assert.equal(audit.positions[4].reachable, false);
        fs.writeFileSync(path.join(out, 'depois.json'), JSON.stringify(audit, null, 2) + '\n');
        checks.push('Native graph from entry:180/180 contacts,70/70 doors, source/exit,18 treasures/6 refuges;4 A3 treasure positions now reachable without events;50,60 refuge remains unreachable.');

        async function walk(goal, contact = false) {
            const result = await page.evaluate(({goal,contact}) => {
                const start = [$gamePlayer.x,$gamePlayer.y], queue = [start], parents = {}, seen = new Set([start.join()]);
                let end;
                for (let i = 0; i < queue.length; i++) {
                    const [x,y] = queue[i];
                    if (contact ? Math.abs(x-goal[0])+Math.abs(y-goal[1]) === 1 && $gamePlayer.isMapPassable(x,y,x<goal[0]?6:x>goal[0]?4:y<goal[1]?2:8) : x===goal[0]&&y===goal[1]) { end=[x,y]; break; }
                    for (const d of [2,4,6,8]) {
                        const nx=$gameMap.roundXWithDirection(x,d),ny=$gameMap.roundYWithDirection(y,d),key=[nx,ny].join();
                        if (seen.has(key)||!$gameMap.isValid(nx,ny)||!$gamePlayer.canPass(x,y,d)) continue;
                        seen.add(key);parents[key]=[x,y,d];queue.push([nx,ny]);
                    }
                }
                if (!end) throw Error('No native walk to '+goal);
                const steps=[];let at=end;
                while (at.join()!==start.join()) { const p=parents[at.join()];steps.push(p[2]);at=p.slice(0,2); }
                let swimming=0;
                for (const d of steps.reverse()) {
                    if (!$gamePlayer.canPass($gamePlayer.x,$gamePlayer.y,d)) throw Error('Movement blocked');
                    $gamePlayer.moveStraight(d);while($gamePlayer.isMoving())$gamePlayer.updateMove();
                    if (ArenaDungeon.isSwimming()) swimming++;
                }
                $gamePlayer.center(...end);
                return {start,end,steps:steps.length,swimming,through:$gamePlayer.isThrough(),mapId:$gameMap.mapId()};
            }, {goal,contact});
            assert.equal(result.through,false);assert.equal(result.mapId,15);walks.push(result);return result;
        }

        for (const route of source.routes) {
            const compiled = config.access.submergedPassages.find(p => p.id === route.id);
            const jumpIndex = config.points.findIndex(p => p.name === route.inspection.name);
            assert.equal(await page.evaluate(i => ArenaStonekeepWhole.jump(i), jumpIndex),true);
            const middle = compiled.pathTiles[Math.floor(compiled.pathTiles.length/2)];
            assert((await walk(middle)).swimming>0);
            await page.waitForFunction(id => SceneManager._scene._spriteset._stonekeepAccessRoofs.find(p=>p.passage.id===id).sprite.alpha===64/255,route.id);
            const roof = await page.evaluate(id => {
                const s=SceneManager._scene._spriteset,r=s._stonekeepAccessRoofs.find(p=>p.passage.id===id).sprite;
                return {alpha:r.alpha,above:s._baseSprite.getChildIndex(r)>s._baseSprite.getChildIndex(s._tilemap),swim:ArenaDungeon.isSwimming(),depth:$gamePlayer.bushDepth()};
            },route.id);
            assert(roof.above&&roof.swim);assert.equal(roof.depth,32);
            await page.locator('#GameCanvas').screenshot({path:path.join(out,route.sector.toLowerCase()+'-sob-parede.png')});
            const state=await core();
            assert.equal(await page.evaluate(()=>ArenaContinuation.memorySave()),true);
            assert.equal(await page.evaluate(()=>ArenaContinuation.memoryLoad()),true);
            await page.evaluate(()=>SceneManager.goto(Scene_Map));await ready();await hold();
            assert.deepEqual(await page.evaluate(()=>[$gamePlayer.x,$gamePlayer.y]),middle);
            assert.deepEqual(await core(),state);
            await walk(compiled.exitBank);await walk(compiled.entryBank);await walk(compiled.exitBank);
            const collisions=await page.evaluate(p=>{
                const all=new Set(p.pathTiles.map(v=>v.join()));let sides=0;
                for(const [x,y]of p.pathTiles)for(const d of [2,4,6,8]){
                    const nx=$gameMap.roundXWithDirection(x,d),ny=$gameMap.roundYWithDirection(y,d);
                    if(!all.has([nx,ny].join())&&$gameMap.regionId(nx,ny)===1){if($gamePlayer.isMapPassable(x,y,d))throw Error('Open side wall');sides++;}
                }
                return sides;
            },compiled);
            assert(collisions>0);
            for(const e of route.encounters)await walk(e.origin,true);
            checks.push(route.sector+': native walking both directions, swimming/side solids, upper roof above actor/alpha, RAM reload under structure; each live target has native contact approach.');
        }
        assert.deepEqual((await core()).mq1,initial.mq1);assert.deepEqual((await core()).mq2,initial.mq2);
        assert.deepEqual((await core()).loot,initial.loot);

        const controls=require('./battle-test-controls.cjs')(page);
        for(const route of source.routes){
            const e=route.encounters[0];await walk(e.origin,true);
            const direction=await page.evaluate(v=>$gamePlayer.x<v.origin[0]?6:$gamePlayer.x>v.origin[0]?4:$gamePlayer.y<v.origin[1]?2:8,e);
            await page.keyboard.press({2:'ArrowDown',4:'ArrowLeft',6:'ArrowRight',8:'ArrowUp'}[direction],{delay:80});
            await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Battle&&SceneManager._scene.isActive()&&!SceneManager.isSceneChanging());
            assert.deepEqual(await page.evaluate(()=>$gameTroop.members().map(e=>e.enemyId())),[e.enemyId]);
            assert.equal(await page.evaluate(id=>ArenaEncounters.start(id),e.id),false);
            await page.evaluate(()=>{$gameTroop.members().forEach(e=>e.gainHp(-e.hp));BattleManager.processVictory();});
            assert.equal(await controls.ready(),'map');await ready();await hold();
            assert.equal(await page.evaluate(id=>ArenaPersistence.snapshot().enemies[id].defeated,e.id),true);
            assert.equal(await page.evaluate(id=>$gameMap.event(id)._erased,e.eventId),true);
            const state=await core();await page.evaluate(()=>{BattleManager.gainRewards();BattleManager.processVictory();});assert.deepEqual(await core(),state);
            battles.push(e.id);
        }
        const saved=await core();
        assert.equal(Object.values(saved.enemies).filter(e=>e.defeated).length,2);
        assert.equal(Object.keys(saved.loot.receipts).length-Object.keys(initial.loot.receipts).length,2);
        assert.equal(await page.evaluate(()=>ArenaContinuation.memorySave()),true);
        assert.equal(await page.evaluate(()=>ArenaContinuation.memoryLoad()),true);
        await page.evaluate(()=>SceneManager.goto(Scene_Map));await ready();await hold();assert.deepEqual(await core(),saved);
        await page.evaluate(()=>{$gamePlayer.reserveTransfer(9,10,11,8,0);});await ready();
        await page.evaluate(()=>{$gamePlayer.reserveTransfer(15,219,87,2,0);});await ready();await hold();assert.deepEqual(await core(),saved);
        assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),[]);
        checks.push('Two native keyboard contacts/unique transitions, controlled native victories, independent defeats/2 receipts, duplicate reward calls unchanged, RAM save/load and map return preserved; no personal save writes.');
        assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
        fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({base,browser:browser.version(),url,changedTerrainTiles:changedTiles.size,checks,walks,battles,errors,missing,limits:'Clean Chrome RAM; native accelerated walks and controlled victories for delta isolation; graph ignores transient patrol occupancy. No full campaign/manual approval or DOS traversal observation.'},null,2)+'\n');
        console.log('PASS Stonekeep submerged access',checks);
    }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
