'use strict';
// File-only regression for the published artifacts; Playwright is a test tool, not an app dependency.
// SCHEMA_BROWSER=chromium|firefox|webkit node scripts/baseline-order.browser.cjs [standalone HTML paths]
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const {pathToFileURL} = require('node:url');
const engines = require('playwright');
const fixtures = path.join(__dirname, '../test-data');
const disk = name => path.join(fixtures, name);
const file = (name, data) => ({name, mimeType:'application/octet-stream', buffer:Buffer.from(data)});
const snapshot = (value, name='reference.schema.json') => file(name, typeof value==='string'?value:JSON.stringify(value));
const select = (p, side, data) => p.locator('#'+side+'Input').setInputFiles(data);
const click = (p, id) => p.locator('#'+id).click();
const visible = (p, id) => p.locator('#'+id).isVisible();
const ready = p => p.waitForFunction(()=>!document.querySelector('#compareButton').disabled);
async function compare(p) {
  await ready(p);
  await click(p, await visible(p,'mobileCompareButton')?'mobileCompareButton':'compareButton');
  await p.locator('#reportToolbar').waitFor();
}
async function option(p,id,value) {
  const control=p.locator('#'+id);
  if (!await control.isVisible()) await control.locator('xpath=ancestor::details[1]/summary').click();
  await control.selectOption(value);
}
async function downloadDialog(p) {
  const [d]=await Promise.all([p.waitForEvent('download'),click(p,'filenameSave')]);
  const text=await fs.readFile(await d.path(),'utf8');return {name:d.suggestedFilename(),text};
}
async function report(p,ext='json') {
  await click(p,ext==='json'?'saveJsonButton':'saveMarkdownButton');
  const {text}=await downloadDialog(p);return ext==='json'?JSON.parse(text):text;
}
async function saveBaseline(p,side,rename) {
  await p.locator(`[data-save-baseline="${side}"]`).click();
  assert.equal(await p.locator('#filenameExtension').innerText(),'.schema.json');
  if(rename) await p.locator('#filenameInput').fill(rename);
  const {name,text}=await downloadDialog(p);
  assert.equal(name,(rename||'schema-baseline')+'.schema.json');
  return {text,value:JSON.parse(text),input:snapshot(text)};
}
const countKey=(o,key)=>Object.hasOwn(o,key)&&o[key]!=null;
async function fit(p) {
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'no horizontal viewport overflow');
}
async function evidence(p,label) {
  if (!process.env.SCHEMA_EVIDENCE) return;
  await fs.mkdir(process.env.SCHEMA_EVIDENCE,{recursive:true});
  await p.locator('#appToast').evaluate(el=>el.classList.remove('show'));
  await p.screenshot({path:path.join(process.env.SCHEMA_EVIDENCE,label+'.png'),animations:'disabled'});
}
async function help(p) {
  const lang=await p.locator('html').getAttribute('lang');
  for (const how of ['button','escape','outside']) {
    await click(p,'helpButton');const d=p.locator('#helpDialog');await d.waitFor();
    assert.doesNotMatch(await d.innerText(),/閉じるボタン、Escキー、外側のクリックで閉じられます。|Use Close, Esc, or a click outside the dialog to close it\./i);
    if(how==='button') await click(p,'closeHelpButton');
    if(how==='escape') await p.keyboard.press('Escape');
    if(how==='outside') await p.mouse.click(1,1);
    await d.waitFor({state:'hidden'});
    assert.equal(await p.locator('#helpButton').evaluate(b=>document.activeElement===b),true,'Help returns keyboard focus');
  }
  assert.equal(await p.locator('html').getAttribute('lang'),lang);
}
const dataset=(fields,ext='csv')=>{
  const delim=ext==='tsv'?'\t':',';
  return file('account-PRIVATE.'+ext, fields.join(delim)+'\n'+fields.map(()=>42).join(delim)+'\n');
};
async function checksForOrder(p,label) {
  const names=['id','billed','paid'];
  await option(p,'headerModeSelect','yes');await select(p,'before',dataset(names));
  // An inserted slot can shift all indexes but doesn't rearrange the common names.
  for (const [caseName,after,ext,adds,drops,reordered] of [
    ['swap',['id','paid','billed'],'csv',0,0,true],
    ['insert-first',['extra','id','billed','paid'],'csv',1,0,false],
    ['remove-first',['billed','paid'],'csv',0,1,false],
    ['mixed',['extra','id','paid','billed'],'tsv',1,0,true]
  ]) {
    await select(p,'after',dataset(after,ext));await compare(p);
    const out=await report(p);
    assert.equal(out.schemaVersion,1);assert.equal(out.summary.added,adds);assert.equal(out.summary.removed,drops);assert.equal(out.summary.modified,0);
    assert.ok(countKey(out,'columnOrder'),caseName+': separate positional result');
    assert.equal(await visible(p,'columnOrder'),true,caseName);
    const summary=p.locator('#columnOrder summary');
    assert.ok((await summary.boundingBox()).height>=44,'touch target for column order');
    if(!await p.locator('#columnOrder').evaluate(el=>el.open))await summary.press('Enter');
    const text=await p.locator('#columnOrder').innerText();assert.match(text,/billed|paid/);
    verifyOrder(out.columnOrder,caseName,reordered);
    const md=await report(p,'md');assert.ok(md.includes(await p.locator('#columnOrder summary').innerText()),'Markdown includes localized order section');
    await fit(p);
    if(caseName==='swap'&&p.viewportSize().width===320){
      const tag=await p.locator('html').getAttribute('lang');
      for(let i=0;i<2;i++){
        const [box,filter]=await Promise.all([p.locator('.report-controls').boundingBox(),p.locator('#diffFilter').boundingBox()]);
        assert.ok(filter.x>=box.x-1&&filter.x+filter.width<=box.x+box.width+1,'phone filter fully inside toolbar: '+await p.locator('html').getAttribute('lang'));
        await click(p,'languageButton');
      }
      assert.equal(await p.locator('html').getAttribute('lang'),tag);
      if(!await p.locator('#columnOrder').evaluate(el=>el.open))await summary.press('Enter');
    }
    if(caseName==='swap') {await p.locator('#columnOrder').evaluate(el=>el.scrollIntoView({block:'center'}));await evidence(p,label+'-order');}
  }
  await select(p,'after',dataset(names));await compare(p);
  assert.equal((await report(p)).summary.changed,0);
  const jsonContent='{"id":42,"billed":42,"paid":42}\n';
  await select(p,'after',file('j.jsonl',jsonContent));await compare(p);
  assert.equal(await visible(p,'columnOrder'),false,'CSV and JSON lack comparable positions');
  await select(p,'before',file('j.ndjson','{"paid":42,"billed":42,"id":42}\n'));await compare(p);
  assert.equal(await visible(p,'columnOrder'),false,'JSON key order is not positional');
  assert.equal((await report(p)).summary.changed,0);
  const many=Array.from({length:120},(_,i)=>'field_'+i);
  await select(p,'before',dataset(many));await select(p,'after',dataset([...many].reverse().concat('added')));await compare(p);
  assert.equal(await p.locator('#columnOrder li').count(),100,'bound the onscreen list');
  await p.locator('#fieldSearch').fill('not-in-comparison');
  assert.equal((await report(p)).columnOrder.columns.length,120,'export includes all ordered fields, even under an empty filter');
  assert.match(await report(p,'md'),/field_0/);
  await option(p,'headerModeSelect','no');await select(p,'before',dataset(names));await select(p,'after',dataset([...names].reverse()));await compare(p);
  assert.equal(await visible(p,'columnOrder'),false,'headerless files have no named positions');
  await option(p,'headerModeSelect','yes');await select(p,'before',dataset(['id','billed','billed']));await select(p,'after',dataset(names));await compare(p);
  assert.equal(await visible(p,'columnOrder'),false,'duplicate headers cannot establish column identity');
  await select(p,'before',dataset(['id','','paid']));await compare(p);
  assert.equal(await visible(p,'columnOrder'),false,'blank headers cannot establish column identity');
  await select(p,'before',file('extra.csv','paid,id\n11,22,33\n'));await compare(p);
  assert.equal(await visible(p,'columnOrder'),false,'a data column without a header does not have a stable identity');
}
function verifyOrder(order,caseName,reordered){
  // Assert the machine-readable classification, not just the human text: insertion
  // and removal must never turn all following columns into reported reorders.
  assert.ok(order && typeof order==='object',caseName);
  assert.equal(order.kind,reordered?'reordered':'shifted',caseName);
  const indexes={swap:{paid:[3,2,'reordered'],billed:[2,3,'reordered']},'insert-first':{id:[1,2,'shifted'],billed:[2,3,'shifted'],paid:[3,4,'shifted']},'remove-first':{billed:[2,1,'shifted'],paid:[3,2,'shifted']},mixed:{id:[1,2,'shifted'],billed:[2,4,'reordered']}};
  assert.deepEqual(Object.fromEntries(order.columns.map(c=>[c.name,[c.before,c.after,c.kind]])),indexes[caseName],caseName);
}
async function roundTrip(p,label) {
  const secretName='customer-ledger-DO-NOT-SAVE.csv',secretValue='private cell 89132';
  const raw=file(secretName,'id,billed,paid,notes\n1,10,7,'+secretValue+'\n');
  await option(p,'headerModeSelect','yes');await option(p,'sampleRowsSelect','100000');await select(p,'before',raw);
  await p.locator('#beforeContent [data-preview-toggle]').click();await p.locator('#beforePreview tbody tr').first().waitFor();
  assert.ok((await p.locator('#beforePreview').innerText()).includes(secretValue));
  await p.locator('[data-save-baseline="before"]').click();await p.keyboard.press('Escape');await p.locator('#filenameDialog').waitFor({state:'hidden'});
  await p.locator('[data-save-baseline="before"]').click();await click(p,'filenameCancel');
  const baseline=await saveBaseline(p,'before');
  assert.equal(baseline.value.kind,'browser-kitty/schema-diff-baseline');assert.equal(baseline.value.version,1);
  assert.equal(baseline.value.source,'inferred');assert.equal(baseline.value.format,'csv');
  assert.deepEqual(Object.keys(baseline.value).sort(),['kind','version','format','source','inference','fields'].sort());
  assert.ok(!baseline.text.includes(secretName)&&!baseline.text.includes(secretValue));
  assert.ok(!/"(?:fileName|fileSize|preview|rows|data|values|bytesRead)"\s*:/.test(baseline.text),'baseline contains schema only');
  assert.deepEqual(baseline.value.inference,{sampleLimit:100000,sampledRows:1,complete:true,headerMode:'yes',hasHeader:true,delimiter:',',distinctHeaders:true});
  assert.deepEqual(baseline.value.fields.map(f=>f.name),['id','billed','paid','notes']);
  assert.ok(baseline.text.includes('notes'));
  await select(p,'after',file('next.csv','id,paid,billed,notes\n2,8,20,another private cell\n'));await compare(p);
  const original=await report(p);
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#beforeContent [data-choose]').press('Enter')]);
  await chooser.setFiles(baseline.input);await compare(p);
  assert.equal(await p.locator('#beforeContent [data-preview-toggle]').count(),0,'an imported schema has no data preview');
  let reconstructed=await report(p);
  assert.deepEqual(reconstructed.fields,original.fields,'raw vs baseline field report');assert.deepEqual(reconstructed.summary,original.summary);
  assert.deepEqual(reconstructed.columnOrder,original.columnOrder,'baseline retains physical header order');
  assert.equal(reconstructed.before.schemaSource,'inferred');
  await fit(p);await p.locator('#beforeDrop').scrollIntoViewIfNeeded();await evidence(p,label+'-baseline');
  await p.locator('#beforeInput').dispatchEvent('cancel');assert.equal(await visible(p,'reportToolbar'),true);
  // A native File dropped on After may itself be a baseline. Both sources remain read-only.
  await p.locator('#afterDrop').evaluate((el,text)=>{
    const dt=new DataTransfer();dt.items.add(new File([text],'dropped.schema.json',{type:'application/json'}));
    el.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));
  },baseline.text);await compare(p);
  assert.equal((await report(p)).summary.changed,0);assert.equal(await p.locator('#afterContent [data-preview-toggle]').count(),0);
  await select(p,'after',file('next.csv','id,paid,billed,notes\n2,8,20,another private cell\n'));await compare(p);
  await option(p,'sampleRowsSelect','20000');await compare(p);
  assert.deepEqual((await report(p)).fields,original.fields,'changing inference settings keeps baseline as-is');
  await click(p,'swapButton');reconstructed=await report(p);assert.equal(reconstructed.after.schemaSource,'inferred');
  return baseline;
}
async function rawFormats(p) {
  for(const [before,after] of [['nested-before.parquet','nested-after.parquet'],['compat-before.parquet','compat-after.parquet'],['decimal-dictionary.parquet','decimal-dictionary.parquet'],['before.jsonl','after.ndjson']]) {
    await select(p,'before',disk(before));await select(p,'after',disk(after));await compare(p);
    const raw=await report(p);
    const saved=await saveBaseline(p,'before','review-reference');
    assert.ok(!saved.text.includes(before));
    assert.equal(saved.value.source,before.endsWith('.parquet')?'declared':'inferred');
    await select(p,'before',saved.input);await compare(p);
    const restored=await report(p);
    assert.equal(restored.schemaVersion,raw.schemaVersion);assert.deepEqual(restored.fields,raw.fields,before+' field types, IDs, nullability, Decimal precision and scale, path, impact and matches');
    assert.deepEqual(restored.summary,raw.summary);assert.equal(restored.before.schemaSource,raw.before.schemaSource);
    assert.equal(await visible(p,'columnOrder'),false);
  }
}
async function invalidAndReplace(p,baseline) {
  const v=baseline.value;
  // A real 8 MiB + 1 file tests the byte guard without sending a multi-MiB base64
  // blob over Playwright's driver pipe (unnecessarily slow on shared CI runners).
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'schema-baseline-'));
  const tooBig=path.join(dir,'oversize.schema.json');await fs.writeFile(tooBig,'{');await fs.truncate(tooBig,8*1024*1024+1);
  const bad=[snapshot('{'),snapshot({}),snapshot({...v,rows:[{example:'not schema'}]}),snapshot({...v,inference:{...v.inference,sampleLimit:3}}),snapshot({...v,version:900}),snapshot({...v,fields:undefined}),snapshot({...v,source:'declared'}),snapshot({...v,fields:[v.fields[0],v.fields[0]]}),tooBig];
  // Invalid baselines are transactional: a prior valid comparison is not lost.
  const prior=await report(p);
  try {for(const data of bad){
    await select(p,'before',data);await p.locator('#appToast[data-tone=error]').waitFor({state:'attached'});await ready(p);
    assert.equal(await visible(p,'reportToolbar'),true);
    assert.deepEqual((await report(p)).fields,prior.fields);
  }}finally{await fs.rm(dir,{recursive:true,force:true});}
  await p.reload();await p.locator('#helpButton').waitFor();
  await select(p,'before',snapshot('{'));await p.locator('#beforeStatus.error').waitFor();
  assert.equal(await p.locator('#compareButton').isDisabled(),true);assert.equal(await visible(p,'reportToolbar'),false);
  await option(p,'headerModeSelect','yes');
  await select(p,'before',dataset(['<em>literal</em>','id']));await select(p,'after',dataset(['id','<em>literal</em>']));await compare(p);
  const literal=await saveBaseline(p,'before');await select(p,'before',literal.input);await compare(p);
  assert.equal(await p.locator('#resultsPanel em').filter({hasText:'literal'}).count(),0,'markup-shaped column name is rendered as text');
  assert.ok((await report(p)).fields.some(f=>f.path.includes('<em>literal</em>')));
  await p.evaluate(()=>{
    const saved={},pending=new Promise(r=>window.qaUnblock=r);
    for(const k of ['text','arrayBuffer','slice']) {saved[k]=File.prototype[k];File.prototype[k]=function(...args){
      if(this.name!=='slow.schema.json')return saved[k].apply(this,args);
      if(k==='slice'){const piece=saved[k].apply(this,args);for(const m of ['text','arrayBuffer']){const read=piece[m].bind(piece);piece[m]=async (...a)=>{window.qaWaiting=true;await pending;return read(...a);};}return piece;}
      window.qaWaiting=true;return pending.then(()=>saved[k].apply(this,args));
    };}
    window.qaRestore=()=>{for(const k of Object.keys(saved))File.prototype[k]=saved[k];window.qaUnblock();};
  });
  await select(p,'before',snapshot(baseline.text,'slow.schema.json'));
  await p.waitForFunction(()=>window.qaWaiting);
  await select(p,'before',dataset(['winner','id']));await ready(p);await p.evaluate(()=>window.qaRestore());await compare(p);
  assert.ok((await report(p)).fields.some(f=>f.before?.path==='winner'),'obsolete baseline read must not replace the later CSV');
  await click(p,'languageButton');const language=await p.locator('html').getAttribute('lang');
  await p.reload();await p.locator('#helpButton').waitFor();
  assert.equal(await p.locator('html').getAttribute('lang'),language);assert.equal(await visible(p,'reportToolbar'),false);
  assert.equal(await p.locator('#compareButton').isDisabled(),true);assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage)),['schema-diff:language']);
}
async function main() {
  const files=process.argv.slice(2);if(!files.length)files.push('dist/index.html','dist/index.self-extract.html');
  const engine=process.env.SCHEMA_BROWSER||'chromium';
  const browser=await engines[engine].launch(engine==='chromium'&&process.env.SCHEMA_CHROMIUM?{executablePath:process.env.SCHEMA_CHROMIUM}:{});
  try {
    for(const src of files)for(const [width,height,lang] of [[1280,820,'en'],[320,568,'ja']]) {
      const label=[engine,path.basename(src),width,lang].join('-');
      const ctx=await browser.newContext({offline:engine!=='webkit',viewport:{width,height},locale:lang,acceptDownloads:true,
        ...(engine==='firefox'?{}:{isMobile:width===320}),hasTouch:width===320,reducedMotion:'reduce'});
      if(engine==='webkit')await ctx.route(/^https?:/,r=>r.abort());
      const p=await ctx.newPage();p.setDefaultTimeout(20000);const errors=[],requests=[];
      ctx.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
      p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
      try {
        await p.goto(pathToFileURL(path.resolve(src)).href);await p.locator('#helpButton').waitFor();
        await help(p);console.log('PASS Help close paths and copy '+label);
        const baseline=await roundTrip(p,label);console.log('PASS private inferred baseline, swap, re-inference and cancel '+label);
        await checksForOrder(p,label);console.log('PASS positional swap/insert/remove/mixed and exclusions '+label);
        await rawFormats(p);console.log('PASS actual Parquet/JSONL+NDJSON raw and imported report parity '+label);
        await invalidAndReplace(p,baseline);console.log('PASS invalid, replacement race, reload '+label);
        assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
      } finally {await ctx.close();}
    }
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
