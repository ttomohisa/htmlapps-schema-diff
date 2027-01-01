const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../src/index.template.html'),'utf8');
test('existing build block is unique and the last Help scroll-body item',()=>{
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
 assert.doesNotMatch(main,/id="buildVersion"/);
 const help=html.match(/<dialog id="helpDialog"[^>]*>([\s\S]*?)<\/dialog>/)[1];
 const start=help.indexOf('<div class="dialog-body">');let depth=0,end=-1;
 for(const m of help.slice(start).matchAll(/<div\b[^>]*>|<\/div>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth===0){end=start+m.index;break;}}
 assert.ok(end>start);const body=help.slice(start,end);
 const about=body.match(/<section class="build-section">([\s\S]+?)<\/section>\s*$/);
 assert.ok(about,'About is the last Help body section');
 assert.match(about[1],/<details data-bk-about class="build-details">[\s\S]+data-i18n="buildInfo"/);
 assert.match(about[1],/<dl class="about-list">[\s\S]+id="buildVersion"[\s\S]+<!--BK:LICENSE-->[\s\S]+id="builtAt"/);
 assert.match(about[1],/hyparquet 1\.30\.0/);
 assert.match(about[1],/data-bk-license[\s\S]+<!--BK:ORIGINAL-->[\s\S]+data-bk-notices[\s\S]+<!--BK:NOTICES-->/);
 assert.doesNotMatch(about[1],/Permission is hereby granted|Copyright \(c\) Hyperparam/);
 for(const id of ["buildVersion", "builtAt"])assert.equal((html.match(new RegExp(`id="${id}"`,'g'))||[]).length,1);
});
test('only the informational footer is hidden at the existing phone breakpoint',()=>{
 const css=html.match(/<style>([\s\S]*?)<\/style>/)[1];
 const start=css.search(/@media\s*\(max-width:\s*820px\)\s*\{/);assert.ok(start>=0);
 const open=css.indexOf('{',start);let depth=1,end=open+1;for(;end<css.length&&depth;end++){if(css[end]==='{')depth++;if(css[end]==='}')depth--;}
 assert.match(css.slice(open+1,end-1),/(?:^|})\s*footer\s*\{\s*display:\s*none\s*;?\s*\}/);
});
test('keyboard disclosure clicks do not close Help; genuine backdrop clicks still do',()=>{
 const handler=html.match(/help\.addEventListener\('click',\s*e\s*=>\s*\{(.*?)\}\);/)[1];
 const dialog={closed:0,getBoundingClientRect(){return{left:20,right:300,top:20,bottom:400}},close(){this.closed++}};
 const run=new Function('help','e','closeHelp',handler);
 run(dialog,{target:{},clientX:0,clientY:0},()=>dialog.close());assert.equal(dialog.closed,0);
 run(dialog,{target:dialog,clientX:0,clientY:0},()=>dialog.close());assert.equal(dialog.closed,1);
});
