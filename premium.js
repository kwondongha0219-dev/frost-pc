'use strict';

// Local preview state is never evidence of a paid subscription or entitlement.
// Real billing would require a separate authenticated backend and verified webhooks.
const premiumStorageKey='frost-pc-premium-demo-v1';
const premiumSaveLimit=20;
let premiumStorageAvailable=true;
function premiumParts(value){
  if(!value||typeof value!=='object'||Array.isArray(value))return {};
  return Object.fromEntries(categories.filter(cat=>find(value[cat.id])?.category===cat.id).map(cat=>[cat.id,value[cat.id]]));
}
function normalizePremiumState(value){
  const source=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  const previewActive=source.previewActive===true;
  const seen=new Set();const builds=[];
  if(Array.isArray(source.builds))for(const entry of source.builds){
    if(builds.length>=premiumSaveLimit)break;
    if(!entry||typeof entry.id!=='string'||!entry.id.trim()||entry.id.length>80||seen.has(entry.id)||typeof entry.name!=='string')continue;
    const name=entry.name.trim().slice(0,60);const parts=premiumParts(entry.parts);
    if(!name||!Object.keys(parts).length)continue;
    seen.add(entry.id);builds.push({id:entry.id,name,parts});
  }
  return {previewActive,theme:previewActive&&source.theme==='aurora'?'aurora':'standard',builds};
}
function readPremiumState(){
  let stored;
  try{stored=localStorage.getItem(premiumStorageKey);}
  catch{premiumStorageAvailable=false;return normalizePremiumState(null);}
  try{return normalizePremiumState(JSON.parse(stored));}
  catch{return normalizePremiumState(null);}
}
let premiumState=readPremiumState();
function persistPremiumState(){
  try{localStorage.setItem(premiumStorageKey,JSON.stringify(premiumState));premiumStorageAvailable=true;}
  catch{premiumStorageAvailable=false;}
}
function startPremiumPreview(){premiumState.previewActive=true;persistPremiumState();}
function endPremiumPreview(){premiumState.previewActive=false;premiumState.theme='standard';persistPremiumState();}
function storePremiumBuild(name){
  if(!premiumState.previewActive)return {ok:false,message:'Start the free premium preview to save a named build.'};
  if(typeof name!=='string'||!name.trim())return {ok:false,message:'Give your build a name first.'};
  const parts=premiumParts(build);
  if(!Object.keys(parts).length)return {ok:false,message:'Add at least one component to your workbench first.'};
  if(premiumState.builds.length>=premiumSaveLimit)return {ok:false,message:'All 20 local save slots are full. Remove a saved build to make room.'};
  let id;do{id=`build-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;}while(premiumState.builds.some(entry=>entry.id===id));
  premiumState.builds.push({id,name:name.trim().slice(0,60),parts});persistPremiumState();
  return {ok:true,message:premiumStorageAvailable?'Build saved on this device.':'Build saved for this visit only. Browser storage is unavailable.'};
}

// Premium UI initialization.
function premiumFeedback(message){$('#premium-feedback').textContent=message;}
function renderPremium(){
  const active=premiumState.previewActive;
  document.documentElement.dataset.premiumTheme=active?premiumState.theme:'standard';
  $('#premium-status').textContent=active?'Premium demo active · free preview, no billing or renewal.':'Free plan · your builder, comparisons and cart remain available.';
  $('#open-premium').textContent=active?'View premium demo details':'Preview premium · demo checkout';
  $('#end-premium').hidden=!active;
  $('#saved-build-name').disabled=!active;$('#save-premium-build').disabled=!active;
  $('#premium-theme').disabled=!active;$('#premium-theme').value=premiumState.theme;
  $('#premium-storage-note').textContent=premiumStorageAvailable?'Local storage only. No account, cloud backup or syncing. Clearing browser data removes saved builds. Ending the preview keeps existing saves available.':'Browser storage is unavailable. Preview settings and named builds last only for this visit. Your free builder still works.';
  $('#start-premium').textContent=active?'Return to free premium preview':'Start free premium preview';
  const container=$('#saved-builds');container.replaceChildren();
  if(!premiumState.builds.length){const empty=document.createElement('p');empty.className='saved-build-empty';empty.textContent=active?'Your collection is ready. Name and save your current build above.':'Try the free premium preview to create a collection of named builds.';container.append(empty);return;}
  for(const entry of premiumState.builds){
    const card=document.createElement('article');card.className='saved-build-card';
    const heading=document.createElement('h4');heading.textContent=entry.name;
    const summary=document.createElement('p');const count=Object.keys(entry.parts).length;const subtotal=Object.values(entry.parts).reduce((sum,id)=>sum+find(id).price,0);
    summary.textContent=`${count} of 8 parts · ${cad(subtotal)} CAD before demo tax`;
    const actions=document.createElement('div');actions.className='saved-build-actions';
    for(const [action,label] of [['load','Load into workbench'],['remove','Remove save']]){const button=document.createElement('button');button.type='button';button.className=action==='load'?'button':'subtle-button';button.dataset.savedAction=action;button.dataset.savedId=entry.id;button.textContent=label;button.setAttribute('aria-label',`${label}: ${entry.name}`);actions.append(button);}
    const renameForm=document.createElement('form');renameForm.className='saved-build-rename';renameForm.dataset.savedId=entry.id;
    const input=document.createElement('input');input.type='text';input.name='buildName';input.value=entry.name;input.maxLength=60;input.required=true;input.setAttribute('aria-label',`Rename saved build: ${entry.name}`);
    const rename=document.createElement('button');rename.type='submit';rename.className='subtle-button';rename.textContent='Rename';
    renameForm.append(input,rename);card.append(heading,summary,actions,renameForm);container.append(card);
  }
}
$('#open-premium').addEventListener('click',()=>{renderPremium();openDialog($('#premium-dialog'));});
$('#keep-free').addEventListener('click',()=>$('#premium-dialog').close());
$('#start-premium').addEventListener('click',()=>{
  startPremiumPreview();renderPremium();$('#premium-dialog').close();
  premiumFeedback('Free premium preview started. No payment was taken and no subscription was created.');
  $('#saved-build-name').focus();
});
$('#end-premium').addEventListener('click',()=>{
  endPremiumPreview();renderPremium();premiumFeedback('Preview ended. No subscription existed or needed cancelling. Your saved builds and free workbench are still available.');$('#open-premium').focus({preventScroll:true});
});
$('#save-build-form').addEventListener('submit',event=>{
  event.preventDefault();const result=storePremiumBuild($('#saved-build-name').value);renderPremium();premiumFeedback(result.message);
  if(result.ok)$('#saved-build-name').value='';$('#saved-build-name').focus({preventScroll:true});
});
$('#premium-theme').addEventListener('change',event=>{
  if(!premiumState.previewActive)return;
  premiumState.theme=event.target.value==='aurora'?'aurora':'standard';persistPremiumState();renderPremium();premiumFeedback(`${premiumState.theme==='aurora'?'Aurora':'FROST standard'} theme selected.`);
});
$('#saved-builds').addEventListener('click',event=>{
  const button=event.target.closest('button[data-saved-action]');if(!button)return;
  const entry=premiumState.builds.find(item=>item.id===button.dataset.savedId);if(!entry)return;
  if(button.dataset.savedAction==='load'){
    build=Object.fromEntries(categories.map(cat=>[cat.id,entry.parts[cat.id]||'']));save();renderBuild();renderProducts();
    premiumFeedback(`Loaded ${entry.name}. The previous workbench was replaced; your cart is unchanged.`);
    $('#slot-cpu').focus();toast('Saved build loaded into your workbench.');
  }
  if(button.dataset.savedAction==='remove'){
    premiumState.builds=premiumState.builds.filter(item=>item!==entry);persistPremiumState();renderPremium();premiumFeedback(`Removed ${entry.name} from your collection. Your workbench is unchanged.`);
    ($('#saved-builds button')||$('#open-premium')).focus({preventScroll:true});
  }
});
$('#saved-builds').addEventListener('submit',event=>{
  event.preventDefault();const entry=premiumState.builds.find(item=>item.id===event.target.dataset.savedId);if(!entry)return;
  const name=event.target.elements.buildName.value.trim().slice(0,60);if(!name){premiumFeedback('Give your saved build a name.');return;}
  entry.name=name;persistPremiumState();renderPremium();premiumFeedback('Saved build renamed.');
  const forms=$('#saved-builds').querySelectorAll('form');const index=premiumState.builds.indexOf(entry);forms[index]?.querySelector('input').focus({preventScroll:true});
});
renderPremium();
