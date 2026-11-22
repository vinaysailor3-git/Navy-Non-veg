import {createBillImage, customerWhatsAppNumber} from './bill.js';
import {translate} from './translations.js';
import {config} from './config.js';
import {menu,categories,categoryNotes} from './menu.js';
import {makeLine,totals,money,orderMessage} from './cart.js';
const $=s=>document.querySelector(s);
const cart=new Map();
let billFile=null;
let billUrl=null;
let billRevision=0;
const selections=new Map();
const openCategories=new Set();
const closedSearchCategories=new Set();
let language='en';
try { language=localStorage.getItem('navy-menu-language')==='gu'?'gu':'en'; } catch {}
const t=text=>translate(text,language);
const local=(english,gujarati)=>language==='gu'?gujarati:english;
function el(tag,className,text){const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;}
function button(text,action,className='',label){const b=el('button',className,text);b.type='button';b.addEventListener('click',action);if(label)b.setAttribute('aria-label',label);return b;}
function selected(item){if(!selections.has(item.id))selections.set(item.id,{size:item.sizes?Object.keys(item.sizes)[0]:'',preparation:'Regular',flavor:item.flavors?.[0]||''});return selections.get(item.id);}
function stepper(line,onChange){const s=el('div','stepper');const minus=button('−',()=>onChange(-1),'',`Remove one ${line.name}`);minus.disabled=!line.quantity;const value=el('output','',line.quantity);value.setAttribute('aria-label',`Quantity of ${line.name}`);s.append(minus,value,button('+',()=>onChange(1),'',`Add one ${line.name}`));return s;}
function change(line,delta){const existing=cart.get(line.key);const quantity=(existing?.quantity||0)+delta;if(quantity>0)cart.set(line.key,{...line,quantity});else cart.delete(line.key);refresh();$('#announcement').textContent=`${line.name}: ${Math.max(0,quantity)} selected. ${totals([...cart.values()]).count} items in your order.`;}
function selectControl(item,field,label,options){
 const wrap=el('label','',t(label));
 const select=el('select');
 select.setAttribute('aria-label',`${t(item.name)}: ${t(label)}`);
 for(const [value,text] of options){const option=el('option','',text);option.value=value;select.append(option);}
 select.value=selected(item)[field];
 select.addEventListener('change',()=>{selected(item)[field]=select.value;renderMenu();document.getElementById(item.id)?.querySelector(`[data-field="${field}"]`)?.focus();});
 select.dataset.field=field;wrap.append(select);return wrap;
}
function renderMenu(){
 const query=$('#search').value.trim().toLowerCase();
 const root=$('#menu-accordion');root.replaceChildren();
 const matches=menu.filter(i=>!query||`${i.name} ${i.category} ${i.group||''} ${translate(i.name,'gu')} ${translate(i.category,'gu')} ${translate(i.group||'','gu')}`.toLowerCase().includes(query));
 if(!matches.length){root.append(el('p','',t('No dishes found. Try another name.')));return;}
 for(const [index,name] of categories.entries()){
  const items=matches.filter(i=>i.category===name);
  if(!items.length)continue;
  const section=el('section','menu-category');
  section.id=`menu-category-${index}`;section.dataset.category=name;
  const heading=el('h3','category-heading');
  const panel=el('div','category-panel');panel.id=`category-panel-${index}`;
  const expanded=query?!closedSearchCategories.has(name):openCategories.has(name);
  const trigger=button('',()=>{
   const next=trigger.getAttribute('aria-expanded')!=='true';
   trigger.setAttribute('aria-expanded',String(next));panel.hidden=!next;
   if(query){if(next)closedSearchCategories.delete(name);else closedSearchCategories.add(name);}
   else {if(next)openCategories.add(name);else openCategories.delete(name);}
  },'category-trigger');
  trigger.id=`category-trigger-${index}`;
  trigger.setAttribute('aria-expanded',String(expanded));trigger.setAttribute('aria-controls',panel.id);
  trigger.append(el('span','category-name',t(name)),el('span','category-count',local(`${items.length} dishes`,`${items.length} વાનગીઓ`)));
  const chevron=el('span','category-chevron');chevron.setAttribute('aria-hidden','true');trigger.append(chevron);
  heading.append(trigger);panel.hidden=!expanded;
  panel.setAttribute('aria-labelledby',trigger.id);
  if(categoryNotes[name])panel.append(el('p','category-note',t(categoryNotes[name])));
  const list=el('div','menu-items');renderItems(items,list);panel.append(list);
  section.append(heading,panel);root.append(section);
 }
}
function renderItems(items,list){
 for(const item of items){
  const card=el('article','menu-item');card.id=item.id;
  card.append(el('span','item-group',t(item.group||item.category)),el('h4','',t(item.name)));
  const line=makeLine(item,selected(item));
  card.append(el('div','item-price',line.unit===null?t('Price by size / availability — confirm'):money(line.unit)+(item.verify?' *':'')));
  const notes=[item.preorder?t('Pre-order only'):'',item.verify?t('Source-marked price — please verify with restaurant.'):'',item.surcharge?local(`Green preparation: +${money(item.surcharge)} per dish`,`ગ્રીન તૈયારી: દરેક ડિશના +${money(item.surcharge)}`):'',line.unit===null&&line.extra?local(`Preparation extras: ${money(line.extra)} per dish; base price pending.`,`તૈયારીના વધારાના ${money(line.extra)} દરેક ડિશ માટે; મૂળ ભાવની પુષ્ટિ બાકી.`):''].filter(Boolean);
  if(notes.length)card.append(el('p','item-note',notes.join(' ')));
  const options=el('div','item-options');
  if(item.sizes)options.append(selectControl(item,'size','Portion',Object.entries(item.sizes).map(([size,price])=>[size,`${t(size)} · ${money(price)}`])));
  if(item.flavors)options.append(selectControl(item,'flavor','Flavour',item.flavors.map(f=>[f,t(f)])));
  if(item.butter||item.ghee)options.append(selectControl(item,'preparation','Preparation',[['Regular',t('Regular')],...(item.butter?[['Butter',`${t('Butter')} +${money(item.butter)}`]]:[]),...(item.ghee?[['Ghee',`${t('Ghee')} +${money(item.ghee)}`]]:[])]));
  card.append(options);
  const photo=el('div','menu-photo');
  const placeholder=el('span','menu-photo-placeholder',local('Photo coming soon','ફોટો ટૂંક સમયમાં આવશે'));
  const image=el('img');
  image.alt=t(item.name);image.loading='lazy';image.decoding='async';
  image.width=640;image.height=360;image.style.opacity='0';
  image.addEventListener('load',()=>{image.style.opacity='1';placeholder.hidden=true;});
  image.addEventListener('error',()=>{image.style.opacity='0';placeholder.hidden=false;});
  image.src=item.image.split('/').map(encodeURIComponent).join('/');
  photo.append(image,placeholder);
  const bottom=el('div','item-bottom');const quantity=cart.get(line.key)?.quantity||0;
  const controls=stepper({...line,name:t(line.name),quantity},delta=>{const focus=delta>0?1:0;change(line,delta);const buttons=document.getElementById(item.id)?.querySelectorAll('.stepper button');(buttons?.[focus]?.disabled?buttons?.[1]:buttons?.[focus])?.focus();});
  controls.querySelectorAll('button').forEach((b,index)=>b.setAttribute('aria-label',local(`${index?'Add':'Remove'} one ${item.name}`,`${t(item.name)} ${index?'એક ઉમેરો':'એક ઘટાડો'}`)));
  controls.querySelector('output').setAttribute('aria-label',local(`Quantity of ${item.name}`,`${t(item.name)} ની સંખ્યા`));
  const itemActions=el('div','item-actions');itemActions.append(photo,controls);
  bottom.append(el('span','line-subtotal',quantity?(line.unit===null?t('Price pending'):local(`Subtotal ${money(line.unit*quantity)}`,`પેટા કુલ ${money(line.unit*quantity)}`)):t('Add to your order')),itemActions);
  card.append(bottom);list.append(card);
 }
}
const menuCopy = [
 ['#menu .section-heading .eyebrow','GOOD FOOD. YOUR WAY.','સ્વાદિષ્ટ ભોજન. તમારી પસંદગી.'],
 ['#menu .section-heading h2','What are you craving?','આજે શું ખાવાનું મન છે?'],
 ['#menu .section-heading h2 + p','Tap a category to open its menu. Tap again to close.','મેનુ ખોલવા માટે શ્રેણી પર ટૅપ કરો. બંધ કરવા ફરી ટૅપ કરો.'],
 ['.search-label .sr-only','Search the menu','મેનુમાં શોધો'],
];
function updateMenuLanguage(){
 $('#menu').lang=language;
 for(const [selector,en,gu] of menuCopy)$(selector).textContent=local(en,gu);
 $('#search').placeholder=local('Search dishes…','વાનગીઓ શોધો…');
 $('#menu-accordion').setAttribute('aria-label',local('Menu categories','મેનુની શ્રેણીઓ'));
 document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
 refresh();
}
// Store only static copy so switching back to English restores the original labels.
const cartCopySelectors=['#cart-dialog .eyebrow','#cart-title','.customer-fields .field-name','.customer-fields label > span:not(.field-name)','#whatsapp-order','#generate-bill','#bill-heading','#share-bill','#download-bill','#customer-whatsapp','#bill-preview > p','#checkout > p:last-child','#view-order-label'];
const cartCopy=cartCopySelectors.flatMap(selector=>[...document.querySelectorAll(selector)].map(node=>[node,node.textContent]));
function renderCart(){
 $('#cart-dialog').lang=language;
 for(const [node,original] of cartCopy)node.textContent=t(original);
 $('#close-cart').setAttribute('aria-label',t('Close order'));
 $('#bill-image').alt=t('Generated order bill with items, quantities and prices');
 const list=$('#cart-lines');list.replaceChildren();
 const lines=[...cart.values()];$('#checkout').hidden=!lines.length;
 if(!lines.length){
  const empty=el('div','empty-cart');
  empty.append(el('h3','',t('Your favourites go here.')),el('p','',t('Explore the menu and add something delicious.')),button(t('Explore menu'),()=>{$('#cart-dialog').close();location.hash='menu';},'button navy'));
  list.append(empty);return;
 }
 for(const line of lines){
  const row=el('article','cart-line');
  const preparation=local(`${line.preparation} preparation`,`${t(line.preparation)} તૈયારી`);
  const options=[t(line.size),t(line.flavor),preparation,line.preorder?t('Pre-order only'):'',line.verify?t('Price requires verification'):''].filter(Boolean);
  row.append(el('h3','',`${t(line.category)} · ${t(line.name)}`),el('p','',options.join(' · ')));
  const bottom=el('div','cart-line-bottom');
  const price=line.unit===null?t('Price pending')+(line.extra?local(` + ${money(line.extra*line.quantity)} extras`,` + ${money(line.extra*line.quantity)} વધારાના`):''):money(line.unit*line.quantity);
  bottom.append(el('span','cart-quantity',`${t('Qty')}: ${line.quantity}`),el('strong','',price));
  row.append(bottom);list.append(row);
 }
 const summary=totals(lines);
 $('#total-label').textContent=t(summary.pending?'Known-price subtotal':'Total');
 $('#cart-total').textContent=money(summary.amount);
 $('#total-note').textContent=t(summary.pending?'Size / seasonal items and their extras are additional. The restaurant must confirm their prices and the final total.':'Please confirm availability and any additional charges with the restaurant.');
}
function refresh(){
 invalidateBill();
 renderMenu();renderCart();
 const summary=totals([...cart.values()]);
 $('#bar-count').textContent=local(`${summary.count} ${summary.count===1?'item':'items'}`,`${summary.count} વાનગીઓ`);
 $('#bar-count').lang=language;
 $('#cart-count').textContent=summary.count;
}
document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{
 language=b.dataset.language;
 try { localStorage.setItem('navy-menu-language',language); } catch {}
 updateMenuLanguage();
 $('#announcement').textContent=local('Menu language: English.','મેનુની ભાષા: ગુજરાતી.');
}));
$('#search').addEventListener('input',()=>{closedSearchCategories.clear();renderMenu();});
document.querySelectorAll('[data-category]').forEach(a=>a.addEventListener('click',()=>{openCategories.add(a.dataset.category);$('#search').value='';closedSearchCategories.clear();renderMenu();}));
document.querySelectorAll('[data-cart]').forEach(b=>b.addEventListener('click',()=>{$('#cart-dialog').showModal();}));
$('#close-cart').addEventListener('click',()=>$('#cart-dialog').close());
$('#cart-dialog').addEventListener('click',e=>{if(e.target===$('#cart-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
$('#whatsapp-order').addEventListener('click',()=>{if(!cart.size)return;const message=orderMessage([...cart.values()],{name:$('#customer-name').value.trim(),phone:$('#customer-phone').value.trim()});window.open(`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');});
$('#year').textContent=new Date().getFullYear();
if(config.address){$('#address').textContent=config.address;$('#footer-address').textContent=config.address;}
if(config.creatorCredit)$('#credit').textContent=` · ${config.creatorCredit}`;
if(config.reviewUrl){const a=el('a','text-link','Write a Review');a.href=config.reviewUrl;a.target='_blank';a.rel='noopener noreferrer';$('#review-action').replaceChildren(a);}
if(config.paymentQr){const img=el('img');img.src=config.paymentQr;img.alt='Official Navy Non-Veg payment QR';$('#qr-placeholder').replaceChildren(img);}
for(const [key,label] of [['email','Email'],['instagram','Instagram'],['youtube','YouTube']]){if(config[key]){const a=el('a','',label);a.href=key==='email'?`mailto:${config[key]}`:config[key];a.rel='noopener noreferrer';a.target='_blank';$('#socials').append(a);}}
updateMenuLanguage();

// Reuse the configured destinations for the icon cards.
for(const key of ['instagram']){
 if(!config[key])continue;
 const placeholder=document.querySelector(`[data-connect="${key}"]`);
 const link=el('a','connect-link');
 link.href=config[key];link.target='_blank';link.rel='noopener noreferrer';
 link.dataset.connect=key;link.append(...placeholder.childNodes);
 const label='Follow us on Instagram';
 link.setAttribute('aria-label',label);link.title=label;
 placeholder.replaceWith(link);
}
document.querySelector('[data-connect="whatsapp"]').href=`https://wa.me/${config.whatsapp}`;
document.querySelector('[data-connect="maps"]').href=config.maps;

// Fixed positioning keeps header resizing independent of document scroll position.
const siteHeader=document.getElementById('site-header');
function updateHeader(){
 const compact=window.scrollY>32;
 siteHeader.classList.toggle('is-compact',compact);
 document.documentElement.classList.toggle('header-compact',compact);
}
window.addEventListener('scroll',updateHeader,{passive:true});
window.addEventListener('pageshow',updateHeader);
siteHeader.querySelector('.brand').addEventListener('click',event=>{
 event.preventDefault();
 window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
updateHeader();

function invalidateBill(){
 billRevision++;
 if(billUrl)URL.revokeObjectURL(billUrl);
 billUrl=null;billFile=null;
 $('#bill-preview').hidden=true;
 $('#bill-image').removeAttribute('src');
 $('#download-bill').removeAttribute('href');
 $('#bill-status').textContent=t('');
}
for(const id of ['customer-name','customer-phone'])$('#'+id).addEventListener('input',invalidateBill);
$('#generate-bill').addEventListener('click',async()=>{
 if(!cart.size)return;
 invalidateBill();
 const revision=billRevision;
 const button=$('#generate-bill');button.disabled=true;
 $('#bill-status').textContent=t('Generating bill image…');
 try{
  const file=await createBillImage([...cart.values()],{name:$('#customer-name').value.trim(),phone:$('#customer-phone').value.trim()},config);
  if(revision!==billRevision)return;
  billFile=file;billUrl=URL.createObjectURL(file);
  $('#bill-image').src=billUrl;
  $('#download-bill').href=billUrl;$('#download-bill').download=file.name;
  $('#bill-preview').hidden=false;
  $('#bill-status').textContent=t('Bill image is ready. Share or download it below.');
  $('#bill-preview').scrollIntoView({block:'nearest'});
 }catch(error){if(revision===billRevision)$('#bill-status').textContent=t(error.message);}
 finally{button.disabled=false;}
});
$('#share-bill').addEventListener('click',async()=>{
 if(!billFile)return;
 try{
  if(navigator.share&&navigator.canShare?.({files:[billFile]})){
   await navigator.share({files:[billFile],title:'Navy Non-Veg order bill'});
   $('#bill-status').textContent=t('Share action completed. Check your messaging app for delivery.');
  }else{
   $('#bill-status').textContent=t('Image sharing is unavailable in this browser. Download the image, then attach it in the customer’s WhatsApp chat.');
   $('#download-bill').focus();
  }
 }catch(error){$('#bill-status').textContent=t(error.name==='AbortError'?'Sharing cancelled. The image is still ready.':'Could not share. Download the image and attach it in WhatsApp instead.');}
});
$('#customer-whatsapp').addEventListener('click',()=>{
 if(!billFile)return;
 const number=customerWhatsAppNumber($('#customer-phone').value);
 if(!number){$('#bill-status').textContent=t('Enter a valid Indian customer mobile number above, then generate the bill again.');$('#customer-phone').focus();return;}
 const message='Hello, here is your Navy Non-Veg order bill. Please see the attached image.';
 window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');
 $('#bill-status').textContent=t('Attach the downloaded bill image in the customer’s chat and press Send.');
});

document.querySelector('[data-connect="call"]').href=`tel:${config.phone}`;

function initMapPreview(){
 const container=document.getElementById('map-container');
 if(!container)return;
 const iframe=container.querySelector('iframe');
 const preview=document.getElementById('map-preview');

 function activateMap(){
  container.classList.add('is-active');
  if(preview)preview.setAttribute('aria-hidden','true');
 }

 function deactivateMap(){
  container.classList.remove('is-active','is-hovered');
  if(preview)preview.setAttribute('aria-hidden','false');
 }

 container.addEventListener('mouseenter',()=>{
  container.classList.add('is-hovered');
 });

 container.addEventListener('mouseleave',()=>{
  container.classList.remove('is-hovered');
 });

 container.addEventListener('click',activateMap);
 container.addEventListener('pointerdown',activateMap,{passive:true});
 container.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){
   event.preventDefault();
   activateMap();
   iframe?.focus();
  }else if(event.key==='Escape'){
   deactivateMap();
   container.focus();
  }
 });

 window.addEventListener('blur',()=>{
  if(document.activeElement===iframe){
   activateMap();
  }
 });

 document.addEventListener('click',event=>{
  if(!container.contains(event.target)){
   deactivateMap();
  }
 });

 document.addEventListener('pointerdown',event=>{
  if(!container.contains(event.target)){
   deactivateMap();
  }
 },{passive:true});
}
initMapPreview();
