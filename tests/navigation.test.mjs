import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer as createBackend} from 'node:http';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';

test('the development proxy forwards server screens and their assets while Vite serves the monthly app', async t => {
  const backend = createBackend((request, response) => response.end(request.url));
  await new Promise(resolve => backend.listen(0, '127.0.0.1', resolve));
  t.after(() => backend.close());
  const previous = process.env.BUDGET_API_ORIGIN;
  process.env.BUDGET_API_ORIGIN = 'http://127.0.0.1:' + backend.address().port;
  t.after(() => {
    if (previous === undefined) delete process.env.BUDGET_API_ORIGIN;
    else process.env.BUDGET_API_ORIGIN = previous;
  });
  const server = await createServer({base:'/budget-app/', server:{host:'127.0.0.1',port:0}, logLevel:'error'});
  await server.listen();
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  for (const path of ['/', '/login', '/logout', '/investments', '/investments/2027-03', '/fire',
    '/years/2027', '/settings', '/history', '/history/2027-02',
    '/profile', '/exchange-rates', '/months/2027-03?edit=true', '/budget.css', '/money.js',
    '/fire-projection.js', '/vendor/decimal-light-2.5.1.min.js', '/budget-app/assets/main-example.js']) {
    assert.equal(await (await fetch(origin + path)).text(), path);
  }
  assert.match(await (await fetch(origin + '/budget-app/index.html')).text(), /src\/main\.tsx/);
});

async function openBudget(t) {
  const server = await createServer({
    base:'/budget-app/', server:{host:'127.0.0.1',port:0}, logLevel:'error',
    plugins:[{name:'server-pages', configureServer(vite) {
      vite.middlewares.use('/investments', (_req, res) => {
        res.setHeader('Content-Type','text/html');
        res.end('<html lang="en"><div id="screen" data-page="investments" data-investments="/investments"><main>Investments</main></div></html>');
      });
      vite.middlewares.use('/history/2026-12', (_req, res) => {
        res.setHeader('Content-Type','text/html');
        res.end(`
          <html lang="en"><title>History</title>
          <div id="screen" data-page="history" data-month="/" data-year="/years/2026"
               data-history="/history/2026-12" data-investments="/investments"><main>December 2026</main></div></html>`);
      });
    }}]
  });
  await server.listen();
  t.after(() => server.close());
  const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {channel:'chrome'});
  t.after(() => browser.close());
  const page = await browser.newPage();
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/budget-app/index.html';
  await page.route('**/api/v1/budget/income*', route => {
    const period = new URL(route.request().url()).searchParams.get('month') ?? '2027-03';
    return route.fulfill({
      headers:{'X-CSRF-TOKEN':'synthetic', 'Content-Language':'ru', 'X-Budget-History-Period':period === '2027-03' ? '2027-02' : period},
      json:{period,currency:'RUB',incomeRecorded:false,actualIncome:null}
    });
  });
  await page.route('**/api/v1/budget/categories*', route => route.fulfill({
    json:{period:new URL(route.request().url()).searchParams.get('month'), currency:'RUB', categories:[]}
  }));
  await page.route('**/language', route => route.fulfill({status:303,headers:{Location:'/history/2026-12'}}));
  await page.route('**/budget.css', route => route.fulfill({contentType:'text/css',body:''}));
  await page.goto(url);
  await page.getByTestId('actual-income').waitFor();
  return page;
}

test('Budget uses the selected period, server history target and language without replacing the React header', async t => {
  const page = await openBudget(t);
  const links = page.locator('.budget-sections a');
  await links.first().waitFor();
  assert.deepEqual(await links.evaluateAll(items => items.map(a => a.pathname)),
    ['/months/2027-03','/years/2027','/settings','/history/2027-02']);
  await page.locator('input[type=month]').fill('2026-12');
  await page.locator('a[href="/history/2026-12"]').waitFor();
  await page.getByRole('button',{name:'EN · English'}).click();
  await page.reload();
  await links.first().waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('nav [aria-current=location]').innerText(),'Budget');
  assert.equal(await page.locator('nav [aria-current=page]').innerText(),'Month');
  assert.deepEqual(await links.evaluateAll(items => items.map(a => a.pathname)),
    ['/months/2026-12','/years/2026','/settings','/history/2026-12']);
  const header = await page.locator('header').elementHandle();
  const request = page.waitForRequest('**/language');
  await page.getByRole('link',{name:'Enter past months'}).press('Enter');
  assert.deepEqual((await request).postDataJSON(), {_csrf:'synthetic',language:'en',screen:'/history/2026-12'});
  await page.waitForURL('**/history/2026-12');
  assert.equal(await page.locator('main').innerText(),'December 2026');
  assert.equal(await page.locator('nav [aria-current=page]').innerText(),'Enter past months');
  assert.ok(await header.evaluate(el => el === document.querySelector('header')));
  await page.goBack();
  await page.getByTestId('actual-income').waitFor();
  assert.equal(await page.locator('input[type=month]').inputValue(),'2026-12');
  assert.ok(await header.evaluate(el => el === document.querySelector('header')));
});

test('a pending month keeps the latest language selection in the view and URL', async t => {
  const page = await openBudget(t);
  for (const [month, language] of [['2026-12','en'], ['2026-11','ru']]) {
    const delayed = Promise.withResolvers();
    await page.route('**/api/v1/budget/income*', route => delayed.resolve(route), {times:1});
    await page.locator('input[type=month]').fill(month);
    const route = await delayed.promise;
    await page.locator(`button[lang="${language}"]`).click();
    assert.equal(await page.locator('html').getAttribute('lang'),language);
    await route.fallback();

    await page.locator(`a[href="/months/${month}"]`).waitFor();
    const params = new URL(page.url()).searchParams;
    assert.equal(params.get('month'),month);
    assert.equal(params.get('lang'),language);
    assert.equal(await page.locator('html').getAttribute('lang'),language);
    assert.equal(await page.locator('button[aria-pressed=true]').getAttribute('lang'),language);
  }
});

test('switching language during a server visit keeps both the destination and the new language', async t => {
  const page = await openBudget(t);
  const delayed = Promise.withResolvers();
  await page.route('**/investments', route => delayed.resolve(route), {times:1});
  await page.route('**/language', route => route.fulfill({status:303,headers:{Location:'/investments'}}));
  await page.getByRole('link',{name:'Инвестиции'}).click();
  const route = await delayed.promise;
  await page.locator('button[lang=en]').click();
  await route.fulfill({contentType:'text/html',body:`
    <html lang="ru"><div id="screen" data-page="investments" data-investments="/investments">
      <main>Инвестиции</main></div></html>`});
  await page.locator('#screen[data-page=investments]').waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('main').innerText(),'Investments');
  assert.equal(await page.locator('nav [aria-current=page]').innerText(),'Investments');
  assert.equal(new URL(page.url()).pathname,'/investments');
});

async function backToPendingInvestments(t) {
  const page = await openBudget(t);
  for (const section of ['investments','fire']) {
    await page.route('**/' + section, route => route.fulfill({contentType:'text/html',body:`
      <html lang="ru"><div id="screen" data-page="${section}" data-investments="/investments">
        <form action="/language" hidden>
          <input name="screen" value="/${section}"><input name="_csrf" value="synthetic">
        </form>
        <main>${section}</main></div></html>`}));
    await page.locator(`nav a[href^="/${section}"]`).click();
    await page.locator(`#screen[data-page="${section}"]`).waitFor();
  }
  const fire = page.url();
  const delayed = Promise.withResolvers();
  await page.route('**/investments', route => delayed.resolve(route), {times:1});
  await page.goBack();
  return {page, fire, route:await delayed.promise};
}

test('clicking the pending Back destination keeps Investments and the Forward entry', async t => {
  const {page,fire,route} = await backToPendingInvestments(t);
  const investments = page.url();
  await page.getByRole('link',{name:'Инвестиции'}).click();
  await route.fallback();
  await page.locator('#screen[data-page=investments]').waitFor();
  assert.equal(page.url(),investments);
  assert.equal(await page.locator('nav [aria-current=page]').innerText(),'Инвестиции');
  await page.goForward();
  await page.locator('#screen[data-page=fire]').waitFor();
  assert.equal(page.url(),fire);
});

test('switching language during Back posts the history destination instead of the visible form', async t => {
  const {page,fire,route} = await backToPendingInvestments(t);
  const investments = page.url();
  await page.route('**/language', post => post.fulfill({
    status:303,headers:{Location:post.request().postDataJSON().screen}
  }));
  const request = page.waitForRequest('**/language');
  await page.locator('button[lang=en]').click();
  await route.fallback();
  assert.deepEqual((await request).postDataJSON(),{language:'en',screen:'/investments',_csrf:'synthetic'});
  await page.locator('html[lang=en] #screen[data-page=investments]').waitFor();
  assert.equal(page.url(),investments);
  await page.goForward();
  await page.locator('#screen[data-page=fire]').waitFor();
  assert.equal(page.url(),fire);
});

test('Forward keeps FIRE when Back to Investments is still loading', async t => {
  const {page,fire,route} = await backToPendingInvestments(t);
  const cancelled = page.waitForEvent('requestfailed', req => req === route.request());
  await page.goForward();
  await route.fallback();
  await Promise.race([cancelled, page.locator('#screen[data-page="investments"]').waitFor()]);
  assert.equal(page.url(),fire);
  assert.equal(await page.locator('main').innerText(),'fire');
  assert.equal(await page.locator('nav [aria-current=page]').innerText(),'FIRE');
});
