/*:
 * @plugindesc v0.2.0 Regras puras de contatos, perseguição e reativação de encontros.
 * @author Codex
 * @help Sem parâmetros, IDs de jogo, dependências ou efeitos colaterais.
 * MVEncounterRules.directions(tick), within(x,y,origin,radius), exit(area,enemies).
 */
var MVEncounterRules = (function() {
    'use strict';
    return {
        // Only submitted, already validated contacts. Never recruit by radius.
        contactGroup: function(contacts) {
            var seen=Object.create(null),unique=contacts.filter(function(v){if(seen[v.id])return false;seen[v.id]=true;return true;});
            if(!unique.length)return [];
            return unique[0].exclusive?[unique[0]]:unique.filter(function(v){return !v.exclusive;});
        },
        // Four-neighbour grid: the same metric for detection and hysteresis.
        distance: function(x,y,tx,ty) { return Math.abs(x-tx)+Math.abs(y-ty); },
        pursuitMode: function(mode,distance,visible,home,options) {
            if(mode==='return')return home?'patrol':'return';
            if(mode==='chase')return distance>=options.abandon?'return':'chase';
            return distance<=options.detect&&visible?'chase':home?'patrol':'return';
        },
        // Bounded BFS, evaluated on decision ticks, never once per frame.
        route: function(x,y,goal,step,limit,continuation) {
            var q=continuation?continuation.q:[{x:x,y:y,first:0}],seen=continuation?continuation.seen:{},start=continuation?continuation.at:0;seen[x+','+y]=true;
            for(var at=start;at<q.length&&at<start+limit;at++){
                var p=q[at];if(goal(p.x,p.y))return {direction:p.first,nodes:at-start+1,found:true};
                var dirs=[2,4,6,8];for(var i=0;i<dirs.length;i++){
                    var d=dirs[i],nx=p.x+(d===6?1:d===4?-1:0),ny=p.y+(d===2?1:d===8?-1:0),key=nx+','+ny;
                    if(!seen[key]&&step(p.x,p.y,d)){seen[key]=true;q.push({x:nx,y:ny,first:p.first||d});}
                }
            }
            return {direction:0,nodes:at-start,found:false,continuation:at<q.length?{q:q,seen:seen,at:at}:null};
        },
        directions: function(tick) {
            var d = [2, 6, 8, 4], offset = Math.floor(tick / 4) % 4;
            return d.slice(offset).concat(d.slice(0, offset));
        },
        within: function(x, y, origin, radius) {
            return Math.abs(x - origin[0]) + Math.abs(y - origin[1]) <= radius;
        },
        exit: function(area, enemies) {
            var next = JSON.parse(JSON.stringify({area: area, enemies: enemies}));
            next.area.exitRevision += 1;
            if (area.completed) {
                next.area.generation += 1;
                Object.keys(next.enemies).forEach(function(id) {
                    var e = next.enemies[id];
                    if (!e.questSpecific) { e.defeated = false; e.generation = next.area.generation; }
                });
            }
            return next;
        }
    };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = MVEncounterRules;
