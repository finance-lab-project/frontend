import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright-core';

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
async function checkNavigation(browser, baseUrl, width, height, language) {
  const phone = width === 390, ru = language === 'ru';
  const story = (ru ? 'russian' : 'english') + (phone ? '-phone' : '-desktop');
  const page = await browser.newPage({viewport:{width,height}, hasTouch:phone, locale:language, reducedMotion:'reduce'});
  const peers = ru ? ['Бюджет','Инвестиции','FIRE'] : ['Budget','Investments','FIRE'];
  const sections = ru ? ['Месяц','Итоги года','Настройки бюджета','Ввод истории за прошлые месяцы']
    : ['Month','Year summary','Budget settings','Enter past months'];
  const paths = ['/months/2027-03','/years/2027','/settings','/history/2027-02'];
  const link = name => page.getByRole('link',{name,exact:true});
  const current = page.locator('nav [aria-current="page"]');
  const capture = state => page.screenshot({path:`artifacts/navigation/${language}-${width}-${state}.png`,fullPage:true});

  await page.goto(baseUrl + 'storybook/iframe.html?id=shell-navigation--' + story + '&viewMode=story');
  await page.getByRole('heading',{name:ru ? 'Продукты' : 'Groceries'}).waitFor();
  assert.equal(await page.locator('button[aria-pressed=true]').innerText(),language.toUpperCase());
  assert.deepEqual(await page.locator('nav a').evaluateAll(links => links.map(a => a.getAttribute('href'))),
    [paths[0],'/investments','/fire',...paths]);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll('nav a, header button')].every(el =>
      el.offsetWidth >= 44 && el.offsetHeight >= 44 && el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)));
  await page.addScriptTag({path:axe});
  const violations = await page.evaluate(async () => (await window.axe.run(document,{
    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
  })).violations.map(v => v.id));
  assert.deepEqual(violations,[]);

  for (const label of ['RU','EN',...peers,...sections]) {
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus-visible');
    assert.equal(await focused.textContent(),label);
    assert.ok(await focused.evaluate(el => parseFloat(getComputedStyle(el).outlineWidth) >= 2));
    if (label === peers[1]) {
      assert.equal(await link(peers[0]).getAttribute('aria-current'),'location');
      assert.equal(await current.textContent(),sections[0]);
      await capture('focus');
    }
    if (sections.includes(label)) {
      await page.keyboard.press('Enter');
      assert.equal(await current.textContent(),label);
      assert.equal(await link(peers[0]).getAttribute('href'),paths[sections.indexOf(label)]);
    }
  }
  await capture('history');
  const activate = target => phone ? target.tap() : target.press('Enter');
  for (const peer of peers.slice(1)) {
    await activate(link(peer));
    assert.equal(await page.getByRole('navigation').count(),1);
    assert.equal(await current.textContent(),peer);
    assert.equal(await page.getByRole('heading',{level:1}).innerText(),peer);
    assert.equal(await page.locator('main code').innerText(),await link(peer).getAttribute('href'));
    assert.equal(await link(peers[0]).getAttribute('href'),paths[3]);
  }
  await activate(page.getByRole('button',{name:ru ? 'EN · English' : 'RU · Русский'}));
  assert.equal(await current.textContent(),'FIRE');
  await activate(link(ru ? 'Budget' : 'Бюджет'));
  assert.equal(await current.getAttribute('href'),paths[3]);
  assert.equal(await current.textContent(),ru ? 'Enter past months' : 'Ввод истории за прошлые месяцы');
  assert.equal(await page.locator('main code').innerText(),paths[3]);
  await activate(page.getByRole('button',{name:ru ? 'RU · Русский' : 'EN · English'}));
  assert.equal(await current.textContent(),sections[3]);
  assert.equal(await current.getAttribute('href'),paths[3]);
  await page.close();
}

const base = resolve('public-gallery');
const mime = {'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server = createServer(async (request,response) => {
  const pathname = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
  if (!pathname.startsWith('/frontend/')) {response.writeHead(404).end();return;}
  let file = resolve(base, '.' + pathname.slice('/frontend'.length));
  if (file !== base && !file.startsWith(base + sep)) {response.writeHead(404).end();return;}
  try {
    if ((await stat(file)).isDirectory()) file = resolve(file,'index.html');
    response.setHeader('Content-Type',mime[extname(file)] ?? 'application/octet-stream');
    response.end(await readFile(file));
  } catch {response.writeHead(404).end();}
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {channel:'chrome'});
try {
  const baseUrl = 'http://127.0.0.1:' + server.address().port + '/frontend/';
  for (const [width,height] of [[390,844],[1440,900]]) {
    const page = await browser.newPage({viewport:{width,height}});
    await page.goto(baseUrl);
    assert.match(await page.locator('code').innerText(),/^[0-9a-f]{40}$/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
    await page.getByRole('link',{name:'Open the Budget example'}).click();
    await page.getByRole('heading',{name:'March 2027 budget'}).waitFor();
    await page.goto(baseUrl + 'preview/settings.html?lang=ru');
    await page.getByRole('button',{name:'Настройки',exact:true}).click();
    await page.getByRole('radio',{name:'Компактная'}).waitFor();
    await page.goto(baseUrl + 'storybook/iframe.html?id=budget-monthly-category--recorded-zero&viewMode=story');
    await page.getByRole('heading',{name:'Groceries'}).waitFor();
    await page.getByRole('button',{name:'Русский'}).click();
    await page.getByRole('heading',{name:'Продукты'}).waitFor();
    await page.close();
    for (const language of ['ru','en']) await checkNavigation(browser, baseUrl, width, height, language);
  }
} finally {await browser.close(); await new Promise(resolve => server.close(resolve));}
