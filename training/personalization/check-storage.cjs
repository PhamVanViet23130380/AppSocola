const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../..');
function load(file, imports) {
    const code = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 } }).outputText;
    const module = { exports: {} };
    new Function('require', 'module', 'exports', code)(name => { if (!Object.hasOwn(imports, name)) throw Error(name); return imports[name]; }, module, module.exports);
    return module.exports;
}
const price = load('src/utils/productPrice.ts', {});
const ai = load('src/ai/personalization.ts', { '../models/behaviorTree.json': require('../../src/models/behaviorTree.json'), '../utils/productPrice': price });
let user = {id: 1};
const settings = new Map(), events = [];
const local = new Map();
global.localStorage = {getItem:k=>local.get(k)??null, setItem:(k,v)=>local.set(k,v)};
function from(table) {
    let method = 'select', row, filter, limit = 500, cutoff = '';
    function result() {
        const id = filter ?? row?.user_id;
        if (id !== user?.id) return {data:null,error:{code:'42501'}};
        if (table === 'recommendation_settings') {
            if (method === 'select') return {data:settings.has(id)?{enabled:settings.get(id)}:null,error:null};
            if (method === 'update' && !settings.has(id)) return {data:null,error:null};
            settings.set(id,row.enabled); return {data:{enabled:row.enabled},error:null};
        }
        if (method === 'select') return {data:events.filter(e=>e.user_id===id&&e.created_at>=cutoff).slice(0,limit),error:null};
        if (method === 'delete') { for(let i=events.length-1;i>=0;i--) if(events[i].user_id===id) events.splice(i,1);return {data:null,error:null}; }
        if (!settings.get(id)) return {data:null,error:{code:'42501'}};
        if (events.some(e=>e.user_id===id&&e.id===row.id)) return {data:null,error:{code:'23505'}};
        const inserted = {...row,created_at:new Date().toISOString()}; events.unshift(inserted);return {data:inserted,error:null};
    }
    const q = {select(){return q;}, update(v){method='update';row=v;return q;},insert(v){method='insert';row=v;return q;}, delete(){method='delete';return q;},eq(_,v){filter=v;return q;},gte(_,v){cutoff=v;return q;},order(){return q;},limit(v){limit=v;return q;},maybeSingle(){return Promise.resolve(result());},single(){return Promise.resolve(result());},then(resolve,reject){return Promise.resolve(result()).then(resolve,reject);}};
    return q;
}
function newClient() { return load('src/data/behavior.ts', {'../api/supabase':{useSupabase:true,getSupabase:()=>({from})},'./users':{layCurrentUser:()=>user},'../ai/personalization':ai}); }
const a = newClient();
const flush = () => new Promise(r => setTimeout(r, 15));
(async()=>{
    await a.refreshBehavior(); assert.equal(a.getBehavior().enabled,false);
    await a.setPersonalization(true); assert.equal(settings.get(1),true);
    a.recordProduct('view',1); await flush(); assert.equal(events.length,1);
    a.recordSearch('milk'); await flush(); assert.equal(events.length,2);
    assert.equal(local.size,0);
    const b = newClient(); await b.refreshBehavior(); assert.equal(b.getBehavior().events.length,2);
    user={id:2}; await a.refreshBehavior(); assert.equal(a.getBehavior().events.length,0); assert.equal(a.getBehavior().enabled,false);
    await a.setPersonalization(true); a.recordProduct('cart',7); await flush(); assert.equal(events.length,3);
    user={id:1}; await a.refreshBehavior(); assert.equal(a.getBehavior().events.length,2);
    await a.setPersonalization(false); assert.equal(settings.get(1),false); a.recordProduct('cart',7);await flush(); assert.equal(events.length,3);
    await a.clearBehavior();assert.equal(events.length,1); assert.equal(events[0].user_id,2);
    await b.refreshBehavior();assert.equal(b.getBehavior().enabled,false);
    await a.setPersonalization(true);assert.equal(a.getBehavior().events.length,0);
    user=null;await a.refreshBehavior();assert.equal(a.getBehavior().enabled,false);await a.setPersonalization(true);a.recordProduct('view',4);await flush();assert.equal(events.length,1);assert.equal(a.getBehavior().events.length,1);
    console.log('Cloud adapter mock: opt-in, server-only account storage, second device reload, account isolation, opt-out and deletion PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
