const { test, expect } = require('@playwright/test');

test('NEXORA Wedding: save planner entries and restore backup', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/wedding/');
  await page.locator('#weddingDate').fill('2099-06-20');
  await page.locator('#taskInput').fill('Book the venue');
  await page.locator('#taskDue').fill('2099-01-15');
  await page.locator('#taskForm button[type="submit"]').click();
  await expect(page.locator('#taskList')).toContainText('Book the venue');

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
  await expect(page.locator('#taskList')).toContainText('Confirm photographer');
  await expect(page.locator('#budgetList')).toContainText('Venue');
  await expect(page.locator('#guestList')).toContainText('Alex');
  await expect(page.locator('#vendorList')).toContainText('Studio');
  await expect(page.locator('#scheduleList')).toContainText('Ceremony');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('nexora_wedding_v1')).tasks.length)).toBe(1);
});
