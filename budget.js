'use strict';

const budgetStorageKey='frost-pc-budget-v1';
const budgetMaxCents=10000000;
const budgetColors=['any','white','silver'];
// Illustrative gaming-first ordering, not benchmark data or an FPS model.
const budgetRanks={gpu:{'4060':1,'7800':2,'4070':3},cpu:{r5:1,i5:2,r7:3},ram:{vengeance32:1,fury32:2,crucial64:3},storage:{ssd1:1,ssd2:2}};

function parseBudgetCents(value){
  if(typeof value!=='string'&&typeof value!=='number')return null;
  const text=String(value).trim();
  if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(text))return null;
  const [whole,fraction='']=text.split('.');
  const cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));
  return cents>0&&cents<=budgetMaxCents?cents:null;
}
function normalizeBudgetPreferences(value){
  const source=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  const cents=parseBudgetCents(source.budget);
  return {budget:cents===null?'2000':String(cents/100),color:budgetColors.includes(source.color)?source.color:'any'};
}
function readBudgetPreferences(){
  try{return normalizeBudgetPreferences(JSON.parse(localStorage.getItem(budgetStorageKey)));}
  catch{return normalizeBudgetPreferences(null);}
}
function saveBudgetPreferences(value){
  try{localStorage.setItem(budgetStorageKey,JSON.stringify(normalizeBudgetPreferences(value)));}
  catch{/* Recommendations also work when browser storage is unavailable. */}
}
function budgetSelection(value){
  const source=value&&typeof value==='object'?value:{};
  return Object.fromEntries(categories.map(cat=>[cat.id,find(source[cat.id])?.category===cat.id?source[cat.id]:'']));
}
function budgetBuildSignature(selection){return JSON.stringify(budgetSelection(selection));}
function budgetPriority(selection){
  return (budgetRanks.gpu[selection.gpu]||0)*1000+(budgetRanks.cpu[selection.cpu]||0)*100+(budgetRanks.ram[selection.ram]||0)*10+(budgetRanks.storage[selection.storage]||0);
}
let budgetCandidateCache;
function budgetCandidates(){
  if(budgetCandidateCache)return budgetCandidateCache;
  const choices=categories.map(cat=>products.filter(part=>part.category===cat.id));
  const candidates=[];
  function visit(index,selection){
    if(index===categories.length){
      const assessment=assessBuild(selection);
      if(!assessment.missing.length&&!assessment.issues.length)candidates.push({selection:{...selection},assessment,priority:budgetPriority(selection),key:categories.map(cat=>selection[cat.id]).join('|')});
      return;
    }
    for(const part of choices[index]){selection[categories[index].id]=part.id;visit(index+1,selection);}
  }
  visit(0,{});budgetCandidateCache=candidates;return candidates;
}
function findBudgetBuild({budgetCents,color='any',mode='recommend',current=build}={}){
  if(!Number.isInteger(budgetCents)||budgetCents<1||budgetCents>budgetMaxCents||!budgetColors.includes(color)||!['recommend','optimize'].includes(mode))return {ok:false,reason:'invalid'};
  const baseline=budgetSelection(current);
  const all=budgetCandidates();
  const candidates=color==='any'?all:all.filter(candidate=>find(candidate.selection.case).color===color);
  if(!candidates.length)return {ok:false,reason:'unavailable'};
  const minimumTotal=Math.min(...candidates.map(candidate=>candidate.assessment.total));
  const minimumAny=Math.min(...all.map(candidate=>candidate.assessment.total));
  const matches=candidates.filter(candidate=>candidate.assessment.total<=budgetCents);
  if(!matches.length)return {ok:false,reason:'budget',minimumTotal,minimumAny,shortfall:minimumTotal-budgetCents};
  const kept=selection=>categories.filter(cat=>baseline[cat.id]&&baseline[cat.id]===selection[cat.id]).length;
  // Fewest replacements first for Optimize; both modes then use sample priorities,
  // lower all-in cost, and finally a stable ID tie-break. No state is mutated.
  matches.sort((left,right)=>(mode==='optimize'?kept(right.selection)-kept(left.selection):0)||right.priority-left.priority||left.assessment.total-right.assessment.total||(left.key<right.key?-1:left.key>right.key?1:0));
  const chosen=matches[0];
  const changes=categories.filter(cat=>baseline[cat.id]!==chosen.selection[cat.id]).map(cat=>({category:cat.id,from:baseline[cat.id],to:chosen.selection[cat.id]}));
  return {ok:true,mode,color,budgetCents,selection:{...chosen.selection},assessment:chosen.assessment,changes,retained:kept(chosen.selection),original:assessBuild(baseline),sourceSignature:budgetBuildSignature(baseline)};
}

// Budget UI initialization.
let budgetPreview=null;
let applyingBudgetPreview=false;
function clearBudgetPreview(message){
  budgetPreview=null;$('#budget-result').hidden=true;$('#budget-message').textContent=message;
}
function budgetColorNote(color){
  if(color==='silver')return 'Silver case with white cooling: no silver cooler exists in the sample catalog. Other component colors are unspecified.';
  if(color==='white')return 'White case and white cooling are available. Other component colors are unspecified; this is not an all-white parts guarantee.';
  return 'Color selects the case. The only sample cooler is white; other component colors are unspecified. Illustrations are representative.';
}
function renderBudgetPreview(result){
  $('#budget-result').hidden=false;
  $('#budget-result-title').textContent=result.mode==='optimize'?'Your optimized sample build.':'Your recommended sample PC.';
  $('#budget-subtotal').textContent=cad(result.assessment.subtotal);
  $('#budget-tax').textContent=cad(result.assessment.tax);
  $('#budget-total').textContent=cad(result.assessment.total);
  $('#budget-left').textContent=`${cad(result.budgetCents-result.assessment.total)} CAD`;
  const replacements=result.changes.filter(change=>change.from).length;
  const added=result.changes.length-replacements;
  const selectedCount=8-result.original.missing.length;
  let description=result.changes.length?`${replacements} replacement${replacements===1?'':'s'} and ${added} addition${added===1?'':'s'} versus your workbench.`:'Your workbench already matches this pick. No changes needed.';
  if(result.mode==='optimize'&&result.changes.length)description=`Keeps ${result.retained} of ${selectedCount} selected parts. ${description}`;
  if(!result.original.missing.length&&result.changes.length){
    const savings=result.original.total-result.assessment.total;
    description+=` Current ${cad(result.original.total)} → proposed ${cad(result.assessment.total)} CAD.${savings>0?` Saves ${cad(savings)} CAD including demo tax.`:''}`;
  }
  $('#budget-changes').textContent=description;
  const list=$('#budget-parts');list.replaceChildren();
  for(const cat of categories){
    const part=find(result.selection[cat.id]);
    const row=document.createElement('li');row.className='budget-part';
    const label=document.createElement('span');label.className='budget-part-category';label.textContent=cat.name;
    const copy=document.createElement('div');const name=document.createElement('strong');name.textContent=part.name;copy.append(name);
    if(result.mode==='optimize'){
      const change=result.changes.find(item=>item.category===cat.id);const note=document.createElement('small');
      note.textContent=change?(change.from?`Replaces ${find(change.from).name}`:'Fills an empty slot'):'Kept from your workbench';copy.append(note);
    }
    const price=document.createElement('span');price.className='budget-part-price';price.textContent=cad(part.price);
    row.append(label,copy,price);list.append(row);
  }
  const caseColor=find(result.selection.case).color;
  $('#budget-result-note').textContent=budgetColorNote(caseColor);
  $('#apply-budget-build').disabled=!result.changes.length;
  $('#apply-budget-build').textContent=result.changes.length?'Apply to workbench':'Already in your workbench';
  $('#budget-message').textContent=`${result.mode==='optimize'?'Optimization':'Recommendation'} ready: ${cad(result.assessment.total)} CAD including demo tax. Your workbench has not changed.`;
  $('#budget-result-title').focus();
}
function runBudgetTool(mode){
  const budgetCents=parseBudgetCents($('#pc-budget').value);const color=$('#build-color').value;
  $('#pc-budget').removeAttribute('aria-invalid');$('#build-color').removeAttribute('aria-invalid');
  if(budgetCents===null){clearBudgetPreview('Enter a budget from $0.01 to $100,000 CAD, with up to two decimal places.');$('#pc-budget').setAttribute('aria-invalid','true');$('#pc-budget').focus();return;}
  if(!budgetColors.includes(color)){clearBudgetPreview('Choose an available case color.');$('#build-color').setAttribute('aria-invalid','true');$('#build-color').focus();return;}
  saveBudgetPreferences({budget:$('#pc-budget').value,color});
  const result=findBudgetBuild({budgetCents,color,mode});
  if(!result.ok){
    let message='No complete build is available for these preferences in this sample catalog.';
    if(result.reason==='budget')message=`No complete ${color==='any'?'':color+'-case '}build fits this budget. The lowest sample total is ${cad(result.minimumTotal)} CAD including demo tax; you are ${cad(result.shortfall)} short.${color!=='any'&&result.minimumAny<result.minimumTotal?` Any color starts at ${cad(result.minimumAny)} CAD.`:''}`;
    clearBudgetPreview(message);return;
  }
  budgetPreview=result;renderBudgetPreview(result);
}
function applyBudgetBuild(){
  if(!budgetPreview)return;
  if(budgetBuildSignature(build)!==budgetPreview.sourceSignature||parseBudgetCents($('#pc-budget').value)!==budgetPreview.budgetCents||$('#build-color').value!==budgetPreview.color){clearBudgetPreview('Your workbench or preferences changed. Generate a fresh preview before applying.');return;}
  const check=assessBuild(budgetPreview.selection);
  if(check.issues.length||check.missing.length||check.total>budgetPreview.budgetCents){clearBudgetPreview('This preview is no longer valid. Generate a fresh recommendation.');return;}
  applyingBudgetPreview=true;
  try{build={...budgetPreview.selection};save();renderBuild();renderProducts();}
  finally{applyingBudgetPreview=false;}
  $('#apply-budget-build').disabled=true;$('#apply-budget-build').textContent='Applied to workbench';
  $('#budget-message').textContent=`Applied all eight parts at ${cad(check.total)} CAD including demo tax. Your cart and named saves are unchanged.`;
  $('#slot-cpu').focus();toast('Budget build applied to your workbench.');
}
const budgetPreferences=readBudgetPreferences();
$('#pc-budget').value=budgetPreferences.budget;$('#build-color').value=budgetPreferences.color;
$('#budget-color-note').textContent=budgetColorNote(budgetPreferences.color);
$('#budget-form').addEventListener('submit',event=>{event.preventDefault();runBudgetTool('recommend');});
$('#optimize-build').addEventListener('click',()=>runBudgetTool('optimize'));
$('#apply-budget-build').addEventListener('click',applyBudgetBuild);
function budgetPreferencesChanged(){
  clearBudgetPreview('Preferences changed. Preview a new recommendation or optimization.');
  $('#pc-budget').removeAttribute('aria-invalid');$('#build-color').removeAttribute('aria-invalid');
  $('#budget-color-note').textContent=budgetColorNote($('#build-color').value);
  if(parseBudgetCents($('#pc-budget').value)!==null)saveBudgetPreferences({budget:$('#pc-budget').value,color:$('#build-color').value});
}
$('#pc-budget').addEventListener('input',budgetPreferencesChanged);
$('#build-color').addEventListener('change',budgetPreferencesChanged);
document.addEventListener('frost:buildchange',()=>{if(budgetPreview&&!applyingBudgetPreview)clearBudgetPreview('Your workbench changed. Generate a fresh preview to use its latest parts.');});
