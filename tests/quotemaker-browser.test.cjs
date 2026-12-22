const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const cases = [
  { route: '/quotemaker/', language: 'en', client: 'Acme Studio', seller: 'NEXORA Seller', tax: '10', discount: '5', expected: /209[.,]00|209/ },
  { route: '/ru/quotemaker/', language: 'ru', client: 'ООО Пример', seller: 'NEXORA Продавец', tax: '10', discount: '5', expected: /209[.,]00|209/ },
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'quotemaker-'));
  try {
    for (const item of cases) {
      const context = await browser.newContext({ acceptDownloads: true });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', error => pageErrors.push(error.message));
      await page.goto('http://127.0.0.1:4173' + item.route);
      await page.locator('#client').fill(item.client);
      await page.locator('#seller').fill(item.seller);
      await page.locator('#project').fill('Website redesign');
      await page.locator('#number').fill('QA-2026-001');
      await page.locator('#rows .itemdesc').first().fill('Design services');
      await page.locator('#rows .qty').first().fill('2');
      await page.locator('#rows .rate').first().fill('100');
      await page.locator('#tax').fill(item.tax);
      await page.locator('#discount').fill(item.discount);
      const total = await page.locator('#total').innerText();
      assert.match(total, item.expected, item.language + ': total should be 209 after discount and tax');
      await page.reload();
      assert.equal(await page.locator('#seller').inputValue(), item.seller, item.language + ': seller profile should persist');
      await page.locator('#client').fill(item.client);
      await page.locator('#project').fill('Website redesign');
      await page.locator('#number').fill('QA-2026-001');
      await page.locator('#rows .itemdesc').first().fill('Design services');
      await page.locator('#rows .qty').first().fill('2');
      await page.locator('#rows .rate').first().fill('100');
      await page.locator('#tax').fill(item.tax);
      await page.locator('#discount').fill(item.discount);
      await page.locator('#save').click();
      assert.equal(await page.locator('.saveditem').count(), 1, item.language + ': saving should create one proposal');
      await page.reload();
      assert.equal(await page.locator('.saveditem').count(), 1, item.language + ': proposal should survive reload');
      await page.locator('.saveditem [data-load]').click();
      assert.equal(await page.locator('#client').inputValue(), item.client, item.language + ': saved proposal should reopen');
      await page.locator('#project').fill('Website redesign — revised');
      await page.locator('#save').click();
      assert.equal(await page.locator('.saveditem').count(), 1, item.language + ': saving an edited proposal should update, not duplicate');

      const downloadPromise = page.waitForEvent('download');
      await page.locator('#exportBackup').click();
      const download = await downloadPromise;
      const backupPath = path.join(tempDir, item.language + '-backup.json');
      await download.saveAs(backupPath);
      const backup = JSON.parse(await fs.readFile(backupPath, 'utf8'));
      assert.equal(backup.format, 'nexora-quotemaker-backup');
      assert.equal(backup.quotes.length, 1);

      const importContext = await browser.newContext();
      const importPage = await importContext.newPage();
      importPage.on('dialog', dialog => dialog.accept());
      await importPage.goto('http://127.0.0.1:4173' + item.route);
      const [fileChooser] = await Promise.all([
        importPage.waitForEvent('filechooser'),
        importPage.locator('#importBackup').click(),
      ]);
      await fileChooser.setFiles(backupPath);
      await importPage.waitForFunction(() => document.querySelectorAll('.saveditem').length === 1);
      assert.equal(await importPage.locator('.saveditem').count(), 1, item.language + ': imported proposal should appear');
      await importContext.close();

      page.once('dialog', dialog => dialog.accept());
      await page.locator('.saveditem [data-delete]').click();
      assert.equal(await page.locator('.saveditem').count(), 0, item.language + ': deleting a draft should remove it');

      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.evaluate(() => matchMedia('print').matches), true);
      assert.deepEqual(pageErrors, [], item.language + ': browser console should not contain page errors');
      console.log('PASS ' + item.language + ': totals, seller profile, save/reload/edit, backup export/import, print mode');
      await context.close();
    }

    for (const item of cases) {
      const context = await browser.newContext();
      const page = await context.newPage();
      await page.goto('http://127.0.0.1:4173' + item.route);
      await page.locator('#singleMode').check();
      await page.locator('#rows .rate').first().fill('300');
      assert.match(await page.locator('#total').innerText(), /300[.,]00|300/, item.language + ': single-price mode total');
      await page.locator('#save').click();
      assert.equal(await page.locator('.saveditem').count(), 1, item.language + ': single-price proposal should save');
      await context.close();
      console.log('PASS ' + item.language + ': single-price mode');
    }

    for (const item of cases) {
      const relativePath = item.language === 'en'
        ? '../website/quotemaker/index.html'
        : '../website/ru/quotemaker/index.html';
      const offlinePath = path.join(tempDir, 'offline-' + item.language + '.html');
      await fs.copyFile(path.join(__dirname, relativePath), offlinePath);
      const offlineContext = await browser.newContext();
      const offlinePage = await offlineContext.newPage();
      await offlinePage.goto(pathToFileURL(offlinePath).href);
      await offlinePage.locator('#client').fill(item.client);
      await offlinePage.locator('#rows .itemdesc').first().fill('Offline service');
      await offlinePage.locator('#rows .rate').first().fill('75');
      await offlinePage.locator('#save').click();
      assert.equal(await offlinePage.locator('.saveditem').count(), 1, item.language + ': local file should save a proposal');
      await offlinePage.reload();
      assert.equal(await offlinePage.locator('.saveditem').count(), 1, item.language + ': local file should persist proposals after reload');
      await offlineContext.close();
      console.log('PASS ' + item.language + ': standalone file storage');

    }

    for (const item of cases) {
      const context = await browser.newContext({
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.goto('http://127.0.0.1:4173' + item.route);
      const widths = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
      }));
      assert.ok(widths.document <= widths.viewport + 1, item.language + ': page should not overflow horizontally on a 375px mobile viewport: ' + JSON.stringify(widths));
      await page.locator('#client').fill(item.client);
      await page.locator('#rows .rate').first().fill('125');
      assert.match(await page.locator('#total').innerText(), /125[.,]00|125/);
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.locator('.printhead').evaluate(el => getComputedStyle(el).display), 'flex', item.language + ': branded print header should appear');
      assert.equal(await page.locator('#savedPanel').evaluate(el => getComputedStyle(el).display), 'none', item.language + ': saved drafts should be hidden when printing');
      const pdf = await page.pdf({ format: 'A4', printBackground: true });
      assert.equal(pdf.subarray(0, 4).toString(), '%PDF', item.language + ': print flow should generate a valid PDF file');
      assert.ok(pdf.length > 1500, item.language + ': generated PDF should contain the proposal');
      await context.close();
      console.log('PASS ' + item.language + ': 375px mobile layout and print stylesheet');
    }

    // Verify the public download page produces a valid bilingual ZIP with all customer files.
    const packageContext = await browser.newContext({ acceptDownloads: true });
    const packagePage = await packageContext.newPage();
    const packageErrors = [];
    packagePage.on('pageerror', error => packageErrors.push(error.message));
    await packagePage.goto('http://127.0.0.1:4173/quotemaker/download/');
    const packageDownloadPromise = packagePage.waitForEvent('download');
    await packagePage.locator('#download').click();
    const packageDownload = await packageDownloadPromise;
    const packagePath = path.join(tempDir, 'NEXORA-QuoteMaker-Bilingual-v1.0.zip');
    await packageDownload.saveAs(packagePath);
    const archiveFiles = execFileSync('unzip', ['-Z1', packagePath], { encoding: 'utf8' }).trim().split(String.fromCharCode(10));
    for (const required of ['QuoteMaker-EN.html','QuoteMaker-RU.html','START_HERE.md','USER_GUIDE_EN.md','USER_GUIDE_RU.md','LICENSE_BILINGUAL.md']) {
      assert.ok(archiveFiles.includes(required), 'download ZIP should contain ' + required + '; found entries: ' + JSON.stringify(archiveFiles));
    }
    const bundledRussian = execFileSync('unzip', ['-p', packagePath, 'QuoteMaker-RU.html'], { encoding: 'utf8' });
    assert.ok(bundledRussian.includes('lang="ru"'), 'ZIP should include the Russian app');
    const extractDir = path.join(tempDir, 'extracted-package');
    execFileSync('unzip', ['-q', packagePath, '-d', extractDir]);
    for (const [file, language] of [['QuoteMaker-EN.html', 'en'], ['QuoteMaker-RU.html', 'ru']]) {
      const extractedContext = await browser.newContext();
      const extractedPage = await extractedContext.newPage();
      await extractedPage.goto(pathToFileURL(path.join(extractDir, file)).href);
      await extractedPage.locator('#client').fill('Package test');
      await extractedPage.locator('#rows .itemdesc').first().fill('Test service');
      await extractedPage.locator('#rows .rate').first().fill('45');
      await extractedPage.locator('#save').click();
      assert.equal(await extractedPage.locator('.saveditem').count(), 1, language + ': extracted app should save a proposal');
      await extractedPage.reload();
      assert.equal(await extractedPage.locator('.saveditem').count(), 1, language + ': extracted app should persist the proposal');
      await extractedContext.close();
    }
    await packagePage.goto('http://127.0.0.1:4173/quotemaker/download/?lang=ru');
    assert.equal(await packagePage.locator('#heading').innerText(), 'QuoteMaker — готов к работе.');
    assert.equal(await packagePage.locator('#download').innerText(), 'Собрать и скачать ZIP');
    assert.deepEqual(packageErrors, [], 'download page should not produce browser errors');
    await packageContext.close();
    console.log('PASS package: valid ZIP with both app languages, quick start, guides and license');

  } finally {
    await browser.close();
    await fs.rm(tempDir, { recursive: true, force: true });
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
