const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../..');
function load(file, imports) {
    const code = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 } }).outputText;
    const module = { exports: {} };
    new Function('require', 'module', 'exports', code)(name => {
        if (!Object.hasOwn(imports, name)) throw Error(name);
        return imports[name];
    }, module, module.exports);
    return module.exports;
}
const price = load('src/utils/productPrice.ts', {});
const ai = load('src/ai/personalization.ts', { '../models/behaviorTree.json': require('../../src/models/behaviorTree.json'), '../utils/productPrice': price });
const samples = require('./parity.json');
for (const sample of samples) {
    const actual = ai.predictCategory(sample.features);
    require('../../src/models/behaviorTree.json').classes.forEach((c, i) => assert.ok(Math.abs(actual[c] - sample.probabilities[i]) < 1e-10));
}
console.log(`Python/TypeScript: ${samples.length}/${samples.length} PASS`);
const { products } = JSON.parse(fs.readFileSync(path.join(root, 'db.json'), 'utf8'));
const now = Date.now();
const event = (action, product, days = 0, id = String(Math.random())) => ({ id, action, product_id: product?.id ?? null, category: null, created_at: new Date(now - days * 86400000).toISOString() });
const samplesByCat = ai.categories.map(c => products.find(p => p.category === c && p.stock > 0));
let checks = 0;
for (const p of samplesByCat) {
    for (const action of Object.keys(ai.weights)) {
        if (action === 'search') continue;
        const events = [event(action, p)];
        const rec = ai.rankProducts(products, events, [], [], 8, now);
        assert.ok(rec.every(x => x.stock > 0 && x.category === p.category));
        assert.equal(new Set(rec.map(x => x.id)).size, rec.length);
        const rel = ai.rankProducts(products, events, [p], [], 5, now);
        assert.ok(rel.every(x => x.id !== p.id && x.stock > 0));
        checks++;
    }
    const rec = ai.rankProducts(products, [{ ...event('search', null), category: p.category }], [], [], 8, now);
    assert.ok(rec.every(x => x.category === p.category)); checks++;
}
const [dark, milk, nuts] = samplesByCat;
assert.equal(ai.rankProducts(products, [event('cart', dark)], [], [], 1, now)[0].category, 'dark'); checks++;
assert.equal(ai.rankProducts(products, [event('cart', dark, 28), event('purchase', nuts)], [], [], 1, now)[0].category, 'nuts'); checks++;
assert.equal(ai.buildProfile(products, [event('purchase', milk, 91)], now).total, 0); checks++;
assert.equal(ai.buildProfile(products, [event('purchase', milk, 14)], now).total, 4); checks++;
assert.equal(ai.rankProducts(products, [], [], [], 1, now)[0].id, 4); checks++;
assert.equal(ai.rankProducts([], [], [], [], 8, now).length, 0); checks++;
assert.equal(ai.rankProducts(products.map(p => ({...p, stock: 0})), []).length, 0); checks++;
assert.equal(ai.searchCategory([dark, milk]), null); checks++;
assert.equal(ai.searchCategory([dark, dark, dark, milk]), 'dark'); checks++;
assert.ok(ai.rankProducts(products, [], [dark], [milk.id], 8).every(p => p.id !== dark.id && p.id !== milk.id)); checks++;
console.log(`Ranking, all 4 categories, search, decay, cold start, stock and exclusions: ${checks}/${checks} PASS (${products.length} products)`);

// Browser local storage mock: no Supabase call in dev/guest mode.
let user = null;
const storage = new Map();
global.localStorage = { getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,v) };
const behavior = load('src/data/behavior.ts', { '../api/supabase': {useSupabase:false, getSupabase(){throw Error('Unexpected cloud call');}}, './users': {layCurrentUser: () => user}, '../ai/personalization':ai });
const flush = () => new Promise(resolve => setTimeout(resolve, 10));
(async () => {
    await behavior.refreshBehavior();
    assert.equal(behavior.getBehavior().enabled, false);
    behavior.recordProduct('view', dark.id); await flush();
    assert.equal(behavior.getBehavior().events.length, 0);
    await behavior.setPersonalization(true);
    behavior.recordProduct('view', dark.id); behavior.recordProduct('view', dark.id); await flush();
    assert.equal(behavior.getBehavior().events.length, 1);
    behavior.recordProduct('purchase', dark.id, 8); behavior.recordProduct('purchase', dark.id, 8); await flush();
    assert.equal(behavior.getBehavior().events.length, 2);
    user = {id:1}; await behavior.refreshBehavior(); assert.equal(behavior.getBehavior().events.length, 0);
    await behavior.setPersonalization(true); behavior.recordProduct('favorite', milk.id); await flush();
    user = {id:2}; await behavior.refreshBehavior(); assert.equal(behavior.getBehavior().events.length, 0);
    user = {id:1}; await behavior.refreshBehavior(); assert.equal(behavior.getBehavior().events[0].product_id, milk.id);
    await behavior.setPersonalization(false); behavior.recordProduct('cart', nuts.id); await flush(); assert.equal(behavior.getBehavior().events.length, 0);
    await behavior.setPersonalization(true); assert.equal(behavior.getBehavior().events.length, 1);
    await behavior.clearBehavior(); assert.equal(behavior.getBehavior().events.length, 0);
    user = null; await behavior.refreshBehavior(); assert.equal(behavior.getBehavior().events.length, 2);
    await behavior.clearBehavior(); assert.equal(behavior.getBehavior().events.length, 0);
    console.log('Local mock: opt-in, duplicate views/purchases, user isolation, opt-out, reload and deletion PASS');
})().catch(err => { console.error(err); process.exitCode=1; });
