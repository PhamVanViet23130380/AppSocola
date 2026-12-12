const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');

function load(file, imports) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 } }).outputText;
    const module = { exports: {} };
    new Function('require', 'module', 'exports', code)(name => {
        if (!Object.hasOwn(imports, name)) throw new Error(`Unknown import: ${name}`);
        return imports[name];
    }, module, module.exports);
    return module.exports;
}

async function main() {
    const model = load('src/ai/chatbotModel.ts', { '../models/chatbot.json': require('../src/models/chatbot.json') });
    const samples = require('./parity_samples.json');
    for (const sample of samples) {
        const actual = model.predictIntent(sample.text);
        assert.equal(actual.intent, sample.intent, sample.text);
        assert.ok(Math.abs(actual.confidence - sample.confidence) < 1e-8, sample.text);
    }
    assert.equal(model.predictIntent('🦄✨').accepted, false);
    console.log(`Python/TypeScript parity: ${samples.length}/${samples.length}`);
    const data = JSON.parse(fs.readFileSync(path.join(root, 'db.json'), 'utf8'));
    let signedIn = false;
    let offline = false;
    const price = load('src/utils/productPrice.ts', {});
    const bot = load('src/ai/chatbot.ts', {
        '../api/productApi': { getProducts: async () => { if (offline) throw Error('offline'); return data.products; } },
        '../api/apiConfig': { apiRequest: async path => { assert.equal(path, '/vouchers'); return data.vouchers; } },
        '../api/authApi': { layCurrentUser: () => signedIn ? { id: 1 } : null },
        '../utils/productPrice': price, './chatbotModel': model
    });
    const product = data.products.find(p => p.name === 'Socola đen 70%');
    assert.ok(product);
    const result = await bot.answerIntent('Socola đen 70% giá bao nhiêu?', 'PRICE_QUERY');
    assert.equal(result.products[0].id, product.id);
    assert.ok(result.text.includes(price.getProductPrice(product).toLocaleString('vi-VN')));
    const cocoa = await bot.answerIntent('Socola đen 70% có bao nhiêu cacao?', 'COCOA_INFO');
    assert.ok(cocoa.text.includes('70%'));
    const stock = await bot.answerIntent('Socola đen 70% còn hàng không?', 'STOCK_QUERY');
    assert.ok(stock.text.includes(String(product.stock)));
    assert.ok((await bot.answerIntent('socola đen giá bao nhiêu', 'PRICE_QUERY')).text.includes('nhiều sản phẩm'));
    assert.equal(bot.getBudget('dưới 200k'), 200000);
    assert.equal(bot.getBudget('ngân sách 200.000đ'), 200000);
    assert.equal(bot.getBudget('khoảng 1,5 triệu'), 1500000);
    assert.equal(bot.getBudget('socola đen 70%'), undefined);
    const rec = await bot.answerIntent('gợi ý quà tặng dưới 300k', 'RECOMMEND_PRODUCT');
    assert.ok(rec.products?.length && rec.products.every(p => p.category === 'gift' && p.stock > 0 && price.getProductPrice(p) <= 300000));
    const priceCases = [
        ['socola sữa, giá dưới 100k', 'milk', p => p < 100000],
        ['socola sữa giá dưới 100k.', 'milk', p => p < 100000],
        ['socola sua gia duoi 100k', 'milk', p => p < 100000],
        ['socola sữa dưới 100.000đ', 'milk', p => p < 100000],
        ['socola sữa dưới 100000', 'milk', p => p < 100000],
        ['socola sữa dưới 100 nghìn', 'milk', p => p < 100000],
        ['socola sữa tối đa 100k', 'milk', p => p <= 100000],
        ['socola sữa không quá 100k', 'milk', p => p <= 100000],
        ['socola đen trên 150k', 'dark', p => p > 150000],
        ['socola sữa từ 100k đến 150k', 'milk', p => p >= 100000 && p <= 150000],
        ['socola sữa từ 100.000 đến 150.000', 'milk', p => p >= 100000 && p <= 150000],
        ['socola đen dưới 200k', 'dark', p => p < 200000],
        ['hộp quà dưới 300k', 'gift', p => p < 300000],
        ['socola dưới 100k', null, p => p < 100000],
        ['socola sữa dưới 0k', 'milk', p => p < 0],
        ['socola sữa dưới 1k', 'milk', p => p < 1000],
    ];
    for (const [question, category, matchesPrice] of priceCases) {
        const expected = data.products.filter(p => (!category || p.category === category) && p.stock > 0 && matchesPrice(price.getProductPrice(p))).sort((a,b) => price.getProductPrice(a) - price.getProductPrice(b));
        for (const intent of ['PRICE_QUERY', 'SEARCH_PRODUCT', 'RECOMMEND_PRODUCT', 'PREDICT']) {
            const reply = intent === 'PREDICT' ? await bot.getBotReply(question) : await bot.answerIntent(question, intent);
            assert.deepEqual((reply.products || []).map(p => p.id), expected.slice(0,3).map(p => p.id), `${question}: ${intent}`);
            if (!expected.length) assert.ok(reply.text.includes('chưa có sản phẩm'), question);
        }
    }
    const named = await bot.getBotReply('Socola đen 70% dưới 100k');
    assert.ok(!named.products?.length && named.text.includes('chưa có sản phẩm'));
    const equal = await bot.getBotReply('Socola sữa truyền thống tối đa 100k');
    assert.equal(equal.products?.[0]?.name, 'Socola sữa truyền thống');
    const strict = await bot.getBotReply('Socola sữa truyền thống dưới 100k');
    assert.ok(!strict.products?.length && strict.text.includes('chưa có sản phẩm'));
    const exact = await bot.getBotReply('socola sữa, giá dưới 100k');
    console.log('Price filters: PASS (67 checks)');
    console.log(exact.text, exact.products?.map(p => `${p.name}: ${price.getProductPrice(p)}`));
    assert.ok((await bot.answerIntent('voucher nào đang hoạt động', 'PROMOTION')).links.some(l => l.to === '/login'));
    signedIn = true;
    assert.ok((await bot.answerIntent('mã CHOCO10', 'PROMOTION')).text.includes('CHOCO10'));
    assert.ok((await bot.getBotReply('🦄✨')).text.includes('chưa hiểu'));
    offline = true;
    assert.ok((await bot.getBotReply('socola đen 70% giá bao nhiêu')).text.includes('chưa lấy được dữ liệu'));
    console.log('Business logic: PASS (mock API, local catalog)');
    for (const q of ['Socola đen 70% giá bao nhiêu?', 'Gợi ý socola làm quà dưới 300k', 'Shop có thanh toán COD không?', 'Làm sao đặt hàng?', 'Shop có socola hạnh nhân không?', 'Socola đen 70% còn hàng không?', 'Cho hỏi hàm lượng cacao của socola đen 70%', 'Mã giảm giá nào đang hoạt động?', 'Hôm nay trời mưa không?', 'bảo quản socola như thế nào?']) {
        console.log(q, model.predictIntent(q));
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
