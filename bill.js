import {money, totals} from './cart.js';

export function customerWhatsAppNumber(value) {
 const input=value.trim();
 if(!/^[+\d\s()-]+$/.test(input))return null;
 let digits=input.replace(/\D/g,'');
 if(digits.length===11&&digits.startsWith('0'))digits=digits.slice(1);
 if(digits.length===10)digits='91'+digits;
 return /^91[6-9]\d{9}$/.test(digits)?digits:null;
}

const billLogoSource='asset/logo.png';
async function loadBillLogo() {
 const logo=new Image();
 await new Promise((resolve,reject)=>{
  logo.onload=resolve;
  logo.onerror=()=>reject(new Error('Could not load the bill logo. Please try again.'));
  logo.src=billLogoSource;
 });
 return logo;
}

// Draw directly from order data: no remote images or customer-data uploads.
export async function createBillImage(lines, customer, restaurant) {
 if(!lines.length)throw new Error('Add items before generating a bill.');
 await document.fonts.ready;
 const logo=await loadBillLogo();
 const canvas=document.createElement('canvas');
 canvas.width=800;
 const context=canvas.getContext('2d');
 if(!context)throw new Error('Image generation is not supported in this browser.');
 const blocks=[];
 const logoHeight=90;
 const logoWidth=logoHeight*logo.naturalWidth/logo.naturalHeight;
 const headerX=52+logoWidth+22;
 let y=58;
 function text(value,{size=22,bold=false,color='#252A31',x=52,width=748-x,gap=12}={}){
  context.font=`${bold?'600':'400'} ${size}px Arial, sans-serif`;
  const paragraphs=String(value).split('\n');
  for(const paragraph of paragraphs){
   let line='';
   for(const char of paragraph){
    if(context.measureText(line+char).width>width&&line){blocks.push({text:line,x,y,size,bold,color});y+=size*1.45;line='';}
    line+=char;
   }
   blocks.push({text:line,x,y,size,bold,color});y+=size*1.45;
  }
  y+=gap;
 }
 function rule(){blocks.push({rule:true,y});y+=26;}
 text(restaurant.name.toUpperCase(),{x:headerX,size:28,bold:true,color:'#0B1F3A',gap:4});
 text('ORDER BILL',{x:headerX,size:16,bold:true,color:'#80602e',gap:0});
 y=Math.max(y,52+logoHeight)+18;
 text(new Date().toLocaleString('en-IN'),{size:17});
 rule();
 if(customer.name)text(`Customer: ${customer.name}`,{size:22,bold:true});
 if(customer.phone)text(`Phone: ${customer.phone}`,{size:20});
 for(const [index,line] of lines.entries()){
  text(`${index+1}. ${line.category} · ${line.name}`,{bold:true});
  const options=[line.size,line.flavor,line.preparation!=='Regular'?`${line.preparation} preparation`:''].filter(Boolean);
  if(options.length)text(options.join(' / '),{size:18,color:'#555b63'});
  text(line.unit===null?`Qty: ${line.quantity} | Price to confirm${line.extra?` | Extras: ${money(line.extra*line.quantity)}`:''}`:`Qty: ${line.quantity} × ${money(line.unit)} = ${money(line.quantity*line.unit)}`,{size:21});
  if(line.preorder)text('Pre-order only',{size:17});
  if(line.verify)text('Source-marked price: restaurant confirmation required.',{size:17});
  rule();
 }
 const summary=totals(lines);
 text(`${summary.pending?'KNOWN-PRICE SUBTOTAL':'TOTAL'}: ${money(summary.amount)}`,{size:28,bold:true,color:'#0B1F3A'});
 text(`${summary.count} items`,{size:20});
 if(summary.pending)text('Additional items and their extras require pricing. Final total to be confirmed.',{size:19});
 text('Order summary only — not a tax invoice or payment receipt. Availability, final charges and order acceptance require restaurant confirmation.',{size:17,color:'#555b63'});
 rule();
 text('Thank you for your visit!',{size:24,bold:true,color:'#0B1F3A'});
 text('Please come again!',{size:20,color:'#80602e'});
 const height=Math.ceil(y+30);
 if(height>30000)throw new Error('This order is too long for one image. Please generate smaller bills.');
 canvas.height=height;
 context.fillStyle='#FFFFFF';context.fillRect(0,0,800,height);
 context.fillStyle='#D6A85C';context.fillRect(0,0,800,9);
 context.drawImage(logo,52,52,logoWidth,logoHeight);
 context.textBaseline='top';
 for(const block of blocks){
  if(block.rule){context.strokeStyle='#deddd7';context.beginPath();context.moveTo(52,block.y);context.lineTo(748,block.y);context.stroke();continue;}
  context.fillStyle=block.color;context.font=`${block.bold?'600':'400'} ${block.size}px Arial, sans-serif`;context.fillText(block.text,block.x,block.y);
 }
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!blob)throw new Error('Could not generate the image. Please try again.');
 return new File([blob],`navy-non-veg-bill-${Date.now()}.png`,{type:'image/png'});
}
