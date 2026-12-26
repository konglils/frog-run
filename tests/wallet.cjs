// Exercise the game script in a browser, with a real storage origin and no network.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');

const html = readFileSync(process.env.GAME_HTML || join(__dirname, '../dist/index.html'), 'utf8');
const boot = 'updateSpeaker();resize();requestAnimationFrame(frame);';
assert(html.includes(boot));
const testPage = html.replace(boot, `
  muted=true;updateSpeaker();resize();
  window.probe={
    state:()=>[balance,rings,points,shield,mode,unsaved],
    start(){start();enterCourse()},
    pick(n){
      for(let i=0;i<n;i++){
        const b={kind:'bell',x:startX(),h:17};
        collect(b);collect(b); // duplicate contact must not pay twice
      }
    },
    step(t){for(let i=0;i<t&&mode!=='over';i++)step(1/120)},
    tool(kind){takeTool({kind,x:startX(),h:92})},
    hit(){hitObstacle({kind:'dog',x:startX(),h:0,size:2.04})},
    pause,resume,home
  };
`);
(async()=>{
  const browser = await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
  });
  try{
    const errors=[];
    const ctx=await browser.newContext();
    ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
    const url='http://frog.test/';
    await ctx.route(url, route=>route.fulfill({contentType:'text/html; charset=utf-8',body:testPage}));
    const first=await ctx.newPage(), second=await ctx.newPage();
    await first.goto(url);
    const state=()=>first.evaluate(()=>probe.state());
    await first.evaluate(()=>{localStorage.ddBest=91});
    await first.reload();
    await first.evaluate(()=>{probe.start();probe.pick(16)});
    assert.deepEqual(await state(),[16,16,0,false,'run',0]);
    await first.reload();
    assert.equal((await state())[0],16);
    assert.equal(await first.evaluate(()=>localStorage.ddBest),'91');
    await second.goto(url);
    await first.evaluate(()=>{probe.start();probe.pick(16);probe.pause()});
    assert.deepEqual(await state(),[32,16,0,false,'pause',0]);
    await second.waitForFunction(()=>probe.state()[0]===32);
    await second.evaluate(()=>{probe.start();probe.step(150)});
    // Actual first two ground pickups. Only elapsed time contributes points.
    await first.waitForFunction(()=>probe.state()[0]===34);
    assert.deepEqual(await second.evaluate(()=>probe.state().slice(0,2)),[34,2]);
    assert(Math.abs(await second.evaluate(()=>probe.state()[2])-6.25)<1e-6);
    await second.close();
    await first.evaluate(()=>{probe.resume();probe.tool('phone');probe.tool('umbrella');probe.pick(3)});
    assert.deepEqual(await state(),[37,19,60,false,'run',0]);
    await first.evaluate(()=>{probe.tool('id');probe.pick(16)});
    assert.deepEqual(await state(),[53,35,190,true,'run',0]);
    await first.evaluate(()=>{probe.hit();probe.pick(16)});
    assert.deepEqual(await state(),[69,51,190,false,'run',0]);
    await first.evaluate(()=>{probe.hit();probe.step(230)});
    assert.deepEqual(await state(),[69,51,190,false,'over',0]);
    await first.evaluate(()=>{probe.start();probe.pick(1);probe.home();probe.start()});
    assert.deepEqual(await state(),[70,0,0,false,'run',0]);
    assert.equal(await first.evaluate(()=>localStorage.getItem('ddBells')),'70');
    // Quota errors retain money in the tab. A subsequent write flushes it once.
    await first.evaluate(()=>{
      window.restore=Storage.prototype.setItem;
      Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};
      probe.pick(3);probe.start()
    });
    assert.deepEqual(await state(),[73,0,0,false,'run',3]);
    await first.evaluate(()=>{Storage.prototype.setItem=window.restore;probe.pick(1)});
    assert.deepEqual(await state(),[74,1,0,false,'run',0]);
    assert.equal(await first.evaluate(()=>localStorage.ddBells),'74');
    await first.evaluate(()=>{localStorage.ddBells='not-a-number'});
    await first.reload();
    await first.evaluate(()=>{probe.start();probe.pick(1)});
    assert.deepEqual(await state(),[1,1,0,false,'run',0]);
    assert.deepEqual(errors,[]);
    console.log('Wallet, scoring, restarts, storage recovery, two tabs and ID-only shield passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
