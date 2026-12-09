/* Run from repository root: node --test tests/logic.test.cjs
 * Isolates the applications' data and business rules without adding runtime dependencies.
 * Deployment verification is recorded in docs/VALIDATION.md.
 */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const projects=['frost-pc'];

function load(project,{stored=null,blocked=false}={}){
  const elements=new Map();
  const element=selector=>{if(!elements.has(selector))elements.set(selector,{value:selector.includes('sort')?'featured':'',textContent:'',innerHTML:'',hidden:false,open:false,disabled:false,style:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},focus(){},showModal(){this.open=true;},close(){this.open=false;}});return elements.get(selector);};
  const context=vm.createContext({document:{querySelector:element,querySelectorAll:()=>[],activeElement:null},window:{addEventListener(){}},localStorage:{getItem(){if(blocked)throw Error('Storage blocked');return stored;},setItem(){if(blocked)throw Error('Storage blocked');}},setTimeout:()=>0,clearTimeout(){},Intl,Date,console});
  const source=fs.readFileSync(path.join(root,'app.js'),'utf8');
  const marker=project==='frost-pc'?"document.addEventListener('change'":"document.addEventListener('click'";
  assert.ok(source.includes(marker),'Application initialization boundary exists');
  vm.runInContext(source.slice(0,source.indexOf(marker)),context,{filename:project+'/app.js'});
  return{run:expression=>vm.runInContext(expression,context),element};
}
const plain=value=>JSON.parse(JSON.stringify(value));

for(const project of projects){
  test(`${project}: complete JavaScript parses and files are independent`,()=>{
    new vm.Script(fs.readFileSync(path.join(root,'app.js'),'utf8'));
    for(const file of ['index.html','styles.css','app.js','README.md'])assert.ok(fs.statSync(path.join(root,file)).size>0);
    const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);assert.equal(new Set(ids).size,ids.length,'No duplicate static IDs');
    for(const [,ref] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)){
      if(/^(?:https?:|data:|#)/.test(ref))continue;
      assert.ok(!ref.startsWith('../'),'No dependency on sibling project');
      assert.ok(fs.existsSync(path.resolve(root,ref.split('#')[0])),`Local reference exists: ${ref}`);
    }
  });
  test(`${project}: corrupted, primitive and unavailable storage recover safely`,()=>{
    for(const stored of ['{bad json','null','42','"text"','[]'])assert.doesNotThrow(()=>load(project,{stored}));
    assert.doesNotThrow(()=>load(project,{blocked:true}));
  });
}

test('FROST: balanced preset totals exactly in integer CAD cents',()=>{
  const app=load('frost-pc');const result=app.run('assessBuild()');assert.equal(result.subtotal,185992);assert.equal(result.tax,24179);assert.equal(result.total,210171);assert.equal(result.draw,385);assert.equal(result.issues.length,0);assert.equal(result.missing.length,0);
});
test('FROST: socket, memory, power and incomplete-build checks detect mismatches',()=>{
  const app=load('frost-pc');assert.ok(app.run("build.cpu='i5';assessBuild().issues.some(issue=>issue.includes('LGA1700'))"));
  assert.ok(app.run("build={...presets.balanced,ram:'vengeance32'};assessBuild().issues.some(issue=>issue.includes('DDR4'))"));
  assert.ok(app.run("build={...presets.intel,psu:'psu550'};assessBuild().issues.some(issue=>issue.includes('700W'))"));
  assert.equal(app.run("build={...presets.balanced,storage:''};assessBuild().missing[0].id"),'storage');
});
test('FROST: tax rounds once per subtotal and quantity arithmetic stays exact',()=>{
  const app=load('frost-pc');assert.deepEqual(plain(app.run('totals(1)')),{subtotal:1,tax:0,total:1});assert.deepEqual(plain(app.run('totals(185992+24999)')),{subtotal:210991,tax:27429,total:238420});
});
test('FROST: malformed carts normalize and same-category comparison is preserved',()=>{
  const app=load('frost-pc',{stored:JSON.stringify({cart:[{id:'r5',qty:7},{id:'r5',qty:9},{id:'i5',qty:-1},{id:'unknown',qty:2},{id:'r7',qty:1.2},null],build:{cpu:'4070',gpu:'4070'},compare:['r5','4070','r7']})});assert.deepEqual(plain(app.run('cart')),[{id:'r5',qty:10}]);assert.deepEqual(plain(app.run('compare')),['r5','r7']);assert.equal(app.run('build.cpu'),'');assert.equal(app.run('build.gpu'),'4070');
});
test('FROST: cart caps quantities and whole-build additions are atomic at the cap',()=>{
  const app=load('frost-pc');app.run("for(let index=0;index<11;index++)addCart('r5')");assert.equal(app.run('cart[0].qty'),10);app.run('addBuildToCart()');assert.equal(app.run('cart.length'),1,'A blocked build adds no partial items');
});


test('FROST: bundled artwork is present',()=>{const app=load('frost-pc');for(const file of app.run("categories.map(cat=>cat.image+'.svg')"))assert.ok(fs.existsSync(path.join(root,'assets',file)));});
