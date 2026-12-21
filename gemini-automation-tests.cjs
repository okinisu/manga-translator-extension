const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');
const automation = require('./automation.js');
const script = readFileSync(resolve(__dirname, './chat.js'), 'utf8');

function mockGemini({withFile = true, warningAfterAttach = false, ready = false, resumeReply = false} = {}) {
  const ui = new Map(), dispatched = [], calls = [];
  const input = {innerText: 'test prompt', focus() {}, dispatchEvent(e) {dispatched.push(e.type);}};
  const fileInput = {isConnected:true, disabled:false, getAttribute:()=>null, hasAttribute:()=>false, dispatchEvent(e) {dispatched.push(e.type);}};
  const scope = {querySelectorAll(selector) {return selector === 'input[type="file"]' && withFile ? [fileInput] : [];}};
  const job = {id:'test', type:'collage', image:'data:image/png;base64,eA=='};
  let now = 0, first = true, wakes = 0;
  if(resumeReply)job.automation={phase:'sent'};
  vm.runInNewContext(script, {
    MangaCore:{prompt:()=>input.innerText}, MangaAutomation:resumeReply?{...automation,waitForDOMChange:async()=>{wakes++;assert(wakes<=2);}}:automation,
    MangaCollage:{streamResponse:()=>null,parsePartial:()=>({})},
    MangaAIDOM:{name:'Gemini', editor:()=>input, scope:()=>scope,
      sendButton:()=>ready&&{getAttribute:()=>null}, streaming:()=>resumeReply&&wakes===1,
      attachments:()=>ready&&dispatched.includes('change')?[{tagName:'IMG',complete:true,naturalWidth:1}]:[],
      messages:role=>!resumeReply||wakes===0?[]:role==='user'?[{textContent:job.id}]:[{querySelectorAll:()=>[],innerText:'valid reply'}]},
    document:{createElement:()=>({style:{}, attachShadow:()=>({querySelector(s) {if(!ui.has(s)) ui.set(s,{style:{}}); return ui.get(s);}})}),
      addEventListener(){}, querySelectorAll(s) {return warningAfterAttach&&s.includes('alert')&&dispatched.includes('change')?[{getClientRects:()=>[{}],closest:()=>null,innerText:'quota limit'}]:[];}},
    chrome:{storage:{onChanged:{addListener(){}}},runtime:{onMessage:{addListener(){}},sendMessage:async m=>{
      if(first){first=false;return new Promise(()=>{});} // Keep unrelated tab initialization idle.
      calls.push(m.type);
      if(m.type==='IMPORT'){assert.equal(wakes,2);return {ok:true,hasNext:false};}
      return {ok:true,job,progress:{position:1,total:1}};
    }}},
    AbortController, performance, File, Event, fetch,
    Date:{now:()=>now}, setTimeout:(fn,ms)=>{now+=ms;queueMicrotask(fn);}, setInterval(){}, addEventListener(){},
    ClipboardEvent:class {constructor(type){this.type=type;}}, DataTransfer:class {files=[];items={add:f=>this.files.push(f)};}
  });
  return {dispatched,calls,async auto(){await ui.get('#auto').onclick();return ui.get('#status').textContent;},async prepare(){await ui.get('#prepare').onclick();return ui.get('#status').textContent;}};
}

test('Gemini stops before attaching when the file input is missing', async () => {
  const tab = mockGemini({withFile:false});
  assert.match(await tab.prepare(), /画像添付欄が見つかりません.*送信していません/);
  assert.deepEqual(tab.dispatched, []);
});

test('Gemini attachment timeout does not trigger a second paste event', async () => {
  const tab = mockGemini();
  assert.match(await tab.prepare(), /画像のプレビューを確認できませんでした.*送信していません/);
  assert.deepEqual(tab.dispatched, ['change']);
});

test('Gemini service restrictions stop attachment handling without a retry', async () => {
  const tab = mockGemini({warningAfterAttach:true});
  assert.match(await tab.prepare(), /利用制限またはエラーで停止/);
  assert.deepEqual(tab.dispatched, ['change']);
});

test('Gemini still accepts a confirmed attachment in manual preparation', async () => {
  const tab = mockGemini({ready:true});
  assert.match(await tab.prepare(), /準備完了/);
  assert.deepEqual(tab.dispatched, ['change']);
});

test('Gemini waits for the sent message and stream completion without resending', async () => {
  const tab = mockGemini({resumeReply:true});
  assert.match(await tab.auto(), /漫画上の翻訳表示を確認/);
  assert.deepEqual(tab.calls, ['GET','GET','IMPORT']);
  assert.deepEqual(tab.dispatched, []);
});

test('DOM wake coalesces mutations and retains the polling fallback', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let notify, disconnected=0;
  class Observer {
    constructor(callback){notify=callback;}
    observe(){}
    disconnect(){disconnected++;}
  }
  const changed=automation.waitForDOMChange({},500,undefined,Observer);
  t.mock.timers.tick(10);
  notify();
  t.mock.timers.tick(45);
  notify();
  assert.equal(disconnected,0);
  t.mock.timers.tick(5);
  assert.equal(disconnected,1);
  await changed;
  const idle=automation.waitForDOMChange({},500,undefined,Observer);
  t.mock.timers.tick(499);
  assert.equal(disconnected,1);
  t.mock.timers.tick(1);
  await idle;
  assert.equal(disconnected,2);
  const controller=new AbortController();
  const cancelled=automation.waitForDOMChange({},500,controller.signal,Observer);
  notify();
  controller.abort();
  await assert.rejects(cancelled,{name:'AbortError'});
  t.mock.timers.tick(1000);
  assert.equal(disconnected,3);
});
