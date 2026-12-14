// Explicit FLOR water routes below ordinary MAP1 walls; never a global wall/water rule.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const world = ([x, y]) => [3 + 3 * (89 - x), 3 + 3 * y];
const spec = () => JSON.parse(fs.readFileSync(path.join(root, 'doc/mapas/STONEKEEP_ACESSOS_FINAIS_M02.json'), 'utf8'));

function masks(route) {
    const result = new Map();
    for (const cell of route.under) {
        if (cell.flor !== 0x0d00 || cell.map1 >= 0x8000 ||
            (cell.map1 & 255) !== (cell.map1 >> 8) || !cell.map1) {
            throw Error('Stonekeep: expected ordinary upper wall over water');
        }
        if (result.has(cell.original.join())) throw Error('Stonekeep: repeated source cell');
        result.set(cell.original.join(), new Set(['1,1']));
    }
    const chain = [route.entryBank, ...route.under, route.exitBank].map(cell => cell.original);
    for (let i = 1; i < chain.length; i++) {
        const [a, b] = [chain[i - 1], chain[i]];
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
        if (Math.abs(dx) + Math.abs(dy) !== 1) throw Error('Stonekeep: disconnected lower route');
        // Original X is reflected in MV. Open a continuous one-tile cross-section only.
        result.get(a.join())?.add([1 - dx, 1 + dy].join());
        result.get(b.join())?.add([1 + dx, 1 - dy].join());
    }
    for (const bank of [route.entryBank, route.exitBank]) {
        if (bank.map1 !== 0 || ![6, 13].includes(bank.flor >> 8)) throw Error('Stonekeep: invalid open bank');
    }
    return result;
}

function apply(map, config) {
    const source = spec();
    if (map.width !== 274 || map.height !== 274 || source.source.sha256 !== config.geometry.sourceSha256) {
        throw Error('Stonekeep: lower water source mismatch');
    }
    const n = map.width * map.height;
    config.access.submergedPassages = source.routes.map(route => {
        const roof = [], tiles = [], mask = masks(route);
        for (const bank of [route.entryBank, route.exitBank]) {
            const [x, y] = world(bank.original);
            if (map.data[5 * n + y * map.width + x] !== (bank.flor === 0x0d00 ? 5 : 4)) {
                throw Error('Stonekeep: bank lost its existing floor');
            }
        }
        for (const cell of route.under) {
            const [cx, cy] = world(cell.original);
            for (const local of mask.get(cell.original.join())) {
                const [dx, dy] = local.split(',').map(Number);
                const [x, y] = [cx + dx - 1, cy + dy - 1], at = y * map.width + x;
                if (map.data[5 * n + at] !== 1) throw Error('Stonekeep: lower path must replace conservative solid projection');
                for (let z = 0; z < 4; z++) {
                    const tileId = map.data[z * n + at];
                    if (tileId) {
                        if (tileId >= 1024) throw Error('Stonekeep: unsupported roof tile; preserve its rendering explicitly');
                        roof.push({ x, y, tileId });
                    }
                    map.data[z * n + at] = 0;
                }
                map.data[at] = 2048; // Existing animated water A1, same swimming flags and rules.
                map.data[5 * n + at] = 5;
                tiles.push([x, y]);
            }
        }
        const xs = tiles.map(p => p[0]), ys = tiles.map(p => p[1]);
        return {
            id: route.id, pathTiles: tiles, overheadTiles: roof,
            worldBounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
            roofOpacityInside: route.roofOpacityInside, roofOpacityOutside: route.roofOpacityOutside,
            source: 'doc/mapas/STONEKEEP_ACESSOS_FINAIS_M02.json',
            entryBank: world(route.entryBank.original), exitBank: world(route.exitBank.original)
        };
    });
    config.points.push(...source.routes.map(route => route.inspection));
}
module.exports = { apply, masks, spec, world };
