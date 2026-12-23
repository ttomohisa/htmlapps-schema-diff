'use strict';
// Exercise the files people actually open, including the self-extracting distribution.
// NODE_PATH=<test-only Playwright install> node scripts/schema-workflows.browser.cjs [readable] [packed]
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const engines = require('playwright');
const repo = path.resolve(__dirname, '..');
const fixture = name => path.join(repo, 'test-data', name);
const file = (name, data) => ({name, mimeType: 'application/octet-stream', buffer: Buffer.from(data)});
const select = (p, side, data) => p.locator('#'+side+'Input').setInputFiles(data);
const click = (p, id) => p.locator('#'+id).click();
const ready = p => p.waitForFunction(()=>!document.querySelector('#compareButton').disabled);
const compared = async p => {
  await ready(p);
  const id = await p.locator('#mobileCompareButton').isVisible() ? 'mobileCompareButton' : 'compareButton';
  await click(p, id);
  await p.locator('#reportToolbar').waitFor();
};
async function exported(p,ext,name) {
  await click(p, ext === 'json' ? 'saveJsonButton' : 'saveMarkdownButton');
  await p.locator('#filenameInput').fill(name);
  const [download] = await Promise.all([p.waitForEvent('download'), click(p, 'filenameSave')]);
  assert.equal(download.suggestedFilename(), name+'.'+ext);
  const bytes=await fs.readFile(await download.path(),'utf8');
  return ext==='json' ? JSON.parse(bytes) : bytes;
}
const pageFits = p => p.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth+1);
async function dataFlows(p) {
  const before = p.locator('#beforeDrop');
  const original = fixture('before.parquet');
  const chooserButton=before.locator('[data-choose]');
  await chooserButton.waitFor();
  const [chooser] = await Promise.all([p.waitForEvent('filechooser'), chooserButton.press('Enter')]);
  await chooser.setFiles(original);
  await p.locator('#beforeContent [data-preview-toggle]').waitFor();
  assert.equal(await p.locator('#compareButton').isDisabled(),true);
  await select(p,'after',fixture('cross-equivalent.csv')); await compared(p);
  let report=await exported(p,'json','column-review');
  assert.equal(report.before.schemaSource,'declared');
  assert.equal(report.after.schemaSource,'inferred');
  assert.equal(report.summary.changed,0,'equivalent Parquet/CSV schemas');
  assert.ok(report.before.bytesRead < report.before.fileSize,'metadata, not whole parquet file');
  // Dropping a real native File onto just one side resets only the comparison.
  await p.locator('#afterDrop').evaluate((el)=>{
    const dataTransfer=new DataTransfer();
    dataTransfer.items.add(new File(['key\tscore\tenabled\nA\t2.5\ttrue\n'],'after.tsv',{type:'text/tab-separated-values'}));
    for(const type of ['dragenter','dragover','drop'])el.dispatchEvent(new DragEvent(type,{bubbles:true,cancelable:true,dataTransfer}));
  });
  await ready(p);
  assert.equal(await p.locator('#reportToolbar').isVisible(),false);
  await select(p,'before',fixture('before.tsv')); await compared(p);
  report=await exported(p,'json','tsv');
  assert.equal(report.after.format,'tsv');
  assert.ok(report.fields.find(f=>f.path==='score').changes.includes('type'));
  await select(p,'before',fixture('preview-sample.parquet'));
  await ready(p);
  await p.locator('#beforeContent [data-preview-toggle]').click();
  const rows=p.locator('#beforePreview tbody tr');
  await rows.first().waitFor(); assert.equal(await rows.count(),10);
  assert.equal(await pageFits(p),true,'wide preview is contained');
  await p.locator('#beforeContent [data-preview-toggle]').click();
  // Changing either file clears old results; invalid input is recoverable with the picker.
  for(const bad of [fixture('broken.csv'),fixture('broken.jsonl'),file('bad.parquet','not a parquet footer'),file('unsupported.txt','hello')]){
    await select(p,'after',bad);
    await p.locator('#afterStatus.error').waitFor();
    assert.equal(await p.locator('#compareButton').isDisabled(),true);
    assert.equal(await p.locator('#reportToolbar').isVisible(),false);
    assert.ok((await p.locator('#beforeContent').innerText()).includes('preview-sample.parquet'));
  }
  const [replace]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#afterContent [data-choose]').click()]);
  await replace.setFiles(fixture('after.ndjson'));
  await select(p,'before',fixture('before.jsonl')); await compared(p);
  await p.locator('#fieldSearch').fill('no-matching-field-318');
  assert.match(await p.locator('#visibleCount').innerText(),/0\s*\//);
  let downloadCount=0;
  const count=()=>downloadCount++;
  p.on('download',count);
  await click(p,'saveJsonButton'); await p.locator('#filenameInput').fill('cancelled');
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#filenameDialog').isVisible(),false);
  await click(p,'saveMarkdownButton');await click(p,'filenameCancel');
  assert.equal(downloadCount,0,'canceled file exports do not write reports');
  p.off('download',count);
  report=await exported(p,'json','nested');
  assert.equal(report.schemaVersion,1);
  assert.equal(report.before.format,'jsonl');assert.equal(report.after.format,'ndjson');
  assert.ok(report.fields.length>1 && report.summary.changed>0,'reports are full even under empty search');
  const md=await exported(p,'md','nested');
  assert.ok(md.includes('before.jsonl')&&md.includes('after.ndjson'));
  await click(p,'swapButton');
  const reverse=await exported(p,'json','reversed');
  assert.equal(reverse.before.fileName,report.after.fileName);
  assert.equal(reverse.after.fileName,report.before.fileName);
  assert.equal(reverse.summary.removed,report.summary.added);
  assert.equal(reverse.summary.added,report.summary.removed);
  // Select the identical disk path this input last held before swapping. Chromium
  // normally fires 'cancel', not 'change', if a stale native value is still set.
  const held=fixture('before.jsonl');
  const [sameChooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#beforeContent [data-choose]').click()]);
  await sameChooser.setFiles(held);
  await p.waitForFunction(()=>document.querySelector('#beforeContent').textContent.includes('before.jsonl'));
  await compared(p);
  // The native file chooser's cancel event must not disturb the existing comparison.
  await p.locator('#beforeInput').dispatchEvent('cancel'); assert.equal(await p.locator('#reportToolbar').isVisible(),true);
  await click(p,'languageButton');const next=await p.locator('html').getAttribute('lang');
  await p.reload();await p.locator('#helpButton').waitFor();
  assert.equal(await p.locator('html').getAttribute('lang'),next);
  assert.equal(await p.locator('#reportToolbar').isVisible(),false,'no restored filenames, file contents or reports');
  assert.equal(await p.locator('#compareButton').isDisabled(),true);
  assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage)),['schema-diff:language']);
  assert.equal(await pageFits(p),true);
}
// Hold a *real* file's read to deterministically reproduce a user selecting another
// file while settings are re-inferring it. File contents and parser are not mocked.
async function holdRead(p,filename) {
  await p.evaluate(name=>{
    window.qaReadWaiting=false;
    const slice=File.prototype.slice;
    let unblock;
    const wait=new Promise(resolve=>{unblock=resolve;});
    window.qaUnblock=()=>{File.prototype.slice=slice;unblock();};
    File.prototype.slice=function(...args){
      const part=slice.apply(this,args);
      if(this.name===name){
        const read=part.arrayBuffer.bind(part);
        part.arrayBuffer=async()=>{window.qaReadWaiting=true;await wait;return read();};
      }
      return part;
    };
  },filename);
}
async function overlapping(p) {
  await select(p,'before',file('original.csv','id,name\n1,one\n'));
  await select(p,'after',file('old.csv','id,name\n1,two\n'));
  await ready(p);
  await holdRead(p,'original.csv');
  // Controls may be tucked inside a details panel after comparison.
  const settings=p.locator('#sampleRowsSelect');
  if(!await settings.isVisible())await settings.locator('xpath=ancestor::details[1]/summary').click();
  await settings.selectOption('all');
  await p.waitForFunction(()=>window.qaReadWaiting);
  await select(p,'after',file('new.csv','id,name,additional\n1,two,1\n'));
  await p.locator('#afterContent [data-preview-toggle]').waitFor();
  await p.evaluate(()=>window.qaUnblock());
  await compared(p);
  const report=await exported(p,'json','latest');
  assert.equal(report.after.fileName,'new.csv','a pending re-inference must not restore the replaced file');
  assert.ok(report.fields.some(field=>field.path==='additional'));
}
async function initialRead(p) {
  await p.reload();await p.locator('#beforeInput').waitFor({state:'attached'});
  await holdRead(p,'large-inference.jsonl');
  await select(p,'after',fixture('large-reference.csv'));
  await select(p,'before',fixture('large-inference.jsonl'));
  await p.waitForFunction(()=>window.qaReadWaiting);
  const settings=p.locator('#sampleRowsSelect');
  if(!await settings.isVisible())await settings.locator('xpath=ancestor::details[1]/summary').click();
  await settings.selectOption('100000');
  await settings.selectOption('20000');
  await settings.selectOption('all');
  await p.evaluate(()=>window.qaUnblock());await compared(p);
  const report=await exported(p,'json','latest-limit');
  assert.equal(report.before.sampledRows,50000,'latest settings apply to an initial in-flight read');
}
async function main(){
  const paths=process.argv.slice(2);
  const files=paths.length?paths:['dist/index.html','dist/index.self-extract.html'];
  const engine=process.env.SCHEMA_BROWSER||'chromium';
  const browser=await engines[engine].launch(engine==='chromium'&&process.env.SCHEMA_CHROMIUM?{executablePath:process.env.SCHEMA_CHROMIUM}:{});
  try {
    for(const src of files)for(const [width,height,lang] of [[1280,800,'en'],[320,568,'ja']]) {
      const label=path.basename(src)+' '+width+' '+lang;
      // WebKit's offline emulation blocks even file: navigation. Block every HTTP(S)
      // request explicitly there; as in the other engines, assert none was attempted.
      const ctx=await browser.newContext({offline:engine!=='webkit',viewport:{width,height},locale:lang,acceptDownloads:true,
        ...(engine==='firefox'?{}:{isMobile:width===320}),hasTouch:width===320,reducedMotion:'reduce'});
      if(engine==='webkit')await ctx.route(/^https?:/,r=>r.abort());
      const p=await ctx.newPage(),errors=[],requests=[];
      p.setDefaultTimeout(10000);
      // Arm Playwright's chooser interception before the very first keypress.
      p.on('filechooser',()=>{});
      ctx.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
      try {
        await p.goto(pathToFileURL(path.resolve(src)).href);await p.locator('#helpButton').waitFor();
        await dataFlows(p);console.log('PASS multiformat input, previews, errors, exports and reload: '+label);
        await overlapping(p);console.log('PASS latest file during settings change: '+label);
        await initialRead(p);console.log('PASS settings changes during initial JSONL inference: '+label);
        assert.deepEqual(errors,[]);assert.deepEqual(requests,[],'no outbound HTTP(S) attempts');
      }finally{await ctx.close();}
    }
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
