import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const dir='artifacts/exponential';
await mkdir(dir,{recursive:true});
try {
  for (const [width,height] of [[1366,900],[390,844],[320,640]]) {
    const mobile=width<700, errors=[];
    const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
    p.setDefaultTimeout(4500);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const snap=async name=>{
      await p.screenshot({path:dir+'/'+width+'-'+name+'.png',fullPage:true});
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name);
    };
    const checkGraph=async container=>{
      const palette=await p.locator(container).evaluate(el=>{
        const style=selector=>getComputedStyle(el.querySelector(selector));
        return {
          background:getComputedStyle(el).backgroundColor,
          curve:style('.curve').stroke, grid:style('.grid').stroke,
          axes:style('.axes').stroke, arrows:style('.arrows').fill,
          labels:style('.labels text').fill, points:style('.points circle').fill
        };
      });
      assert.deepEqual(palette,{
        background:'rgb(255, 255, 255)',
        curve:'rgb(205, 84, 72)', grid:'rgb(226, 229, 233)',
        axes:'rgb(130, 137, 149)', arrows:'rgb(130, 137, 149)',
        labels:'rgb(67, 75, 85)', points:'rgb(43, 48, 56)'
      },container);
    };
    const checkTheme=async theme=>{
      assert.equal(await p.getAttribute('html','data-theme'),theme);
      const mark=p.locator('footer .shimorin-wordmark');
      assert.equal(await mark.textContent(),'SHIMORINMATH');
      assert.deepEqual(await mark.locator('span').evaluateAll(parts=>parts.map(el=>getComputedStyle(el).color)),
        [theme==='light'?'rgb(17, 24, 39)':'rgb(248, 250, 252)','rgb(224, 99, 87)']);
      await checkGraph('.plot');
      await p.click('#expand');
      await p.waitForSelector('dialog[open] .curve');
      await checkGraph('dialog.large');
      await snap(theme+'-expanded');
      await p.press('#close','Escape');
    };
    await p.goto('http://127.0.0.1:8765/trainers/');
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
    await p.click('.sm-theme');
    assert.equal(await p.getAttribute('html','data-theme'),'light');
    await p.click('a[href="../exponential-function/"]');
    await p.waitForSelector('#graph svg');
    await snap('mixed');
    await p.click('[data-mode=book]');
    await snap('book');
    await checkTheme('light');
    for(const [i,v] of ['27','25','32','4','18','125','−3'].entries()){
      if (i===0) {
        await p.fill('#answer','1/0');
        await p.press('#answer','Enter');
        assert.equal(await p.textContent('#incorrectCount'),'0');
        await p.fill('#answer','');
      }
      if(mobile){
        await p.tap('#answer');
        await p.waitForSelector('#keys');
        for (const digit of v) await p.locator('#keys').getByText(digit,{exact:true}).tap();
        await p.tap('#submit');
      } else {
        await p.fill('#answer',v);
        await p.press('#answer','Enter');
      }
      assert.equal(await p.textContent('#correctCount'),String(i+1));
      await p.click('#solution');
      assert.ok((await p.textContent('#detail')).includes('Ответ — '+v+'.'));
      assert.equal(await p.locator('#detail').evaluate(el=>el.scrollWidth <= el.clientWidth+1),true,'solution '+i);
      if(i===2)await snap('steps');
      await p.click('#submit');
    }
    assert.match(await p.innerText('#summary'),/7 из 7/);
    await p.click('#repeat');
    await p.click('[data-mode=type]');
    await p.click('[data-kind=vertical]');
    await p.click('[data-ask=inverse]');
    assert.ok(p.url().endsWith('#vertical-inverse'));
    await p.click('#theme');
    await snap('dark');
    await checkTheme('dark');
    await p.fill('#answer','99999');
    await p.click('#submit');
    await p.reload();
    await p.waitForSelector('#graph svg');
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
    assert.equal(await p.textContent('#incorrectCount'),'1');
    await p.click('#reset');await p.click('#confirm');
    assert.equal(await p.textContent('#incorrectCount'),'0');
    await p.click('#submit');await p.click('#hint');await p.click('#solution');
    assert.equal(await p.textContent('#correctCount'),'0');
    await p.click('#expand');await p.waitForSelector('dialog svg');await p.press('#close','Escape');
    await p.click('#history');assert.equal(await p.locator('tbody tr').count(),9);await p.click('#close');
    await p.click('.back');
    assert.match(p.url(),/trainers\/$/);
    await p.goto('http://127.0.0.1:8765/exponential-function/#book');
    await p.waitForSelector('[data-mode="book"][aria-pressed="true"]');
    await p.goto('http://127.0.0.1:8765/exponential-function/#horizontal-inverse');
    await p.waitForSelector('[data-kind="horizontal"][aria-pressed="true"]');
    await p.waitForSelector('[data-ask="inverse"][aria-pressed="true"]');
    assert.deepEqual(errors,[]);
    console.log(width,'OK');
    await p.close();
  }
} finally {await browser.close()}
