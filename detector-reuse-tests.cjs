const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('node:fs').readFileSync(require.resolve('./detector.js'),'utf8');

function setup(t){
  t.mock.timers.enable({apis:['setTimeout','Date']});
  const created=[];
  class Worker {
    constructor(){created.push(this);}
    postMessage({id,backend}){
      queueMicrotask(()=>this.onmessage({data:{id,result:{backend:backend==='auto'?'webgpu':backend,debug:{startupMs:800}}}}));
    }
    terminate(){this.terminated=true;}
  }
  const context={Worker,chrome:{runtime:{getURL:s=>s}},Date,setTimeout,clearTimeout};
  vm.runInNewContext(source,context);
  return {created,d:context.ComicDetector};
}

test('reuse the matching GPU pool without reporting stale startup metrics',async t=>{
  const {created,d}=setup(t);
  const start=()=>d.start(1,'auto',true,{gpuParallel:2,precision:'fp32',remaining:Infinity});
  assert.equal(await start(),2);
  assert.equal(d.startupDebug[0].startupMs,800);
  await d.keepWarm();t.mock.timers.tick(290000);
  assert.equal(await start(),2);
  assert.equal(d.reused,true);
  assert.equal(d.startupDebug.length,0);
  t.mock.timers.tick(20000);
  assert.equal(d.size,2);
  assert.equal(created.length,2);
  await d.close();assert(created.every(w=>w.terminated));
});

test('idle CPU workers expire even if a cached episode needs no inference',async t=>{
  const {created,d}=setup(t);
  await d.start(1);await d.keepWarm();t.mock.timers.tick(299999);
  await d.keepWarm();assert.equal(d.size,1);
  t.mock.timers.tick(1);assert.equal(d.size,0);
  assert(created[0].terminated);
  await d.start(1);assert.equal(d.reused,false);await d.close();
});

test('changing idle duration uses elapsed time, not time since the edit',async t=>{
  const {d}=setup(t);
  await d.start(1);await d.keepWarm();
  t.mock.timers.tick(240000);d.setIdleMinutes(15);
  t.mock.timers.tick(659999);assert.equal(d.size,1);
  t.mock.timers.tick(1);assert.equal(d.size,0);
  await d.start(1);await d.keepWarm();
  t.mock.timers.tick(61000);d.setIdleMinutes(1);
  assert.equal(d.size,0);
});

test('disable retention without interrupting active detection',async t=>{
  const {d}=setup(t);
  await d.start(1);d.setIdleMinutes(0);assert.equal(d.size,1);
  await d.keepWarm();assert.equal(d.size,0);
  d.setIdleMinutes(60);await d.start(1);await d.keepWarm();
  d.setIdleMinutes(0);assert.equal(d.size,0);
});

test('invalid preferences restore the five-minute default',async t=>{
  const {d}=setup(t);
  d.setIdleMinutes(60);d.setIdleMinutes(-1);
  await d.start(1);await d.keepWarm();
  t.mock.timers.tick(299999);assert.equal(d.size,1);
  t.mock.timers.tick(1);assert.equal(d.size,0);
});

test('settings changes and worker errors invalidate an idle pool',async t=>{
  const {created,d}=setup(t);
  await d.start(1);await d.keepWarm();
  await d.start(1,'wasm',false,{threads:2});assert(created[0].terminated);
  await d.keepWarm();created[1].onerror({message:'lost'});
  await d.start(1,'wasm',false,{threads:2});assert.equal(created.length,3);
  assert.equal(d.reused,false);await d.close();
});
