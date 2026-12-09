'use strict';

// Prices are integer cents, not floating-point dollars. This is sample inventory.
const categories=[{id:'cpu',name:'CPU',plural:'Processors',image:'cpu'},{id:'gpu',name:'Graphics card',plural:'Graphics cards',image:'gpu'},{id:'ram',name:'Memory',plural:'Memory',image:'ram'},{id:'motherboard',name:'Motherboard',plural:'Motherboards',image:'motherboard'},{id:'storage',name:'Storage',plural:'Storage',image:'storage'},{id:'psu',name:'Power supply',plural:'Power supplies',image:'psu'},{id:'case',name:'Case',plural:'Cases',image:'case'},{id:'cooler',name:'CPU cooler',plural:'Cooling',image:'cooler'}];
const products=[
  {id:'r7',category:'cpu',brand:'AMD',name:'Ryzen 7 7800X3D',price:48999,spec:'8 cores · 16 threads · AM5',detail:'A gaming-focused eight-core processor with stacked cache. Sample specifications: 120W TDP and DDR5 memory support.',socket:'AM5',memory:['DDR5'],watts:120,badge:'GAMING FAVOURITE'},
  {id:'r5',category:'cpu',brand:'AMD',name:'Ryzen 5 7600',price:24999,spec:'6 cores · 12 threads · AM5',detail:'An efficient six-core foundation for a balanced gaming system. Sample specifications: 65W TDP and DDR5 memory support.',socket:'AM5',memory:['DDR5'],watts:65,badge:'BALANCED PICK'},
  {id:'i5',category:'cpu',brand:'Intel',name:'Core i5-14600K',price:37999,spec:'14 cores · 20 threads · LGA1700',detail:'A hybrid-core processor for gaming and multitasking. The demo uses 181W maximum turbo power for its power budget.',socket:'LGA1700',memory:['DDR4','DDR5'],watts:181,badge:'MULTITASK READY'},
  {id:'4070',category:'gpu',brand:'NVIDIA',name:'GeForce RTX 4070 SUPER',price:79999,spec:'12GB GDDR6X · 220W',detail:'A capable 1440p-class graphics card with 12GB of dedicated memory. All artwork is a representative original illustration.',watts:220,badge:'1440P SWEET SPOT'},
  {id:'7800',category:'gpu',brand:'AMD',name:'Radeon RX 7800 XT',price:67999,spec:'16GB GDDR6 · 263W',detail:'A generous 16GB frame buffer and strong raster performance make this a compelling gaming component in our demo catalog.',watts:263,badge:'MORE VIDEO MEMORY'},
  {id:'4060',category:'gpu',brand:'NVIDIA',name:'GeForce RTX 4060',price:39999,spec:'8GB GDDR6 · 115W',detail:'An efficient entry point for a 1080p gaming build, with a compact power budget and 8GB of dedicated memory.',watts:115,badge:'EFFICIENT BY DESIGN'},
  {id:'fury32',category:'ram',brand:'Kingston',name:'FURY Beast 32GB',price:12999,spec:'2 × 16GB · DDR5-6000',detail:'A matched two-stick DDR5 kit with low-profile heat spreaders. Requires a DDR5 motherboard.',memory:'DDR5',badge:'LOW PROFILE'},
  {id:'vengeance32',category:'ram',brand:'Corsair',name:'Vengeance LPX 32GB',price:8999,spec:'2 × 16GB · DDR4-3600',detail:'A matched two-stick DDR4 memory kit. DDR4 and DDR5 are different physical standards and cannot be interchanged.',memory:'DDR4',badge:'DDR4 ESSENTIAL'},
  {id:'crucial64',category:'ram',brand:'Crucial',name:'Pro 64GB',price:22999,spec:'2 × 32GB · DDR5-5600',detail:'Extra memory capacity for content creation alongside gaming. Requires a DDR5 motherboard.',memory:'DDR5',badge:'ROOM TO CREATE'},
  {id:'b650',category:'motherboard',brand:'MSI',name:'B650 Gaming Plus WiFi',price:22999,spec:'AM5 · DDR5 · ATX',detail:'A full-size AM5 foundation for the AMD processors in this demonstration. Includes illustrative connectivity and WiFi features.',socket:'AM5',memory:'DDR5',form:'ATX',badge:'AM5 FOUNDATION'},
  {id:'b760d4',category:'motherboard',brand:'ASUS',name:'Prime B760-Plus D4',price:18999,spec:'LGA1700 · DDR4 · ATX',detail:'An Intel-platform motherboard for DDR4 memory. BIOS support must be verified separately for a real build.',socket:'LGA1700',memory:'DDR4',form:'ATX',badge:'INTEL + DDR4'},
  {id:'b760d5',category:'motherboard',brand:'ASUS',name:'TUF Gaming B760-Plus',price:20999,spec:'LGA1700 · DDR5 · ATX',detail:'An Intel-platform foundation with DDR5 memory support. This demo checks socket and memory standards only.',socket:'LGA1700',memory:'DDR5',form:'ATX',badge:'INTEL + DDR5'},
  {id:'ssd1',category:'storage',brand:'WD_BLACK',name:'SN770 1TB NVMe',price:8999,spec:'1TB · M.2 · PCIe 4.0',detail:'A compact M.2 NVMe solid-state drive for games and applications. All demo motherboards support the selected storage format.',badge:'FAST STARTS'},
  {id:'ssd2',category:'storage',brand:'Samsung',name:'990 PRO 2TB',price:15999,spec:'2TB · M.2 · PCIe 4.0',detail:'A larger solid-state drive for an expanding game library, using an M.2 PCIe 4.0 interface.',badge:'LIBRARY UPGRADE'},
  {id:'psu750',category:'psu',brand:'Corsair',name:'RM750e 750W',price:11999,spec:'750W · 80 PLUS Gold · Modular',detail:'A 750W modular power supply. The demo reserves a 25% margin above its estimated system draw.',capacity:750,badge:'CLEAN CABLING'},
  {id:'psu850',category:'psu',brand:'Seasonic',name:'Focus GX 850W',price:14999,spec:'850W · 80 PLUS Gold · Modular',detail:'Extra power headroom in a modular design. Real component connector requirements must be checked separately.',capacity:850,badge:'EXTRA HEADROOM'},
  {id:'psu550',category:'psu',brand:'Corsair',name:'CX550 550W',price:6999,spec:'550W · 80 PLUS Bronze',detail:'An entry-level 550W supply for lower-power combinations. The builder flags configurations that exceed its recommended capacity.',capacity:550,badge:'ESSENTIAL POWER'},
  {id:'aircase',category:'case',brand:'FROST',name:'Airflow Studio — White',price:13999,spec:'ATX mid-tower · Mesh intake',detail:'A fictional white airflow-focused chassis supporting ATX motherboards. GPU and radiator clearance are outside the demo checks.',supports:['ATX'],color:'white',badge:'SIGNATURE WHITE'},
  {id:'glasscase',category:'case',brand:'FROST',name:'Glass Studio — Silver',price:16999,spec:'ATX mid-tower · Panoramic glass',detail:'A fictional glass showcase chassis supporting ATX motherboards. The product illustration is representative.',supports:['ATX'],color:'silver',badge:'SHOW YOUR BUILD'},
  {id:'aio240',category:'cooler',brand:'FROST',name:'Flow 240 ARGB — White',price:9999,spec:'240mm liquid cooling · AM5 / LGA1700',detail:'A fictional 240mm all-in-one liquid cooler with included mounting for both CPU platforms in this catalog. Physical radiator fit is not checked.',sockets:['AM5','LGA1700'],color:'white',badge:'QUIETLY CAPABLE'}
];
const presets={balanced:{cpu:'r5',gpu:'4070',ram:'fury32',motherboard:'b650',storage:'ssd1',psu:'psu750',case:'aircase',cooler:'aio240'},performance:{cpu:'r7',gpu:'4070',ram:'crucial64',motherboard:'b650',storage:'ssd2',psu:'psu850',case:'glasscase',cooler:'aio240'},intel:{cpu:'i5',gpu:'7800',ram:'vengeance32',motherboard:'b760d4',storage:'ssd1',psu:'psu750',case:'aircase',cooler:'aio240'}};
const $=selector=>document.querySelector(selector);
const find=id=>products.find(product=>product.id===id);
const category=id=>categories.find(item=>item.id===id);
const cad=cents=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(cents/100);
const storageKey='frost-pc-v1';
function readState(){try{const saved=JSON.parse(localStorage.getItem(storageKey));return saved&&typeof saved==='object'?saved:{};}catch{return {};}}
const saved=readState();
let build=saved.build&&typeof saved.build==='object'?Object.fromEntries(categories.map(cat=>[cat.id,find(saved.build[cat.id])?.category===cat.id?saved.build[cat.id]:''])):{...presets.balanced};
let cart=[];
if(Array.isArray(saved.cart))saved.cart.forEach(item=>{if(!item||!find(item.id)||!Number.isInteger(item.qty)||item.qty<1)return;const existing=cart.find(line=>line.id===item.id);if(existing)existing.qty=Math.min(10,existing.qty+item.qty);else cart.push({id:item.id,qty:Math.min(10,item.qty)});});
let compare=Array.isArray(saved.compare)?[...new Set(saved.compare)].filter(id=>find(id)).slice(0,3):[];
compare=compare.filter(id=>find(id).category===find(compare[0])?.category);
let activeCategory='all';let toastTimer;
function save(){try{localStorage.setItem(storageKey,JSON.stringify({build,cart,compare}));}catch{/* In-memory operation remains available. */}}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');if($('#product-dialog').open)$('#product-status').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),4300);}
function totals(subtotal){const tax=Math.round(subtotal*13/100);return{subtotal,tax,total:subtotal+tax};}
function assessBuild(selection=build){
  const parts=Object.fromEntries(categories.map(cat=>[cat.id,find(selection[cat.id])]));
  const missing=categories.filter(cat=>!parts[cat.id]);const issues=[];
  if(parts.cpu&&parts.motherboard&&parts.cpu.socket!==parts.motherboard.socket)issues.push(`CPU requires ${parts.cpu.socket}; motherboard uses ${parts.motherboard.socket}.`);
  if(parts.ram&&parts.motherboard&&parts.ram.memory!==parts.motherboard.memory)issues.push(`Memory is ${parts.ram.memory}; motherboard requires ${parts.motherboard.memory}.`);
  if(parts.cpu&&parts.ram&&!parts.cpu.memory.includes(parts.ram.memory))issues.push(`CPU does not support ${parts.ram.memory} memory.`);
  if(parts.case&&parts.motherboard&&!parts.case.supports.includes(parts.motherboard.form))issues.push('Motherboard format is not supported by the case.');
  if(parts.cooler&&parts.cpu&&!parts.cooler.sockets.includes(parts.cpu.socket))issues.push('Cooler mount does not match the CPU socket.');
  const draw=Object.values(parts).some(Boolean)?(parts.cpu?.watts||0)+(parts.gpu?.watts||0)+100:0;
  const recommended=Math.ceil(draw*1.25/50)*50;
  if(parts.psu&&parts.psu.capacity<recommended)issues.push(`Choose at least ${recommended}W of PSU capacity for this estimated load.`);
  const subtotal=Object.values(parts).reduce((sum,part)=>sum+(part?.price||0),0);
  return{parts,missing,issues,draw,recommended,...totals(subtotal)};
}
function renderBuild(){
  const focused=document.activeElement?.id;const assessment=assessBuild();
  $('#build-slots').innerHTML=categories.map(cat=>{const part=find(build[cat.id]);return `<div class="build-slot"><div class="slot-image"><img src="assets/${cat.image}.svg" alt="" width="48" height="48"></div><div class="slot-copy"><p>${cat.name}</p><h4>${part?part.name:'Choose a component'}</h4><small>${part?cad(part.price):'Your next good choice'}</small></div><label class="slot-select"><span class="sr-only">Select ${cat.name.toLowerCase()}</span><select id="slot-${cat.id}" data-slot="${cat.id}"><option value="">Choose ${cat.name.toLowerCase()}</option>${products.filter(product=>product.category===cat.id).map(product=>`<option value="${product.id}" ${part?.id===product.id?'selected':''}>${product.brand} ${product.name}</option>`).join('')}</select></label><button class="remove-slot" data-remove-slot="${cat.id}" aria-label="Remove ${cat.name.toLowerCase()}" ${!part?'disabled':''}>×</button></div>`;}).join('');
  $('#build-progress').textContent=`${8-assessment.missing.length} of 8 components selected`;
  const status=$('#compatibility');status.className='compatibility';
  if(assessment.issues.length){status.classList.add('warning');status.innerHTML=`<strong>Let’s check a few things</strong><ul>${assessment.issues.map(issue=>`<li>${issue}</li>`).join('')}</ul>`;}
  else if(assessment.missing.length){status.classList.add('incomplete');status.innerHTML=`<strong>${assessment.missing.length} component${assessment.missing.length===1?'':'s'} to go</strong><span>Select all eight parts to complete your build.</span>`;}
  else status.innerHTML='<strong>✓ Core checks look good</strong><span>Socket, memory standard and power budget align.</span>';
  $('#build-power').textContent=`${assessment.draw} W`;
  $('#power-bar').style.width=`${Math.min(100,assessment.draw/(assessment.parts.psu?.capacity||850)*100)}%`;
  $('#build-subtotal').textContent=cad(assessment.subtotal);$('#build-tax').textContent=cad(assessment.tax);$('#build-total').textContent=cad(assessment.total);
  $('#add-build').disabled=assessment.missing.length>0||assessment.issues.length>0;
  if(focused?.startsWith('slot-'))document.getElementById(focused)?.focus({preventScroll:true});
  document.dispatchEvent(new CustomEvent('frost:buildchange'));
}
function renderCategories(){$('#category-tabs').innerHTML=[{id:'all',plural:'All components'},...categories].map(cat=>`<button class="category-tab ${activeCategory===cat.id?'active':''}" data-category="${cat.id}" aria-pressed="${activeCategory===cat.id}">${cat.plural}</button>`).join('');}
function renderProducts(){
  const query=$('#product-search').value.toLowerCase().trim();const price=$('#price-filter').value;
  const matches=products.filter(product=>(activeCategory==='all'||product.category===activeCategory)&&(price==='all'||product.price<Number(price))&&`${product.brand} ${product.name} ${product.spec} ${category(product.category).name}`.toLowerCase().includes(query));
  const sort=$('#product-sort').value;if(sort==='price-asc')matches.sort((a,b)=>a.price-b.price);if(sort==='price-desc')matches.sort((a,b)=>b.price-a.price);if(sort==='name')matches.sort((a,b)=>a.name.localeCompare(b.name));
  $('#product-count').textContent=`${matches.length} component${matches.length===1?'':'s'} to make it yours`;
  $('#catalog-empty').hidden=matches.length>0;
  $('#product-grid').innerHTML=matches.map(product=>`<article class="product-card"><div class="product-visual"><img src="assets/${category(product.category).image}.svg" alt="Illustration of a ${category(product.category).name.toLowerCase()}" loading="lazy" width="500" height="360"><span class="product-badge">${product.badge}</span><button class="product-compare" data-compare="${product.id}" aria-label="Compare ${product.name}" aria-pressed="${compare.includes(product.id)}">${compare.includes(product.id)?'✓':'≋'}</button></div><div class="product-body"><p class="product-type">${product.brand.toUpperCase()} / ${category(product.category).name.toUpperCase()}</p><h3><button class="product-title" data-details="${product.id}">${product.name}</button></h3><p class="product-spec">${product.spec}</p><p class="product-price">${cad(product.price)}<small>CAD</small></p><div class="product-actions"><button class="add-part ${build[product.category]===product.id?'selected':''}" data-build="${product.id}">${build[product.category]===product.id?'✓ In your build':'Add to build'}</button><button class="add-cart-small" data-cart="${product.id}" aria-label="Add ${product.name} to cart">+</button></div></div></article>`).join('');
}
function resetFilters(){activeCategory='all';$('#product-search').value='';$('#price-filter').value='all';$('#product-sort').value='featured';renderCategories();renderProducts();}
function selectPart(id){const product=find(id);if(!product)return;const replaced=build[product.category]&&build[product.category]!==id;build[product.category]=id;save();renderBuild();renderProducts();toast(`${product.name} ${replaced?'replaced the previous component':'is in your build'}.`);}
function updateCompare(){
  save();$('#compare-bar').hidden=!compare.length;$('#compare-count').textContent=`${compare.length} of 3 parts selected`;
  $('#open-compare').disabled=compare.length<2;
  document.querySelectorAll('[data-compare]').forEach(button=>{const active=compare.includes(button.dataset.compare);button.setAttribute('aria-pressed',active);button.textContent=active?'✓':'≋';});
}
function toggleCompare(id){
  if(compare.includes(id))compare=compare.filter(item=>item!==id);
  else if(compare.length>=3){toast('Compare up to 3 parts. Remove one before adding another.');return;}
  else if(compare.length&&find(compare[0]).category!==find(id).category){toast(`Select another ${category(find(compare[0]).category).name.toLowerCase()}, or clear comparison to change categories.`);return;}
  else compare.push(id);
  updateCompare();if($('#compare-dialog').open){renderComparison();$('#compare-dialog .dialog-close').focus();}
}
function renderComparison(){
  if(!compare.length){$('#compare-dialog').close();return;}
  const selected=compare.map(find);
  const rows=[['Brand',part=>part.brand],['Price (CAD)',part=>cad(part.price)],['Specification',part=>part.spec],['Socket',part=>part.socket||'—'],['Memory standard',part=>Array.isArray(part.memory)?part.memory.join(' / '):part.memory||'—'],['Power / capacity',part=>part.watts?`${part.watts}W draw`:part.capacity?`${part.capacity}W capacity`:'—']];
  $('#comparison').innerHTML=`<table><caption>Representative demo data · Scroll to compare on small screens</caption><thead><tr><th scope="col">${category(selected[0].category).plural}</th>${selected.map(part=>`<th scope="col">${part.name}<br><button class="subtle-button" data-remove-compare="${part.id}" aria-label="Remove ${part.name} from comparison">Remove</button></th>`).join('')}</tr></thead><tbody>${rows.map(([label,fn])=>`<tr><th scope="row">${label}</th>${selected.map(part=>`<td>${fn(part)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function openDialog(dialog){document.querySelectorAll('dialog[open]').forEach(item=>item.close());dialog.showModal();dialog.scrollTop=0;}
function showProduct(id){const part=find(id);if(!part)return;$('#product-status').textContent='';$('#product-details').innerHTML=`<div class="product-detail-layout"><img src="assets/${category(part.category).image}.svg" alt="Illustrative ${category(part.category).name.toLowerCase()}" width="500" height="360"><div><p class="eyebrow">${part.brand} / ${category(part.category).name}</p><h2 id="product-title">${part.name}</h2><p>${part.spec}</p><p>${part.detail}</p><p class="product-price">${cad(part.price)} <small>CAD</small></p><div class="detail-buttons"><button class="button primary" data-build="${part.id}">Add to build</button><button class="button" data-cart="${part.id}">Add to cart</button></div></div></div>`;openDialog($('#product-dialog'));}
function updateCartCount(){$('#cart-count').textContent=cart.reduce((sum,line)=>sum+line.qty,0);$('#open-cart').setAttribute('aria-label',`Open shopping cart, ${$('#cart-count').textContent} items`);}
function addCart(id){const line=cart.find(item=>item.id===id);if(line?.qty>=10){toast('This demo allows up to 10 of each component.');return;}if(line)line.qty++;else cart.push({id,qty:1});save();updateCartCount();toast(`${find(id).name} added to your cart.`);}
function renderCart(){
  updateCartCount();if(!cart.length){$('#cart-items').innerHTML='<div class="cart-empty"><h3>Room for something great.</h3><p>Your next setup starts with your first component.</p><button class="button primary" id="cart-shop">Explore components</button></div>';$('#cart-summary').innerHTML='';return;}
  $('#cart-items').innerHTML=cart.map(line=>{const part=find(line.id);return `<article class="cart-row"><img src="assets/${category(part.category).image}.svg" alt="" width="65" height="65"><div><h3>${part.name}</h3><p>${cad(part.price)} each · ${cad(part.price*line.qty)} line total</p><div class="cart-row-bottom"><div class="quantity-control"><button data-quantity="${part.id}" data-delta="-1" aria-label="Decrease ${part.name} quantity">−</button><span aria-label="Quantity">${line.qty}</span><button data-quantity="${part.id}" data-delta="1" aria-label="Increase ${part.name} quantity" ${line.qty>=10?'disabled':''}>+</button></div><button class="cart-remove" data-remove-cart="${part.id}" aria-label="Remove ${part.name} from cart">Remove</button></div></div></article>`;}).join('');
  const sum=totals(cart.reduce((value,line)=>value+find(line.id).price*line.qty,0));
  $('#cart-summary').innerHTML=`<dl class="cart-totals"><div><dt>Subtotal</dt><dd>${cad(sum.subtotal)}</dd></div><div><dt>Demo tax (13%)</dt><dd>${cad(sum.tax)}</dd></div><div><dt>Demo shipping</dt><dd>Included</dd></div><div class="cart-grand"><dt>Total CAD</dt><dd id="cart-grand-total">${cad(sum.total)}</dd></div></dl><button class="button primary cart-checkout" id="checkout">Complete demo checkout</button><p class="cart-note">Local simulation only. No payment, delivery or real order. The fixed 13% sample tax illustrates price calculations.</p>`;
}
function addBuildToCart(){const check=assessBuild();if(check.missing.length||check.issues.length)return;const ids=Object.values(build);if(ids.some(id=>cart.find(line=>line.id===id)?.qty>=10)){toast('One of your components is already at the cart limit of 10. No parts were added.');return;}ids.forEach(id=>{const line=cart.find(item=>item.id===id);if(line)line.qty++;else cart.push({id,qty:1});});save();renderCart();openDialog($('#cart-dialog'));}
function checkout(){if(!cart.length)return;const sum=totals(cart.reduce((value,line)=>value+find(line.id).price*line.qty,0));const count=cart.reduce((value,line)=>value+line.qty,0);$('#receipt-details').innerHTML=`<div class="receipt-info">${count} component${count===1?'':'s'} · Local demo receipt<strong>${cad(sum.total)} CAD</strong>Includes ${cad(sum.tax)} in sample tax.</div>`;cart=[];save();updateCartCount();openDialog($('#receipt-dialog'));}

document.addEventListener('change',event=>{const slot=event.target.dataset.slot;if(slot){const id=event.target.value;if(id&&find(id)?.category!==slot)return;build[slot]=id;save();renderBuild();renderProducts();}});
document.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.category){activeCategory=button.dataset.category;renderCategories();renderProducts();document.querySelector(`[data-category="${activeCategory}"]`)?.focus({preventScroll:true});}
  if(button.dataset.build){selectPart(button.dataset.build);if(!button.closest('dialog'))document.querySelector(`[data-build="${button.dataset.build}"]`)?.focus({preventScroll:true});}
  if(button.dataset.cart)addCart(button.dataset.cart);
  if(button.dataset.details)showProduct(button.dataset.details);
  if(button.dataset.compare)toggleCompare(button.dataset.compare);
  if(button.dataset.removeCompare)toggleCompare(button.dataset.removeCompare);
  if(button.dataset.removeSlot){build[button.dataset.removeSlot]='';save();renderBuild();renderProducts();document.getElementById(`slot-${button.dataset.removeSlot}`).focus({preventScroll:true});}
  if(button.dataset.quantity){const id=button.dataset.quantity;const line=cart.find(item=>item.id===id);line.qty+=Number(button.dataset.delta);if(line.qty<=0)cart=cart.filter(item=>item!==line);save();renderCart();const next=document.querySelector(`[data-quantity="${id}"]:not(:disabled)`)||document.querySelector('#cart-items [data-quantity]:not(:disabled)')||$('#cart-shop')||$('#cart-dialog .dialog-close');next.focus({preventScroll:true});}
  if(button.dataset.removeCart){cart=cart.filter(item=>item.id!==button.dataset.removeCart);save();renderCart();$('#cart-dialog .dialog-close').focus({preventScroll:true});}
  if(button.id==='checkout')checkout();
  if(button.id==='cart-shop'){$('#cart-dialog').close();document.getElementById('components').scrollIntoView({behavior:'smooth'});$('#product-search').focus({preventScroll:true});}
  if(button.classList.contains('dialog-close'))button.closest('dialog').close();
});
$('#product-search').addEventListener('input',renderProducts);$('#price-filter').addEventListener('change',renderProducts);$('#product-sort').addEventListener('change',renderProducts);
$('#reset-filters').addEventListener('click',resetFilters);$('#empty-reset').addEventListener('click',resetFilters);
$('#load-preset').addEventListener('click',()=>{build={...presets[$('#preset').value]};save();renderBuild();renderProducts();toast('Preset loaded. Make it your own.');});
$('#clear-build').addEventListener('click',()=>{build={};save();renderBuild();renderProducts();toast('Workbench cleared. Start with any component.');});
$('#add-build').addEventListener('click',addBuildToCart);
$('#open-cart').addEventListener('click',()=>{renderCart();openDialog($('#cart-dialog'));});
$('#open-compare').addEventListener('click',()=>{renderComparison();openDialog($('#compare-dialog'));});
$('#clear-compare').addEventListener('click',()=>{compare=[];updateCompare();toast('Comparison cleared. Choose a new category.');});
$('#receipt-done').addEventListener('click',()=>$('#receipt-dialog').close());
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}));
renderCategories();renderBuild();renderProducts();updateCartCount();updateCompare();
