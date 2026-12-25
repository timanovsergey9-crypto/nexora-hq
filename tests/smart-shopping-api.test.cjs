const test = require("node:test");
const assert = require("node:assert/strict");
test("Smart Shopping API input validation", async (t) => {
  const { validateSearchInput } = await import("../apps/smart-shopping-api/src/index.mjs");
  await t.test("accepts supported single-store search", () => { assert.deepEqual(validateSearchInput({site:"ozon.ru",query:"Sony headphones",turnstileToken:"token"}),{site:"ozon.ru",query:"Sony headphones",token:"token"}); });
  await t.test("rejects arbitrary upstream hosts", () => { assert.equal(validateSearchInput({site:"attacker.example",query:"x",turnstileToken:"t"}).error,"unsupported_store"); });
  await t.test("rejects blank and oversized queries", () => { assert.equal(validateSearchInput({site:"ozon.ru",query:" ",turnstileToken:"t"}).error,"invalid_query"); assert.equal(validateSearchInput({site:"ozon.ru",query:"x".repeat(201),turnstileToken:"t"}).error,"invalid_query"); });
  await t.test("requires a short-lived verification token", () => { assert.equal(validateSearchInput({site:"ozon.ru",query:"phone"}).error,"verification_required"); assert.equal(validateSearchInput({site:"ozon.ru",query:"phone",turnstileToken:"x".repeat(2049)}).error,"verification_required"); });
  await t.test("provider results discard unsafe URLs and invalid values", async () => {
    const { sanitizeProviderResult } = await import("../apps/smart-shopping-api/src/index.mjs");
    const result = sanitizeProviderResult({items:[
      {url:"https://www.ozon.ru/product/1",title:"Valid",price:100,currency:"RUB",rating:4.8,reviews:12},
      {url:"http://www.ozon.ru/product/2",title:"HTTP"},
      {url:"https://evil.example/item",title:"Foreign"},
      {url:"javascript:alert(1)",title:"Script"},
      {url:"https://ozon.ru.evil.example/item",title:"Suffix attack"},
      {url:"https://ozon.ru/product/3",price:-1,currency:"руб",rating:9,reviews:-2}
    ]}, "ozon.ru");
    assert.equal(result.items.length, 2);
    assert.equal(result.items[0].url, "https://www.ozon.ru/product/1");
    assert.equal(result.items[1].price, null);
    assert.equal(result.items[1].currency, null);
    assert.equal(result.items[1].rating, null);
    assert.equal(result.items[1].reviews, null);
  });
});