/* Run from repository root: node --test tests/*.test.cjs */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const coreSource=fs.readFileSync(path.join(root,'app.js'),'utf8');
const budgetSource=fs.readFileSync(path.join(root,'budget.js'),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));

function load({preferences=null,core=null,blocked=false,ui=false}={}){
  const storage=new Map([['frost-pc-budget-v1',preferences],['frost-pc-v1',core],['frost-pc-premium-demo-v1','preserve premium data']]);
  const writes=[];
  const elements=new Map();const events=new Map();
  const makeElement=()=>({value:'',textContent:'',innerHTML:'',children:[],hidden:true,disabled:false,open:false,style:{},attributes:{},classList:{add(){},remove(){}},append(...nodes){this.children.push(...nodes);},replaceChildren(...nodes){this.children=[...nodes];},addEventListener(){},setAttribute(name,value){this.attributes[name]=value;},removeAttribute(name){delete this.attributes[name];},focus(){this.focused=true;}});
  const element=selector=>{if(!elements.has(selector))elements.set(selector,makeElement());return elements.get(selector);};
  element('#price-filter').value='all';element('#product-sort').value='featured';
  const document={querySelector:element,querySelectorAll:()=>[],createElement:makeElement,activeElement:null,
    addEventListener(name,listener){if(!events.has(name))events.set(name,[]);events.get(name).push(listener);},
    dispatchEvent(event){for(const listener of events.get(event.type)||[])listener(event);}
  };
  const context=vm.createContext({Intl,console,document,CustomEvent:class{constructor(type){this.type=type;}},setTimeout:()=>0,clearTimeout(){},localStorage:{
    getItem(key){if(blocked)throw Error('Storage blocked');return storage.get(key)??null;},
    setItem(key,value){if(blocked)throw Error('Storage blocked');storage.set(key,value);writes.push(key);}
  }});
  vm.runInContext(coreSource.slice(0,coreSource.indexOf("document.addEventListener('change'")),context);
  vm.runInContext(ui?budgetSource:budgetSource.slice(0,budgetSource.indexOf('// Budget UI initialization.')),context);
  return {run:expression=>vm.runInContext(expression,context),storage,writes,element};
}
function checkCompatible(app,result,cap,color){
  assert.equal(result.ok,true);
  const parts=result.assessment.parts;
  assert.equal(Object.keys(result.selection).length,8);
  for(const [slot,id] of Object.entries(result.selection)){
    assert.ok(id);assert.equal(parts[slot].id,id);assert.equal(parts[slot].category,slot);
  }
  assert.equal(parts.cpu.socket,parts.motherboard.socket);
  assert.equal(parts.ram.memory,parts.motherboard.memory);
  assert.ok(parts.cpu.memory.includes(parts.ram.memory));
  assert.ok(parts.cooler.sockets.includes(parts.cpu.socket));
  assert.ok(parts.case.supports.includes(parts.motherboard.form));
  const recommended=Math.ceil((parts.cpu.watts+parts.gpu.watts+100)*1.25/50)*50;
  assert.ok(parts.psu.capacity>=recommended);
  const subtotal=Object.values(parts).reduce((sum,part)=>sum+part.price,0);
  assert.equal(result.assessment.subtotal,subtotal);
  assert.equal(result.assessment.total,subtotal+Math.round(subtotal*.13));
  assert.ok(result.assessment.total<=cap,'All-in total respects the budget');
  assert.equal(result.assessment.missing.length,0);assert.equal(result.assessment.issues.length,0);
  if(color!=='any')assert.equal(parts.case.color,color,'Color is respected without a silent fallback');
}

test('FROST budget: source parses, loads locally and uses no external service or dependency',()=>{
  new vm.Script(budgetSource);new vm.Script(coreSource);
  assert.doesNotMatch(budgetSource,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|require|import)\s*\(|\bsendBeacon\s*\(/);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.match(html,/<script\b[^>]*src="budget\.js"[^>]*defer/);
  assert.ok(html.indexOf('src="app.js"')<html.indexOf('src="budget.js"'));
});
test('FROST budget: money input accepts exact cents and rejects invalid or ambiguous amounts',()=>{
  const app=load();
  for(const [input,cents] of [['0.01',1],['1593.21',159321],['2000',200000],[' 2000.10 ',200010],['100000.00',10000000]])assert.equal(app.run(`parseBudgetCents(${JSON.stringify(input)})`),cents);
  for(const input of ['',0,-1,'-5','0','100000.01','1.001','NaN','Infinity','1e3','2,000','$2000',null,{},[]])assert.equal(app.run(`parseBudgetCents(${JSON.stringify(input)})`),null,JSON.stringify(input));
});
test('FROST budget: exact minimum includes tax and a one-cent shortfall never returns a build',()=>{
  const app=load();
  const low=app.run('findBudgetBuild({budgetCents:159320})');
  assert.equal(low.ok,false);assert.equal(low.reason,'budget');assert.equal(low.minimumTotal,159321);assert.equal(low.shortfall,1);
  assert.equal(app.run('findBudgetBuild({budgetCents:140992}).ok'),false,'A cap covering only the cheapest component subtotal is insufficient');
  const exact=app.run('findBudgetBuild({budgetCents:159321})');
  checkCompatible(app,exact,159321,'any');
  assert.equal(exact.assessment.subtotal,140992);assert.equal(exact.assessment.tax,18329);assert.equal(exact.assessment.total,159321);
});
test('FROST budget: white and silver stay within budget, with honest limits on matching cooling',()=>{
  const app=load();
  const silverLow=app.run("findBudgetBuild({budgetCents:162710,color:'silver'})");
  assert.equal(silverLow.ok,false);assert.equal(silverLow.minimumTotal,162711);assert.equal(silverLow.minimumAny,159321);
  for(const [color,minimum] of [['white',159321],['silver',162711]]){
    const result=app.run(`findBudgetBuild({budgetCents:${minimum},color:'${color}'})`);
    checkCompatible(app,result,minimum,color);assert.equal(result.assessment.parts.cooler.color,'white');
  }
  assert.equal(app.run("findBudgetBuild({budgetCents:300000,color:'black'}).reason"),'invalid','No nonexistent black parts are invented');
});
test('FROST budget: recommendations remain complete, compatible and bounded across budgets and colors',()=>{
  const app=load();
  for(const cap of [1,100000,159321,162711,170000,180000,200000,210171,220000,254241,300000,10000000]){
    for(const color of ['any','white','silver']){
      const result=app.run(`findBudgetBuild({budgetCents:${cap},color:'${color}'})`);
      if(result.ok)checkCompatible(app,result,cap,color);
      else{assert.equal(result.reason,'budget');assert.ok(result.minimumTotal>cap);}
    }
  }
});
test('FROST budget: sample ranking uses spare budget for graphics/CPU/capacity without inflating the bill',()=>{
  const app=load();
  const mid=app.run('findBudgetBuild({budgetCents:200000})');
  assert.equal(mid.selection.gpu,'7800');assert.equal(mid.selection.cpu,'r5');assert.equal(mid.selection.storage,'ssd2');assert.equal(mid.assessment.total,198871);
  const high=app.run('findBudgetBuild({budgetCents:10000000})');
  assert.equal(high.selection.gpu,'4070');assert.equal(high.selection.cpu,'r7');assert.equal(high.selection.ram,'crucial64');assert.equal(high.selection.storage,'ssd2');
  assert.equal(high.assessment.total,250851,'Unneeded budget is left over; it is not a price target');
  const repeat=app.run('findBudgetBuild({budgetCents:10000000})');assert.deepEqual(plain(repeat.selection),plain(high.selection));
});
test('FROST budget: optimizer fits Balanced under $2,000 with one swap and exact savings',()=>{
  const app=load();
  const result=app.run("findBudgetBuild({budgetCents:200000,mode:'optimize'})");
  checkCompatible(app,result,200000,'any');
  assert.equal(result.retained,7);
  assert.deepEqual(plain(result.changes),[{category:'gpu',from:'4070',to:'7800'}]);
  assert.equal(result.assessment.total,196611);
  assert.equal(result.original.total-result.assessment.total,13560);
});
test('FROST budget: optimizer preserves an already fitting build and respects an explicit new color',()=>{
  const app=load();
  const unchanged=app.run("findBudgetBuild({budgetCents:300000,mode:'optimize'})");
  assert.equal(unchanged.retained,8);assert.equal(unchanged.changes.length,0);assert.equal(unchanged.assessment.total,210171);
  const silver=app.run("findBudgetBuild({budgetCents:300000,mode:'optimize',color:'silver'})");
  assert.equal(silver.retained,7);assert.deepEqual(plain(silver.changes),[{category:'case',from:'aircase',to:'glasscase'}]);
  checkCompatible(app,silver,300000,'silver');
});
test('FROST budget: optimizer fills empty slots and repairs incompatible or underpowered builds',()=>{
  const app=load();
  const partial=app.run("findBudgetBuild({budgetCents:200000,mode:'optimize',current:{cpu:'i5'}})");
  checkCompatible(app,partial,200000,'any');assert.equal(partial.selection.cpu,'i5');assert.equal(partial.retained,1);assert.equal(partial.changes.length,7);assert.ok(partial.changes.every(change=>!change.from));
  const empty=app.run("findBudgetBuild({budgetCents:200000,mode:'optimize',current:{}})");
  const recommended=app.run('findBudgetBuild({budgetCents:200000})');assert.deepEqual(plain(empty.selection),plain(recommended.selection));
  const mismatched=app.run("findBudgetBuild({budgetCents:300000,mode:'optimize',current:{...presets.balanced,cpu:'i5'}})");
  checkCompatible(app,mismatched,300000,'any');assert.equal(mismatched.retained,7);
  const underpowered=app.run("findBudgetBuild({budgetCents:300000,mode:'optimize',current:{...presets.intel,psu:'psu550'}})");
  checkCompatible(app,underpowered,300000,'any');assert.equal(underpowered.selection.psu,'psu750');assert.equal(underpowered.retained,7);
});
test('FROST budget: previews do not mutate the workbench, cart, comparison or premium data',()=>{
  const core=JSON.stringify({build:{cpu:'r5'},cart:[{id:'r5',qty:2}],compare:['r5','r7']});
  const app=load({core});
  const before=plain(app.run('({build,cart,compare})'));
  app.run("findBudgetBuild({budgetCents:200000});findBudgetBuild({budgetCents:200000,mode:'optimize'})");
  assert.deepEqual(plain(app.run('({build,cart,compare})')),before);assert.equal(app.writes.length,0);
  assert.equal(app.storage.get('frost-pc-v1'),core);assert.equal(app.storage.get('frost-pc-premium-demo-v1'),'preserve premium data');
  app.run("saveBudgetPreferences({budget:'2200.10',color:'silver'})");
  assert.deepEqual(app.writes,['frost-pc-budget-v1']);assert.equal(app.storage.get('frost-pc-v1'),core);
  assert.equal(app.storage.get('frost-pc-premium-demo-v1'),'preserve premium data');
  const restored=load({preferences:app.storage.get('frost-pc-budget-v1')});assert.deepEqual(plain(restored.run('readBudgetPreferences()')),{budget:'2200.1',color:'silver'});
});
test('FROST budget: invalid state, requests and blocked storage recover without blocking recommendations',()=>{
  for(const preferences of [null,'{bad','null','42','[]','{"budget":-4,"color":"black"}'])assert.deepEqual(plain(load({preferences}).run('readBudgetPreferences()')),{budget:'2000',color:'any'});
  const app=load({blocked:true});assert.deepEqual(plain(app.run('readBudgetPreferences()')),{budget:'2000',color:'any'});
  assert.doesNotThrow(()=>app.run("saveBudgetPreferences({budget:'2000',color:'white'})"));
  checkCompatible(app,app.run('findBudgetBuild({budgetCents:200000})'),200000,'any');
  for(const request of ['{}','{budgetCents:NaN}','{budgetCents:Infinity}','{budgetCents:200000.1}','{budgetCents:-1}','{budgetCents:10000001}',"{budgetCents:200000,mode:'unknown'}"])assert.equal(app.run(`findBudgetBuild(${request}).reason`),'invalid');
});
test('FROST budget: assessment of an explicit selection and stale signatures never mutate live state',()=>{
  const app=load();const before=app.run('budgetBuildSignature(build)');
  assert.equal(app.run('assessBuild(presets.intel).issues.length'),0);
  assert.equal(app.run('budgetBuildSignature(build)'),before);
  assert.notEqual(app.run("budgetBuildSignature({...build,cpu:'i5'})"),before);
  const result=app.run('findBudgetBuild({budgetCents:200000})');
  result.selection.cpu='invalid';
  assert.equal(app.run('findBudgetBuild({budgetCents:200000}).selection.cpu'),'r5','Editing a returned preview cannot corrupt cached candidate IDs');
});

test('FROST budget UI: applying a preview updates only the workbench and preserves cart/comparison/saves',()=>{
  const core=JSON.stringify({build:{cpu:'r5'},cart:[{id:'r7',qty:2}],compare:['r5','r7']});
  const app=load({core,ui:true});const before=plain(app.run('({cart,compare})'));
  app.run("runBudgetTool('recommend')");
  assert.equal(app.element('#budget-result').hidden,false);
  assert.equal(app.element('#budget-parts').children.length,8);
  assert.equal(app.run('build.gpu'),'','Generating a preview does not change the workbench');
  app.run('applyBudgetBuild()');
  assert.equal(app.run('assessBuild().total'),198871);
  assert.deepEqual(plain(app.run('({cart,compare})')),before);
  assert.equal(app.storage.get('frost-pc-premium-demo-v1'),'preserve premium data');
  assert.equal(app.element('#apply-budget-build').disabled,true);
  assert.match(app.element('#budget-message').textContent,/Applied all eight parts/);
  assert.equal(app.element('#budget-result').hidden,false,'A self-generated build event does not erase the applied result');
  assert.equal(app.element('#slot-cpu').focused,true);
});
test('FROST budget UI: edited preferences or live workbench changes invalidate previews before apply',()=>{
  const app=load({ui:true});const before=app.run('budgetBuildSignature(build)');
  app.run("runBudgetTool('optimize')");app.element('#pc-budget').value='1500';
  app.run('applyBudgetBuild()');
  assert.equal(app.run('budgetBuildSignature(build)'),before);
  assert.equal(app.element('#budget-result').hidden,true);
  assert.match(app.element('#budget-message').textContent,/changed/);
  app.element('#pc-budget').value='2000';app.run("runBudgetTool('recommend');selectPart('i5')");
  assert.equal(app.element('#budget-result').hidden,true,'Normal workbench rendering emits invalidation');
  assert.equal(app.run('budgetPreview'),null);
  app.run('applyBudgetBuild()');assert.equal(app.run('build.cpu'),'i5','A stale preview cannot overwrite a newer selection');
  app.run("runBudgetTool('recommend')");app.element('#build-color').value='silver';app.run('budgetPreferencesChanged()');
  assert.equal(app.element('#budget-result').hidden,true);assert.equal(app.run('budgetPreview'),null);
});
test('FROST budget UI: an impossible or invalid budget hides prior results without replacing the build',()=>{
  const app=load({ui:true});const before=app.run('budgetBuildSignature(build)');
  app.run("runBudgetTool('recommend')");
  app.element('#pc-budget').value='1000';app.run("runBudgetTool('optimize')");
  assert.equal(app.element('#budget-result').hidden,true);assert.match(app.element('#budget-message').textContent,/\$1,593\.21/);
  app.element('#pc-budget').value='';app.run("runBudgetTool('recommend')");
  assert.equal(app.element('#pc-budget').attributes['aria-invalid'],'true');
  assert.equal(app.element('#pc-budget').focused,true);
  assert.equal(app.run('budgetBuildSignature(build)'),before);
  assert.equal(app.run('budgetPreview'),null);
});
