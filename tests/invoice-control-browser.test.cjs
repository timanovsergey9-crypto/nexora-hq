const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => { const browser = await chromium.launch({ headless: true }); const page = await browser.newPage(); try {
  await page.goto('http://127.0.0.1:4173/invoice-control/');
  await page.locator('#client').fill('Acme Studio');
  await page.locator('#number').fill('INV-TEST-1');
  await page.locator('#amount').fill('125');
  await page.locator('#currency').selectOption('USD');
  await page.locator('#issue').fill('2026-12-01');
  await page.locator('#due').fill('2099-12-31');
  await page.locator('#email').fill('billing@example.com');
  await page.locator('#invoiceForm button[type="submit"]').click();
  assert.match(await page.locator('#rows').innerText(), /Acme Studio/);

  await page.locator('#client').fill('Studio Europe');
  await page.locator('#number').fill('INV-TEST-2');
  await page.locator('#amount').fill('200');
  await page.locator('#currency').selectOption('EUR');
  await page.locator('#issue').fill('2026-12-01');
  await page.locator('#due').fill('2099-12-31');
  await page.locator('#email').fill('');
  await page.locator('#invoiceForm button[type="submit"]').click();
  const outstanding = await page.locator('#outstanding').textContent();
  assert.match(outstanding, /\$125\.00/);
  assert.match(outstanding, /€200\.00/);

  const backup = await page.evaluate(() => ({
    format: 'nexora-invoice-control', version: 1, exportedAt: new Date().toISOString(),
    invoices: [{ id: 'restore-1', client: 'Restored Client', number: 'INV-RESTORE',
      amount: 75, currency: 'USD', issue: '2026-12-01', due: '2099-12-31',
      email: '', paid: false, paidAt: null }]
  }));
  page.on('dialog', dialog => dialog.accept());
  await page.locator('#importBtn').click();
  await page.locator('#backupFile').setInputFiles({
    name: 'invoice-backup.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await page.waitForFunction(() => document.querySelector('#rows').innerText.includes('Restored Client'));
  assert.match(await page.locator('#rows').innerText(), /Restored Client/);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('nexora_invoice_control_v1')).length), 1);
 console.log('Invoice Control browser regression passed'); } finally { await browser.close(); } })().catch(error => { console.error(error); process.exit(1); });
