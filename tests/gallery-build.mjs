import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright-core';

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
  }
} finally {await browser.close(); await new Promise(resolve => server.close(resolve));}
