const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => { const browser = await chromium.launch({ headless: true }); const page = await browser.newPage(); try {
  await page.goto('http://127.0.0.1:4174/wedding/');
  await page.locator('#weddingDate').fill('2099-06-20');
  await page.locator('#taskInput').fill('Book the venue');
  await page.locator('#taskDue').fill('2099-01-15');
  await page.locator('#taskForm button[type="submit"]').click();
  assert.match(await page.locator('#taskList').innerText(), /Book the venue/);

  const backup = await page.evaluate(() => ({
    format: 'nexora-wedding', version: 1, exportedAt: new Date().toISOString(),
    data: { date: '2099-06-20', tasks: [{ id: 'restored-task', text: 'Confirm photographer', due: '2099-02-01', done: false }],
      budget: [{ id: 'b1', name: 'Venue', amount: 1200, currency: 'USD' }],
      guests: [{ id: 'g1', name: 'Alex', contact: '', yes: false }],
      vendors: [{ id: 'v1', type: 'Photo', name: 'Studio', contact: '' }],
      schedule: [{ id: 's1', time: '14:30', text: 'Ceremony' }] }
  }));
  page.on('dialog', dialog => dialog.accept());
  await page.locator('#importBtn').click();
  await page.locator('#backupFile').setInputFiles({
    name: 'wedding-backup.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await page.waitForFunction(() => document.querySelector('#taskList').innerText.includes('Confirm photographer'));
  assert.match(await page.locator('#taskList').innerText(), /Confirm photographer/);
  assert.match(await page.locator('#budgetList').innerText(), /Venue/);
  assert.match(await page.locator('#guestList').innerText(), /Alex/);
  assert.match(await page.locator('#vendorList').innerText(), /Studio/);
  assert.match(await page.locator('#scheduleList').innerText(), /Ceremony/);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('nexora_wedding_v1')).tasks.length), 1);
  console.log('Wedding browser regression passed'); } finally { await browser.close(); } })().catch(error => { console.error(error); process.exit(1); });
