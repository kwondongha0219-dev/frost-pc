/* Run from repository root: node --test tests/*.test.cjs
 * Exercise optional premium demo state independently from the free builder.
 */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const coreKey='frost-pc-v1';
const demoKey='frost-pc-premium-demo-v1';
const plain=value=>JSON.parse(JSON.stringify(value));

function load({core=null,premium=null,blocked=false}={}){
  const storage=new Map([[coreKey,core],[demoKey,premium]]);
  const writes=[];
  const context=vm.createContext({
    localStorage:{
      getItem(key){if(blocked)throw Error('Storage blocked');return storage.get(key)??null;},
      setItem(key,value){if(blocked)throw Error('Storage blocked');writes.push({key,value});storage.set(key,value);}
    },
    document:{querySelector(){throw Error('Pure premium state operations must not require the DOM');}},
    Intl,Date,console,setTimeout:()=>0,clearTimeout(){}
  });
  const coreSource=fs.readFileSync(path.join(root,'app.js'),'utf8');
  const coreMarker="document.addEventListener('change'";
  assert.ok(coreSource.includes(coreMarker),'Free builder initialization boundary exists');
  vm.runInContext(coreSource.slice(0,coreSource.indexOf(coreMarker)),context,{filename:'app.js'});
  const premiumSource=fs.readFileSync(path.join(root,'premium.js'),'utf8');
  const premiumMarker='// Premium UI initialization.';
  assert.ok(premiumSource.includes(premiumMarker),'Premium initialization boundary exists');
  vm.runInContext(premiumSource.slice(0,premiumSource.indexOf(premiumMarker)),context,{filename:'premium.js'});
  return{run:expression=>vm.runInContext(expression,context),storage,writes};
}

test('FROST premium: source parses and remains local with no payment collection or requests',()=>{
  const source=fs.readFileSync(path.join(root,'premium.js'),'utf8');
  new vm.Script(source);
  assert.doesNotMatch(source,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(|\bsendBeacon\s*\(/);
  assert.doesNotMatch(source,/\b(?:sk|rk)_(?:test|live)_[A-Za-z0-9]+|checkout\.stripe\.com|js\.stripe\.com/);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.match(html,/<script\b[^>]*src="premium\.js"[^>]*defer/);
  assert.ok(html.indexOf('src="app.js"')<html.indexOf('src="premium.js"'),'Free builder loads before premium add-on');
  assert.doesNotMatch(html,/<(?:input|iframe)\b[^>]*(?:cc-number|cc-csc|cc-exp|card-number|stripe)/i);
  assert.match(html,/\$1/);
  assert.match(html,/CAD/);
  assert.match(html,/demo checkout/i);
  assert.match(html,/no (?:payment|charge)|nothing (?:is|will be) charged/i);
});

test('FROST premium: malformed saved state recovers as a free standard preview',()=>{
  for(const premium of [null,'{bad json','null','42','"text"','[]']){
    const app=load({premium});
    assert.deepEqual(plain(app.run('premiumState')),{previewActive:false,theme:'standard',builds:[]});
    assert.equal(app.run('premiumStorageAvailable'),true,'Invalid JSON does not imply browser storage is blocked');
  }
  const app=load({premium:JSON.stringify({previewActive:'true',theme:'aurora',builds:'invalid'})});
  assert.deepEqual(plain(app.run('premiumState')),{previewActive:false,theme:'standard',builds:[]});
  assert.equal(app.writes.length,0,'Reading invalid state does not overwrite existing free state');
});

test('FROST premium: stored builds validate parts, deduplicate IDs and bound names and count',()=>{
  const app=load();
  const state=plain(app.run(`normalizePremiumState({previewActive:true,theme:'aurora',builds:[
    null,
    {id:'first',name:'  My PC  ',parts:{cpu:'r5',gpu:'4070',ram:'4070',unknown:'r5'}},
    {id:'first',name:'Duplicate',parts:{cpu:'i5'}},
    {id:'second',name:'x'.repeat(80),parts:{storage:'ssd1',psu:'unknown'}}
  ]})`));
  assert.equal(state.previewActive,true);
  assert.equal(state.theme,'aurora');
  assert.equal(state.builds.length,2);
  assert.deepEqual(state.builds[0],{id:'first',name:'My PC',parts:{cpu:'r5',gpu:'4070'}});
  assert.equal(state.builds[1].name.length,60);
  assert.deepEqual(state.builds[1].parts,{storage:'ssd1'});
  assert.equal(app.run("normalizePremiumState({previewActive:false,theme:'aurora'}).theme"),'standard');
  assert.equal(app.run("normalizePremiumState({previewActive:true,theme:'unknown'}).theme"),'standard');
  assert.equal(app.run("normalizePremiumState({builds:Array.from({length:25},(_,i)=>({id:'pc-'+i,name:'PC '+i,parts:{cpu:'r5'}}))}).builds.length"),20);
});

test('FROST premium: starting and ending a preview preserves free build, cart and comparison',()=>{
  const core=JSON.stringify({build:{cpu:'i5',gpu:'7800'},cart:[{id:'r5',qty:2}],compare:['r5','r7']});
  const premium=JSON.stringify({previewActive:false,theme:'standard',builds:[{id:'old',name:'Existing local build',parts:{cpu:'r5'}}]});
  const app=load({core,premium});
  const before=plain(app.run('({build,cart,compare})'));
  app.run('startPremiumPreview()');
  assert.equal(app.run('premiumState.previewActive'),true);
  app.run("premiumState.theme='aurora';endPremiumPreview()");
  assert.equal(app.run('premiumState.previewActive'),false);
  assert.equal(app.run('premiumState.theme'),'standard');
  assert.equal(app.run('premiumState.builds.length'),1,'Ending the demo retains local saved builds');
  assert.deepEqual(plain(app.run('({build,cart,compare})')),before);
  assert.equal(app.storage.get(coreKey),core,'Free storage is unchanged');
  assert.ok(app.writes.length>=2);
  assert.ok(app.writes.every(write=>write.key===demoKey),'Only separate demo storage is written');
  const reloaded=load({core:app.storage.get(coreKey),premium:app.storage.get(demoKey)});
  assert.equal(reloaded.run('premiumState.previewActive'),false);
  assert.equal(reloaded.run('premiumState.builds.length'),1);
  assert.deepEqual(plain(reloaded.run('({build,cart,compare})')),before);
});

test('FROST premium: local saves require an active demo, a name and at least one component',()=>{
  const app=load();
  assert.equal(app.run("storePremiumBuild('My PC').ok"),false);
  app.run('startPremiumPreview()');
  assert.equal(app.run("storePremiumBuild('   ').ok"),false);
  app.run('build={}');
  assert.equal(app.run("storePremiumBuild('Empty PC').ok"),false);
  assert.equal(app.run('premiumState.builds.length'),0);
});

test('FROST premium: a local save snapshots incomplete work without changing free state',()=>{
  const app=load({core:JSON.stringify({build:{cpu:'r5'},cart:[{id:'4070',qty:3}],compare:['r5','r7']})});
  const before=plain(app.run('({build,cart,compare})'));
  app.run('startPremiumPreview()');
  assert.equal(app.run("storePremiumBuild('  '+ 'x'.repeat(80)+'  ').ok"),true);
  const saved=plain(app.run('premiumState.builds[0]'));
  assert.ok(saved.id);
  assert.equal(saved.name.length,60);
  assert.deepEqual(saved.parts,{cpu:'r5'});
  assert.deepEqual(plain(app.run('({build,cart,compare})')),before);
  app.run("build.cpu='i5'");
  assert.equal(app.run('premiumState.builds[0].parts.cpu'),'r5','Saved parts are a snapshot, not the mutable workbench');
  assert.ok(app.writes.every(write=>write.key===demoKey));
  const reloaded=load({premium:app.storage.get(demoKey)});
  assert.equal(reloaded.run('premiumState.previewActive'),true);
  assert.equal(reloaded.run('premiumState.builds[0].parts.cpu'),'r5');
});

test('FROST premium: saved-build cap is enforced without evicting or replacing earlier work',()=>{
  const app=load();
  app.run('startPremiumPreview()');
  for(let index=0;index<20;index++)assert.equal(app.run(`storePremiumBuild('Build ${index}').ok`),true);
  const before=plain(app.run('premiumState.builds'));
  assert.equal(app.run("storePremiumBuild('Too many').ok"),false);
  assert.deepEqual(plain(app.run('premiumState.builds')),before);
  assert.equal(new Set(before.map(item=>item.id)).size,20,'Rapid saves get distinct IDs');
});

test('FROST premium: blocked storage keeps the demo and the free builder usable in memory',()=>{
  const app=load({blocked:true});
  assert.equal(app.run('premiumStorageAvailable'),false);
  const before=plain(app.run('({build,cart,compare})'));
  assert.doesNotThrow(()=>app.run('startPremiumPreview()'));
  assert.equal(app.run("storePremiumBuild('Memory-only PC').ok"),true);
  assert.doesNotThrow(()=>app.run('endPremiumPreview()'));
  assert.equal(app.run('premiumState.previewActive'),false);
  assert.equal(app.run('premiumState.builds.length'),1);
  assert.deepEqual(plain(app.run('({build,cart,compare})')),before);
});
