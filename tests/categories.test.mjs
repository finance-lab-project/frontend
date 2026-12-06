import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
import {compareBaseline} from './visual-baseline.mjs';
const axe = require.resolve('axe-core/axe.min.js');

test('the monthly page renders real API contract states with accessible desktop and phone layouts', async t => {
  const server = await createServer({base:'/budget-app/', server:{host:'127.0.0.1',port:0}, logLevel:'error'});
  await server.listen();
  t.after(() => server.close());
  const root = 'http://127.0.0.1:' + server.httpServer.address().port + '/budget-app/index.html?month=2027-03&lang=';
  const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {channel:'chrome'});
  t.after(() => browser.close());
  await mkdir('artifacts/categories',{recursive:true});
  for (const [width,height] of [[390,844],[1440,900]]) {
    for (const language of ['en','ru']) {
      const page = await browser.newPage({viewport:{width,height},locale:language === 'ru' ? 'ru-RU' : 'en-US',colorScheme:'light',reducedMotion:'reduce'});
      await page.route('**/api/v1/budget/income*', route => route.fulfill({headers:{'Content-Type':'application/json','X-CSRF-TOKEN':'synthetic'},json:{period:'2027-03',currency:'RUB',incomeRecorded:true,actualIncome:'50000.00'}}));
      let shouldFail = true;
      await page.route('**/api/v1/budget/categories*', route => {
        if (shouldFail) return route.fulfill({status:503});
        const row = {code:'grocery',name:language === 'ru' ? 'Продукты' : 'Groceries',planned:'18000.00',spent:'16500.00',monthlyRemainder:'1500.00'};
        return route.fulfill({json:{period:'2027-03',currency:'RUB',categories:[
          {...row,incomingCarryover:null,available:null},
          {...row,code:'grocery-zero',name:language === 'ru' ? 'Продукты (нулевой перенос)' : 'Groceries (recorded zero)',incomingCarryover:'0.00',available:'1500.00'}
        ]}});
      });
      await page.goto(root + language);
      const retry = page.getByRole('button',{name:language === 'en' ? 'Retry' : 'Повторить'});
      await retry.waitFor();
      shouldFail = false;
      await retry.click();
      const cards = page.locator('.category-card');
      await cards.nth(1).waitFor();
      const fmt = new Intl.NumberFormat(language,{style:'currency',currency:'RUB'});
      const available = '[data-field="available"] dd';
      const remainder = '[data-field="monthlyRemainder"] dd';
      assert.equal(await cards.nth(0).locator(available).innerText(),language === 'en' ? 'Unknown' : 'Неизвестно');
      assert.equal(await cards.nth(1).locator(available).innerText(),fmt.format(1500));
      for (const row of await cards.all()) assert.equal(await row.locator(remainder).innerText(),fmt.format(1500));
      async function layoutPasses() {
        return page.evaluate(() => {
          const card = document.querySelector('.category-card'), fields = [...card.querySelectorAll('dl > div')];
          const bounds = fields.map(el => el.getBoundingClientRect());
          const responsive = innerWidth < 1024 ? bounds.every((r,i) => i === 0 || r.top >= bounds[i-1].bottom) : bounds.every(r => r.top === bounds[0].top);
          const strong = getComputedStyle(card.querySelector('[data-field="available"] dd'));
          const standard = getComputedStyle(card.querySelector('[data-field="monthlyRemainder"] dd'));
          return responsive && document.documentElement.scrollWidth <= innerWidth && parseFloat(strong.fontSize) > parseFloat(standard.fontSize);
        });
      }
      assert.equal(await layoutPasses(),true);
      const regression = await page.addStyleTag({content:'.category-card [data-field="available"] dd {font-size: 0.8rem;}'});
      assert.equal(await layoutPasses(),false,'guard must reject a deliberately weakened availability field');
      await regression.evaluate(el => el.remove());
      await page.addScriptTag({path:axe});
      const issues = await page.evaluate(async () => (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>v.id));
      assert.deepEqual(issues,[]);
      const name = language + '-' + width;
      const actual = await page.screenshot({path:'artifacts/categories/' + name + '.png',fullPage:true,animations:'disabled'});
      const comparison = await compareBaseline(page,actual,name);
      assert.equal(comparison.pass,true,JSON.stringify(comparison));
      if (language === 'en' && width === 390) {
        const defect = await page.addStyleTag({content:'.category-card {background: black;}'});
        const broken = await page.screenshot({fullPage:true});
        assert.equal((await compareBaseline(page,broken,name)).pass,false,'visual comparison must reject a changed surface');
        await defect.evaluate(el => el.remove());
      }
      await page.close();
    }
  }
});
