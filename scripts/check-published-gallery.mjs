import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright-core';

const base = 'https://finance-lab-project.github.io/frontend/';
const revision = process.env.GITHUB_SHA;
if (!/^[0-9a-f]{40}$/.test(revision ?? '')) throw new Error('Missing expected deployment revision');
const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {channel:'chrome'});
try {
  let latest;
  for (let attempt=0;attempt<12;attempt++) {
    const ctx = await browser.newContext({viewport:{width:390,height:844}});
    try {
      const page = await ctx.newPage();
      const home = await page.goto(base+'?revision='+revision,{timeout:15000});
      assert.equal(home?.status(),200);
      assert.equal(await page.locator('code').innerText({timeout:5000}),revision);
      await page.getByRole('link',{name:'Open the Budget example'}).click();
      await page.getByRole('heading',{name:'March 2027 budget'}).waitFor({timeout:5000});
      await page.goto(base+'storybook/iframe.html?id=budget-monthly-category--recorded-zero&viewMode=story',{timeout:15000});
      await page.getByRole('heading',{name:'Groceries'}).waitFor({timeout:5000});
      await page.goto(base+'preview/settings.html?lang=ru',{timeout:15000});
      await page.getByRole('button',{name:'Настройки',exact:true}).click({timeout:5000});
      await page.getByRole('radio',{name:'Компактная'}).waitFor({timeout:5000});
      console.log('Anonymous public index, Budget example, Storybook and Settings passed at '+revision);
      latest=null;break;
    } catch (error) {latest=error;await delay(5000);}
    finally {await ctx.close();}
  }
  if (latest) throw latest;
} finally {await browser.close();}
