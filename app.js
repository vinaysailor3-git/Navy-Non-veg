import {translate} from './translations.js';
import {config} from './config.js';
import {menu,categories,categoryNotes} from './menu.js';
import {makeLine,totals,money,orderMessage} from './cart.js';
const $=s=>document.querySelector(s);
const cart=new Map();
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
  const bottom=el('div','item-bottom');const quantity=cart.get(line.key)?.quantity||0;
  const controls=stepper({...line,name:t(line.name),quantity},delta=>{const focus=delta>0?1:0;change(line,delta);const buttons=document.getElementById(item.id)?.querySelectorAll('.stepper button');(buttons?.[focus]?.disabled?buttons?.[1]:buttons?.[focus])?.focus();});
  controls.querySelectorAll('button').forEach((b,index)=>b.setAttribute('aria-label',local(`${index?'Add':'Remove'} one ${item.name}`,`${t(item.name)} ${index?'એક ઉમેરો':'એક ઘટાડો'}`)));
  controls.querySelector('output').setAttribute('aria-label',local(`Quantity of ${item.name}`,`${t(item.name)} ની સંખ્યા`));
  bottom.append(el('span','line-subtotal',quantity?(line.unit===null?t('Price pending'):local(`Subtotal ${money(line.unit*quantity)}`,`પેટા કુલ ${money(line.unit*quantity)}`)):t('Add to your order')),controls);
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
function renderCart(){const list=$('#cart-lines');list.replaceChildren();const lines=[...cart.values()];$('#checkout').hidden=!lines.length;if(!lines.length){const empty=el('div','empty-cart');empty.append(el('h3','','Your favourites go here.'),el('p','','Explore the menu and add something delicious.'),button('Explore menu',()=>{$('#cart-dialog').close();location.hash='menu';},'button navy'));list.append(empty);return;}for(const line of lines){const row=el('article','cart-line');row.append(el('h3','',`${line.category} · ${line.name}`),el('p','',[line.size,line.flavor,line.preparation+' preparation',line.preorder?'Pre-order only':'',line.verify?'Price requires verification':''].filter(Boolean).join(' · ')));const bottom=el('div','cart-line-bottom');bottom.append(stepper(line,delta=>{const index=lines.findIndex(l=>l.key===line.key);change(line,delta);const rows=$('#cart-lines').querySelectorAll('.cart-line');const row=rows[Math.min(index,rows.length-1)];row?.querySelectorAll('.stepper button')[delta>0?1:0]?.focus();}),el('strong','',line.unit===null?`Price pending${line.extra?` + ${money(line.extra*line.quantity)} extras`:''}`:money(line.unit*line.quantity)),button('Remove',()=>{cart.delete(line.key);refresh();$('#close-cart').focus();},'remove',`Remove ${line.name} from order`));row.append(bottom);list.append(row);}const t=totals(lines);$('#total-label').textContent=t.pending?'Known-price subtotal':'Total';$('#cart-total').textContent=money(t.amount);$('#total-note').textContent=t.pending?'Size / seasonal items and their extras are additional. The restaurant must confirm their prices and the final total.':'Please confirm availability and any additional charges with the restaurant.';}
function refresh(){
 renderMenu();renderCart();
 const lines=[...cart.values()];const summary=totals(lines);
 const list=$('#bar-items');list.replaceChildren();list.lang=language;
 list.setAttribute('aria-label',local('Selected items','પસંદ કરેલી વાનગીઓ'));
 list.tabIndex=lines.length?0:-1;
 if(!lines.length)list.append(el('li','bar-empty',local('No items selected','કોઈ વાનગી પસંદ કરેલી નથી')));
 for(const line of lines){
  const options=[line.size,line.flavor,line.preparation==='Regular'?'':line.preparation].filter(Boolean).map(t);
  const name=`${t(line.category)} · ${t(line.name)}${options.length?' / '+options.join(' / '):''} × ${line.quantity}`;
  list.append(el('li','bar-item',name));
 }
 $('#bar-count').textContent=summary.count?local(`${summary.count} items selected · scroll to see all`,`${summary.count} વાનગીઓ પસંદ કરેલી · બધી જોવા સ્ક્રોલ કરો`):local('Your next favourite awaits','તમારી મનપસંદ વાનગી પસંદ કરો');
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
$('#whatsapp-order').addEventListener('click',()=>{if(!cart.size)return;const message=orderMessage([...cart.values()],{name:$('#customer-name').value.trim(),phone:$('#customer-phone').value.trim(),paid:$('#paid').checked});window.open(`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');});
$('#year').textContent=new Date().getFullYear();
if(config.address){$('#address').textContent=config.address;$('#footer-address').textContent=config.address;}
if(config.creatorCredit)$('#credit').textContent=` · ${config.creatorCredit}`;
if(config.reviewUrl){const a=el('a','text-link','Write a Review');a.href=config.reviewUrl;a.target='_blank';a.rel='noopener noreferrer';$('#review-action').replaceChildren(a);}
if(config.paymentQr){const img=el('img');img.src=config.paymentQr;img.alt='Official Navy Non-Veg payment QR';$('#qr-placeholder').replaceChildren(img);}
for(const [key,label] of [['email','Email'],['instagram','Instagram'],['youtube','YouTube']]){if(config[key]){const a=el('a','',label);a.href=key==='email'?`mailto:${config[key]}`:config[key];a.rel='noopener noreferrer';a.target='_blank';$('#socials').append(a);}}
updateMenuLanguage();

// Reuse the configured destinations for the icon cards.
for(const key of ['instagram','youtube']){
 if(!config[key])continue;
 const placeholder=document.querySelector(`[data-connect="${key}"]`);
 const link=el('a','connect-link');
 link.href=config[key];link.target='_blank';link.rel='noopener noreferrer';
 link.dataset.connect=key;link.append(...placeholder.childNodes);
 const label=key==='instagram'?'Follow us on Instagram':'Watch us on YouTube';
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
