/* Optional Node.js 20+ deployment checks; no installed packages required. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
function files(dir=root){return fs.readdirSync(dir,{withFileTypes:true}).filter(entry=>entry.name!=='.git').flatMap(entry=>{const file=path.join(dir,entry.name);assert.ok(!entry.isSymbolicLink(),'Branch publishing uses ordinary files, not symlinks');return entry.isDirectory()?files(file):[file];});}
const inventory=files();
function localReference(ref,from,{fragment=false,externalLink=false}={}){
  if(!ref||/^data:/i.test(ref))return;
  if(externalLink && ref==='https://www.cloudflare.com/privacypolicy/')return;
  assert.ok(!/^(?:https?:|\/\/)/i.test(ref),'Runtime dependencies must remain bundled locally');
  assert.ok(!/^(?:\/|\\|file:)/i.test(ref),'Project paths must remain relative');
  const [resource,hash]=ref.split('#');
  const pathname=decodeURIComponent(resource.split('?')[0]);
  const target=pathname?path.resolve(path.dirname(from),pathname):from;
  const relative=path.relative(root,target);
  assert.ok(!relative.startsWith('..')&&!path.isAbsolute(relative),'A project cannot depend on its siblings');
  let folder=root;
  for(const part of relative.split(path.sep).filter(Boolean)){
    assert.ok(fs.readdirSync(folder).includes(part),`Case-sensitive local reference exists: ${relative}`);
    folder=path.join(folder,part);
  }
  assert.ok(fs.statSync(target).isFile(),`Reference is a file: ${relative}`);
  if(fragment&&hash&&target.endsWith('.html')){
    const html=fs.readFileSync(target,'utf8');
    const id=decodeURIComponent(hash);
    const ordinary=html.includes(`id="${id}"`);
    const route=html.includes(`id="view-${id}"`)&&html.includes(`data-nav="${id}"`);
    assert.ok(ordinary||route,`Anchor or dashboard route exists: ${id}`);
  }
}
test('Pages: entry, HTML anchors and CSS assets resolve under a project URL prefix',()=>{
  assert.equal(fs.statSync(path.join(root,'.nojekyll')).size,0);
  assert.ok(fs.existsSync(path.join(root,'index.html')));
  for(const file of inventory){
    const text=['.html','.css'].includes(path.extname(file))?fs.readFileSync(file,'utf8'):'';
    if(file.endsWith('.html'))for(const [,attribute,ref] of text.matchAll(/\b(src|href|action)="([^"]+)"/g))localReference(ref,file,{fragment:true,externalLink:attribute==='href'});
    if(file.endsWith('.css'))for(const match of text.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/g))localReference((match[1]??match[2]??match[3]).trim(),file);
  }
});
test('Pages: README and feature/validation guide links resolve locally',()=>{
  for(const file of inventory.filter(file=>file.endsWith('.md'))){
    const text=fs.readFileSync(file,'utf8').replace(/```[\s\S]*?```/g,'');
    for(const [,ref] of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)){
      if(/^https:\/\//.test(ref))continue;
      localReference(ref.replace(/^<|>$/g,''),file);
    }
  }
});
test('Pages: publication tree excludes local configuration, credentials and private file paths',()=>{
  const privateRoots=['Users','home'].map(name=>'/'+name+'/');
  for(const file of inventory){
    const name=path.basename(file);
    assert.ok(!/^(?:\.env(?:\..*)?|\.DS_Store|HANDOFF\.md)$/.test(name),`Excluded local file: ${name}`);
    assert.ok(!/\.(?:pem|key|zip)$/i.test(name),`Excluded private/generated file: ${name}`);
    if(!/\.(?:html|css|js|cjs|md|txt)$/.test(name))continue;
    const text=fs.readFileSync(file,'utf8');
    assert.ok(privateRoots.every(prefix=>!text.includes(prefix)),'No machine-specific home paths');
    assert.doesNotMatch(text,/\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk_(?:test|live)_[A-Za-z0-9]{12,}|AKIA[A-Z0-9]{16})\b/);
    assert.doesNotMatch(text,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/);
  }
});
