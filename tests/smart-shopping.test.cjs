const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('apps/smart-shopping/index.html', 'utf8');
const match = html.match(/<script>([\s\S]*?)<\/script>/i);

test('Smart Shopping contains one inline application script', () => {
  assert.ok(match, 'inline script must exist');
  assert.equal((html.match(/<script>/gi) || []).length, 1);
});

test('Smart Shopping JavaScript parses without syntax errors', () => {
  assert.ok(match);
  try { new vm.Script(match[1], { filename: 'smart-shopping.js' }); }
  catch (error) { assert.fail(error.stack); }
});

test('untrusted offer text is HTML-escaped before rendering', () => {
  assert.match(match[1], /const\s+\$\s*=|const\s+esc\s*=/);
  assert.match(match[1], /replace\(\/\[&<>"'\]/);
  assert.match(match[1], /esc\(o\.store\)/);
  assert.match(match[1], /esc\(o\.modelNo\)/);
});

test('best-offer badge requires complete costs and identical product identity', () => {
  assert.ok(match[1].includes("allCostsKnown=offers.length>0&&offers.every(o=>o.delivery!==null&&o.fees!==null)"));
  assert.ok(match[1].includes("comparable&&identityComparable&&allCostsKnown"));
});

test('import validates format, size, currency, costs and web URL scheme', () => {
  for (const fragment of [
    'file.size>2*1024*1024',
    'data.format!=="TIMANOV_SMART_SHOPPING"',
    'Number.isFinite(Number(o.price))',
    '!/^https?:\\/\\//i.test(url)',
    'Number.isFinite(delivery)',
    'Number.isFinite(fees)'
  ]) assert.ok(match[1].includes(fragment), 'missing import guard: ' + fragment);
});

test('offers are not ranked by subtotal while any cost is unknown', () => {
  assert.ok(match[1].includes("allCostsKnown=offers.length>0&&offers.every(o=>o.delivery!==null&&o.fees!==null)"));
});

test('barcode recall checker uses ProductGuru public endpoint and preserves unknown status', () => {
  assert.ok(match[1].includes("https://myproduct.guru/api/v1/recalls/"));
  assert.ok(match[1].includes('recall_status==="unknown"'));
  assert.match(match[1], /recallClean/);
  assert.match(match[1], /recallFound/);
  assert.match(match[1], /recallError/);
  assert.match(match[1], /notice_url/);
});

test('universal offer filters and sorting are available without cross-currency ranking', () => {
  for (const id of ['filterStore','filterMin','filterMax','filterRating','filterSort','filterComplete']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing filter control: ' + id);
  }
  assert.ok(match[1].includes('comparable&&allCostsKnown&&sortMode==="low"'));
  assert.ok(match[1].includes('comparable&&allCostsKnown&&sortMode==="high"'));
  assert.ok(match[1].includes("sorted.length>0?sorted.reduce"));
});
test('recall notice links are restricted to HTTPS', () => {
  assert.match(match[1], /u\.protocol==="https:"/);
  assert.match(match[1], /link\.rel="noopener noreferrer"/);
});


test('store search links cover Russian retailers and international discovery without scraping', () => {
  for (const fragment of [
    'https://www.ozon.ru/search/?text=',
    'https://www.wildberries.ru/catalog/0/search.aspx?search=',
    'https://market.yandex.ru/search?text=',
    'https://www.dns-shop.ru/search/?q=',
    'https://www.google.com/search?tbm=shop&q=',
    'https://www.ebay.com/sch/i.html?_nkw=',
    'encodeURIComponent(product)',
    'a.rel="noopener noreferrer"'
  ]) assert.ok(match[1].includes(fragment), 'missing safe store search behavior: ' + fragment);
});


test('provider API credentials are never embedded in the public browser app', () => {
  assert.ok(!html.includes('Authorization: Bearer pa_'));
  assert.ok(!html.includes('pa_live_'));
  assert.ok(!html.includes('PRICEAPI_KEY'));
});


test('best-offer badge requires a recent explicit price-check date', () => {
  assert.ok(match[1].includes('priceDatesFresh'));
  assert.ok(match[1].includes('o.checkedAt'));
  assert.ok(match[1].includes('7*86400000'));
  assert.ok(match[1].includes('&&priceDatesFresh&&sorted.length>0'));
  assert.ok(match[1].includes('missingPriceDate'));
  assert.ok(match[1].includes('stalePrice'));
});

test('CSV export is available and protects spreadsheet formula injection', () => {
  assert.ok(html.includes('id="exportCsv"'));
  assert.ok(match[1].includes('function csvCell(value)'));
  assert.ok(match[1].includes('text.replace(/"/g'));
  assert.ok(match[1].includes('timanov-smart-shopping.csv'));
  assert.ok(match[1].includes('o.delivery===null?"":o.delivery'));
  assert.ok(match[1].includes('o.fees===null?"":o.fees'));
});

test('JSON import validates seller ratings, URL credentials and field lengths', () => {
  for (const fragment of [
    'rating<0||rating>5',
    'parsed.username||parsed.password',
    'url.length>2048',
    'o.store.length>80',
    'String(o.modelNo||"").length>100'
  ]) assert.ok(match[1].includes(fragment), 'missing import validation: '+fragment);
});


test('offer form dialog exposes modal semantics, initial focus and Escape dismissal', () => {
  assert.ok(html.includes('role="dialog" aria-modal="true" aria-labelledby="formTitle"'));
  assert.ok(html.includes('id="formTitle"'));
  assert.ok(match[1].includes('$("#offerForm [name=store]").focus()'));
  assert.ok(match[1].includes('e.key==="Escape"&&$("#modal").classList.contains("open")'));
  assert.ok(match[1].includes('$("#add").focus()'));
});


test('manual comparisons support everyday products without a model number', () => {
  assert.ok(html.includes('name="modelNo" maxlength="100" autocomplete="off"'));
  assert.ok(html.includes('Exact model number (if applicable)'));
});


test('manual offer cards can be edited without creating duplicates', () => {
  assert.ok(match[1].includes('data-edit='));
  assert.ok(match[1].includes('editingOfferId=offer.id'));
  assert.ok(match[1].includes('offers=offers.map(o=>o.id===editingOfferId?updated:o)'));
  assert.ok(match[1].includes('editSave'));
});


test('mobile layout provides wrapping navigation, touch targets and narrow-screen safeguards', () => {
  for (const fragment of [
    'Mobile usability pass',
    '@media(max-width:720px)',
    '.topright{width:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))',
    'button,.store-search-links a{min-height:44px}',
    '@media(max-width:380px)',
    'prefers-reduced-motion:reduce',
    ':focus-visible'
  ]) assert.ok(html.includes(fragment), 'missing mobile usability rule: ' + fragment);
});


test('price gap is shown only against the lowest fully comparable and fresh offer', () => {
  assert.ok(match[1].includes('const bestTotal=bestId?sorted.find(o=>o.id===bestId).total:null'));
  assert.ok(match[1].includes('bestTotal!==null&&o.total>bestTotal'));
  assert.ok(match[1].includes('t("aboveLowest")(money(o.total-bestTotal,o.currency))'));
  assert.ok(match[1].includes('aboveLowest:amount=>'));
  assert.ok(match[1].includes('priceDatesFresh'));
});


test('price freshness warnings distinguish missing, invalid or future, and stale dates', () => {
  assert.ok(match[1].includes('invalidPriceDate:'));
  assert.ok(match[1].includes('!Number.isFinite(Date.parse(o.checkedAt))'));
  assert.ok(match[1].includes('Date.parse(o.checkedAt)-Date.now()>86400000'));
  assert.ok(match[1].includes('t("missingPriceDate")'));
  assert.ok(match[1].includes('t("stalePrice")'));
});


test("JSON import rejects impossible calendar dates and oversized product labels", () => {
  assert.ok(match[1].includes("function validDateOnly(value)"));
  assert.ok(match[1].includes("date.toISOString().slice(0,10)===value"));
  assert.ok(match[1].includes("!validDateOnly(o.checkedAt)"));
  assert.ok(match[1].includes("data.product.length>2000"));
});

test("manual offer form validates product URLs without accepting credentials or oversized links", () => {
  assert.ok(match[1].includes("new URL(url)"));
  assert.ok(match[1].includes("parsed.username||parsed.password"));
  assert.ok(match[1].includes("url.length>2048"));
  assert.ok(match[1].includes('["http:","https:"]'));
});
