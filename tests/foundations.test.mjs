import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';

test('language control, amounts and grocery cases at both viewport sizes', async t => {
  const server = await createServer({base:'/budget-app/', server:{host:'127.0.0.1',port:0}, logLevel:'error'});
  await server.listen();
  t.after(() => server.close());
  const root = 'http://127.0.0.1:' + server.httpServer.address().port + '/budget-app/';
  const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {channel:'chrome'});
  t.after(() => browser.close());
  await mkdir('artifacts/foundations', {recursive:true});
  for (const [width, height] of [[390,844],[1440,900]]) {
    const page = await browser.newPage({viewport:{width,height}});
    await page.goto(root + 'foundations.html');
    for (const language of ['ru','en']) {
      const ru = language === 'ru';
      const selector = page.getByRole('button',{name:ru ? 'RU · Русский' : 'EN · English',exact:true});
      await selector.focus();
      await selector.press('Space');
      await page.getByRole('heading',{name:ru ? 'Бюджет за март 2027' : 'March 2027 budget'}).waitFor();
      assert.equal(await selector.getAttribute('aria-pressed'),'true');
      assert.equal(await selector.evaluate(el => document.activeElement === el && el.matches(':focus-visible')),true);
      const money = new Intl.NumberFormat(language,{style:'currency',currency:'RUB'});
      const [missing, zero] = await page.locator('section').all();
      const unknown = ru ? 'Неизвестно' : 'Unknown';
      assert.deepEqual(await missing.locator('dd').allTextContents(),[money.format(18000),money.format(16500),money.format(1500),unknown,unknown]);
      assert.deepEqual(await zero.locator('dd').allTextContents(),[money.format(18000),money.format(16500),money.format(1500),money.format(0),money.format(1500)]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
      await page.screenshot({path:'artifacts/foundations/' + language + '-' + width + '.png',fullPage:true});
    }
    await page.close();
  }
  const page = await browser.newPage();
  await page.route('**/api/v1/budget/income*', route => route.fulfill({
    headers:{'Content-Type':'application/json','X-CSRF-TOKEN':'synthetic'},body:JSON.stringify({
      period:'2027-03', currency:'RUB',incomeRecorded:true,actualIncome:'-9007199254740993.13'
    })
  }));
  await page.goto(root + 'index.html?lang=en');
  await page.getByTestId('actual-income').waitFor();
  assert.equal(await page.getByTestId('actual-income').innerText(), new Intl.NumberFormat('en',{style:'currency',currency:'RUB'}).format('-9007199254740993.13'));
  await page.close();
});
