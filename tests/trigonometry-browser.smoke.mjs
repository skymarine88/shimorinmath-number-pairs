import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';

const origin=process.env.TEST_ORIGIN || 'http://127.0.0.1:8765';
const root=origin+'/trigonometry/';
const screenshots='artifacts/trigonometry';
mkdirSync(screenshots,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const errors=[];
async function usePage(width,height,path){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(path+': '+e.message));
  const response=await page.goto(root+path,{waitUntil:'networkidle'});
  assert.ok(response?.ok(),path+' returned '+response?.status());
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(8, 17, 31)');
  await page.locator('.sm-theme').click();
  return page;
}
async function assertLight(page,canvasSelector=null){
  const style=await page.evaluate(()=>getComputedStyle(document.body).backgroundColor);
  assert.equal(style,'rgb(255, 255, 255)');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  assert.ok(overflow<=2,'Page has '+overflow+'px horizontal overflow');
  if(canvasSelector){
    const bg=await page.locator(canvasSelector).evaluate(el=>getComputedStyle(el).backgroundColor);
    assert.equal(bg,'rgb(251, 252, 253)');
  }
}
try{
  for(const size of [{width:1365,height:900,label:'desktop'},{width:390,height:844,label:'mobile'}]){
    const landing=await usePage(size.width,size.height,'');
    assert.equal(await landing.locator('a.trig-topic').count(),3);
    assert.ok(await landing.getByRole('heading',{name:'Тригонометрия',exact:true}).count());
    assert.equal(await landing.getByText('Разработчик:',{exact:false}).count(),0);
    await assertLight(landing);
    await landing.screenshot({path:screenshots+'/landing-'+size.label+'.png',fullPage:true});
    await landing.close();

    const circle=await usePage(size.width,size.height,'unit-circle.html');
    await assertLight(circle,'#cv');
    assert.equal(await circle.locator('.copyright').count(),0);
    await circle.locator('#btnModeMem').click();
    await circle.locator('#task').waitFor({state:'visible'});
    assert.ok((await circle.locator('#prompt').textContent())?.length>0);
    await circle.screenshot({path:screenshots+'/circle-'+size.label+'.png',fullPage:true});
    await circle.locator('[data-route="timed"]').click();
    assert.equal(await circle.locator('html').getAttribute('data-theme'),'light');
    assert.equal(await circle.locator('#start').isDisabled(),true);
    await circle.locator('#manual').fill('0.4');
    assert.equal(await circle.locator('#start').isDisabled(),true);
    await circle.locator('.sm-times button').first().click();
    assert.equal(await circle.locator('#manual').inputValue(),'3');
    await circle.locator('#start').click();
    assert.match(await circle.locator('#clock').innerText(),/^[0-9]+:[0-9]{2}$/);
    await circle.screenshot({path:screenshots+'/exam-'+size.label+'.png',fullPage:true});
    circle.once('dialog',d=>d.accept());
    await circle.locator('#finish').click();
    assert.match(await circle.locator('#report').innerText(),/Нет сданных ответов/);
    assert.ok(await circle.locator('#report .sm-track').count()>=2);
    assert.equal(await circle.locator('#report .speed strong').first().innerText(),'—');
    await circle.reload();
    assert.ok(await circle.locator('#setup .sm-track').count()>=2);
    await circle.close();

    const reduction=await usePage(size.width,size.height,'reduction.html');
    await assertLight(reduction,'.svgwrap svg');
    assert.equal(await reduction.getByText('Разработчик:',{exact:false}).count(),0);
    assert.equal(await reduction.locator('.confetti').count(),0);
    assert.ok((await reduction.locator('#formula').textContent())?.length>1);
    await reduction.screenshot({path:screenshots+'/reduction-'+size.label+'.png',fullPage:true});
    await reduction.locator('#theoryBtn').click();
    assert.equal(await reduction.locator('#theoryOverlay').getAttribute('aria-hidden'),'false');
    await reduction.locator('#closeTheory').click();
    // Final answers must be in the right-side "4) Итог" card, not below the circle.
    const finalCard=reduction.locator('.stepsCard .final-step');
    const answers=finalCard.locator('#finalBtns .finalBtn');
    assert.equal(await answers.count(),8,'Expected 8 final answers inside step 4');
    assert.equal(await reduction.locator('#trainCard #finalBtns').count(),0);
    assert.match(await finalCard.locator('#finalHint').textContent(),/итоговый результат/);
    assert.equal(await answers.first().isDisabled(),true,'Learning mode must gate step 4');

    await reduction.locator('#settingsBtn').click();
    for(const id of ['needKT','needQ','needSign'])await reduction.locator('#'+id).uncheck();
    await reduction.locator('#closeSettings').click();
    assert.equal(await answers.first().isEnabled(),true);
    await answers.first().click();
    const counts=await reduction.locator('#ok, #bad').allTextContents();
    assert.equal(counts.reduce((sum,n)=>sum+Number(n),0),1);
    await assertLight(reduction,'.svgwrap svg');
    await reduction.screenshot({path:screenshots+'/reduction-answers-'+size.label+'.png',fullPage:true});
    await reduction.locator('[data-route="free"]').click();
    await reduction.locator('#skills input[value="steps"]').check();
    await reduction.locator('#skills input[value="final"]').uncheck();
    await reduction.locator('#start').click();
    await reduction.locator('[data-stage="kt"]').first().click();
    reduction.once('dialog',d=>d.accept());
    await reduction.locator('#finish').click();
    const result=await reduction.locator('#report').innerText();
    assert.match(result,/Контрольная точка: [01]\/1 с первой попытки/);
    assert.doesNotMatch(result,/Четверть: [01]\/10 с первой попытки/);
    await reduction.close();
  }
  assert.deepEqual(errors,[],'Uncaught browser exceptions');
  console.log('Trigonometry UI smoke: navigation, modes, timers, light canvases, mobile layouts PASS');
} finally {
  await browser.close();
}
