import test from 'node:test';
import assert from 'node:assert/strict';
import {menu,categories} from './menu.js';
import {makeLine,totals,orderMessage} from './cart.js';
test('complete menu has unique keys and all supplied category counts',()=>{
 assert.equal(new Set(menu.map(i=>i.id)).size,menu.length);
 assert.deepEqual(categories.map(c=>menu.filter(i=>i.category===c).length),[12,13,3,19,6,7,7,5,3,6,10]);
 assert.ok(menu.every(i=>i.price===null||Number.isInteger(i.price)&&i.price>0));
});
test('Dara portions and preparation extras remain distinct with accurate totals',()=>{
 const item=menu.find(i=>i.category.startsWith('Indian Salmon')&&i.name==='Regular Fry');
 const half=makeLine(item,{size:'Half',preparation:'Butter'});
 const full=makeLine(item,{size:'Full',preparation:'Ghee'});
 assert.equal(half.unit,450);assert.equal(full.unit,750);assert.notEqual(half.key,full.key);
 assert.deepEqual(totals([{...half,quantity:2},full]),{count:3,amount:1650,pending:false});
});
test('unmapped size prices are never silently charged and extras are disclosed',()=>{
 const item=menu.find(i=>i.name==='Green Paplet');
 const pending=makeLine(item,{preparation:'Ghee'});
 assert.equal(pending.unit,null);assert.equal(pending.extra,150);
 assert.equal(totals([pending]).pending,true);
 const msg=orderMessage([pending]);assert.match(msg,/Known-price subtotal/);assert.match(msg,/price to confirm \(extras ₹150\)/);assert.match(msg,/final total to confirm/);
});
test('WhatsApp contains variants, quantities, preorder and unverified payment details',()=>{
 const item=menu.find(i=>i.category==='Crabs'&&i.name==='Soup');
 const msg=orderMessage([{...makeLine(item,{preparation:'Butter'}),quantity:2}],{name:'A & B',phone:'123',paid:true});
 assert.match(msg,/× 2 — ₹1,300/);assert.match(msg,/Pre-order only/);assert.match(msg,/customer reports paid — not verified/);
 const url=new URL('https://wa.me/919081219157?text='+encodeURIComponent(msg));assert.equal(url.searchParams.get('text'),msg);
 assert.equal(url.pathname,'/919081219157');
});
test('similar red and green names and drumstick choices do not collide',()=>{
 const red=menu.find(i=>i.category==='Egg'&&i.name==='Khima — Red');const green=menu.find(i=>i.category==='Egg'&&i.name==='Khima — Green');assert.notEqual(makeLine(red).key,makeLine(green).key);
 const drumstick=menu.find(i=>i.flavors);assert.notEqual(makeLine(drumstick,{flavor:'Garlic'}).key,makeLine(drumstick,{flavor:'Patra'}).key);
});
test('all priced menu options calculate correctly and reject invalid portions',()=>{
 for(const item of menu){for(const size of item.sizes?Object.keys(item.sizes):['']){for(const preparation of ['Regular',...(item.butter?['Butter']:[]),...(item.ghee?['Ghee']:[])]){const line=makeLine(item,{size,preparation});const base=item.sizes?item.sizes[size]:item.price;assert.equal(line.unit,base===null?null:base+(preparation==='Butter'?item.butter:preparation==='Ghee'?item.ghee:0)+(item.surcharge||0));}}}
 assert.throws(()=>makeLine(menu.find(i=>i.sizes),{size:'Invalid'}));
 assert.deepEqual(totals([]),{count:0,amount:0,pending:false});
});
