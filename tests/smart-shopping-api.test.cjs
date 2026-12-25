const test = require("node:test");
const assert = require("node:assert/strict");
test("Smart Shopping API input validation", async (t) => {
  const { validateSearchInput } = await import("../apps/smart-shopping-api/src/index.mjs");
  await t.test("accepts supported single-store search", () => { assert.deepEqual(validateSearchInput({site:"ozon.ru",query:"Sony headphones",turnstileToken:"token"}),{site:"ozon.ru",query:"Sony headphones",token:"token"}); });
  await t.test("rejects arbitrary upstream hosts", () => { assert.equal(validateSearchInput({site:"attacker.example",query:"x",turnstileToken:"t"}).error,"unsupported_store"); });
  await t.test("rejects blank and oversized queries", () => { assert.equal(validateSearchInput({site:"ozon.ru",query:" ",turnstileToken:"t"}).error,"invalid_query"); assert.equal(validateSearchInput({site:"ozon.ru",query:"x".repeat(201),turnstileToken:"t"}).error,"invalid_query"); });
  await t.test("requires a short-lived verification token", () => { assert.equal(validateSearchInput({site:"ozon.ru",query:"phone"}).error,"verification_required"); assert.equal(validateSearchInput({site:"ozon.ru",query:"phone",turnstileToken:"x".repeat(2049)}).error,"verification_required"); });
});