import {config} from './config.js';

const header=document.getElementById('site-header');
function updateHeader(){
 const compact=window.scrollY>32;
 header.classList.toggle('is-compact',compact);
 document.documentElement.classList.toggle('header-compact',compact);
}
window.addEventListener('scroll',updateHeader,{passive:true});
window.addEventListener('pageshow',updateHeader);
header.querySelector('.brand').addEventListener('click',event=>{
 event.preventDefault();
 window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
updateHeader();
document.getElementById('year').textContent=new Date().getFullYear();
if(config.address)for(const id of ['address','footer-address'])document.getElementById(id).textContent=config.address;
if(config.creatorCredit)document.getElementById('credit').textContent=` · ${config.creatorCredit}`;
for(const [key,label] of [['email','Email'],['instagram','Instagram'],['youtube','YouTube']]){
 if(!config[key])continue;
 const link=document.createElement('a');
 link.textContent=label;link.href=key==='email'?`mailto:${config[key]}`:config[key];
 link.target='_blank';link.rel='noopener noreferrer';
 document.getElementById('socials').append(link);
}
if(config.instagram){
 const placeholder=document.querySelector('[data-connect="instagram"]');
 const link=document.createElement('a');
 link.className='connect-link';link.href=config.instagram;link.target='_blank';link.rel='noopener noreferrer';
 link.setAttribute('aria-label','Follow us on Instagram');link.title='Follow us on Instagram';
 link.append(...placeholder.childNodes);placeholder.replaceWith(link);
}
document.querySelector('[data-connect="call"]').href=`tel:${config.phone}`;
document.querySelector('[data-connect="whatsapp"]').href=`https://wa.me/${config.whatsapp}`;
document.querySelector('[data-connect="maps"]').href=config.maps;
document.querySelector('[data-preorder-enquiry]').href=`https://wa.me/${config.whatsapp}?text=${encodeURIComponent('Hello Navy Non-Veg, I would like to enquire about the pre-order menu.')}`;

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
