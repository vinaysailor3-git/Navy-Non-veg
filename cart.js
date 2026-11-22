export const money = value => `₹${value.toLocaleString('en-IN')}`;
export function makeLine(item, {size='', preparation='Regular', flavor=''} = {}) {
 const base = item.sizes ? item.sizes[size] : item.price;
 if (item.sizes && base === undefined) throw new Error('Choose a valid portion');
 const extra = preparation === 'Butter' ? item.butter : preparation === 'Ghee' ? item.ghee : 0;
 if (extra === undefined) throw new Error('Invalid preparation');
 return {key:JSON.stringify([item.id,size,preparation,flavor]),id:item.id,name:item.name,category:item.category,size,preparation,flavor,extra:extra+(item.surcharge||0),unit:base===null?null:base+extra+(item.surcharge||0),quantity:1,preorder:!!item.preorder,verify:!!item.verify};
}
export function totals(lines) {return {count:lines.reduce((n,l)=>n+l.quantity,0),amount:lines.reduce((n,l)=>n+(l.unit??0)*l.quantity,0),pending:lines.some(l=>l.unit===null)};}
export function orderMessage(lines, {name='',phone='',paid=false}={}) {
 const t=totals(lines);
 return ['Hello Navy Non-Veg, I would like to place an order:',...lines.map(l=>`${l.category}: ${l.name}${[l.size,l.flavor,l.preparation!=='Regular'?l.preparation+' preparation':''].filter(Boolean).map(s=>' / '+s).join('')} × ${l.quantity} — ${l.unit===null?'price to confirm'+(l.extra?` (extras ${money(l.extra*l.quantity)})`:''):money(l.unit*l.quantity)}${l.preorder?' [Pre-order only]':''}${l.verify?' [Source price: please verify]':''}`),`${t.pending?'Known-price subtotal':'Total'}: ${money(t.amount)}`,t.pending?'Additional items priced by restaurant; final total to confirm.':'',name?`Customer: ${name}`:'',phone?`Phone: ${phone}`:'',paid?'Payment: customer reports paid — not verified.':'Payment: not reported paid.','Please confirm availability, prices and my order.'].filter(Boolean).join('\n');
}
