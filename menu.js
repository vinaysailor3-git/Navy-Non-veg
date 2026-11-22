// Prices are INR. Null prices must be confirmed; never treated as free items.
const rows = (category, entries, extra = {}) => entries.map(([name, price, options = {}], i) => ({id: `${category}-${i}`, category, name, price, ...extra, ...options}));
export const categories = ['Egg','Chicken','Mutton','Extras','Soft Drinks','Indian Salmon — Dara Fish','Prawns','Crabs','Pomfret (Paplet)','Scampi','Seasonal Fish'];
export const categoryNotes = {
 'Chicken': 'Starter — Tandoor: verified items and prices to be added. * Source-marked prices require confirmation.',
 'Indian Salmon — Dara Fish': 'Choose Half or Full where available.',
 'Prawns': 'Preparation time: approx. 15 minutes.',
 'Crabs': 'Price by size — confirm with restaurant. Source size prices: ₹250 / ₹280 / ₹330 / ₹350; dish mapping is unverified.',
 'Pomfret (Paplet)': 'Price by size — confirm with restaurant. Green Paplet: ₹50 extra.',
 'Scampi': 'Preparation time: 20 minutes · 2 pcs per dish. Source size prices: ₹350 / ₹450 / ₹650; dish mapping is unverified.',
 'Seasonal Fish': 'Seasonal availability and prices subject to confirmation.',
};
export const menu = [
 ...rows('Egg', [['Boil',15],['Omlet',70],['Boil Green Fry',150],['Fry',120],['Kachu',170],['Khima — Red',170],['Khima — Green',170],['Fry — Red',200],['Fry — Green',170],['Curry — Red',200],['Curry — Green',170],['Rice — Green',200]], {butter:30}),
 ...rows('Chicken', [
 ['Fry (Boneless)',300,{group:'Starter — Fry'}],['Fry (With Bone)',300,{group:'Starter — Fry'}],['Drumstick (Garlic/Patra) (3 pcs)',350,{group:'Starter — Fry',flavors:['Garlic','Patra']}],
 ['Soup',300,{group:'Gravy',verify:true}],['Gravy (Boneless)',350,{group:'Gravy',verify:true}],['Gravy (With Bone)',300,{group:'Gravy'}],['Lemon Chicken',350,{group:'Gravy'}],['Butter Chicken',350,{group:'Gravy'}],['Gauthi Chicken',300,{group:'Gravy'}],
 ['Rice (Boneless)',400,{group:'Rice'}],['Rice (With Bone)',380,{group:'Rice'}],['Khichdi (Boneless)',350,{group:'Rice'}],['Gravy Rice',200,{group:'Rice'}]],{butter:50}),
 ...rows('Mutton',[['Mutton Bheja',380],['Mutton Gravy',450],['Paya Soup',350]]),
 ...rows('Extras',[['Pav (2 pcs)',10],['Tandoori Nan Plain',60],['Tandoori Nan Butter',80],['Garlic Nan',100],['Tandoori Roti Plain',30],['Tandoori Roti Butter',40],['Chapati',15],['Chapati — Butter',20],['Rotla',30],['Rotla — Butter',40],['Khichdi',180],['Rice (Half)',80],['Rice (Full)',100],['Jeera Rice',130],['Green Chatani (Hot)',50],['Green Chatani',10],['Tomato Plate',15],['Roasted Papad',20],['Fry Papad',30]]),
 ...rows('Soft Drinks',[['Thumps Up',20],['Coke',20],['Sprite',20],['Maza',20],['Sosyo',20],['Butter Milk (Chhas)',30]]),
 ...rows('Indian Salmon — Dara Fish',[
 ['Regular Fry',400,{sizes:{Half:400,Full:650}}],['Green Chatni Masala Fry',450,{sizes:{Half:450,Full:700}}],['Semi Gravy',400,{sizes:{Half:400,Full:650}}],['Full Gravy',650],['Biryani',650],['Fish Tikka (Boneless)',850],['Patra Fish',750]],{butter:50,ghee:100}),
 ...rows('Prawns',[['Fry',330],['Semi Gravy — Red',330],['Semi Gravy — Green',380],['Full Gravy — Red',380],['Garlic Butter',380],['Rice',450],['Khichdi',480]],{butter:50}),
 ...rows('Crabs',[['Fry',null],['Gravy (Red)',null],['Semi Gravy (Red)',null],['Soup',600,{preorder:true}],['Khima',600,{preorder:true}]],{butter:50}),
 ...rows('Pomfret (Paplet)',[['Regular Fry',null],['White Masala',null],['Green Paplet',null,{surcharge:50}]],{butter:50,ghee:100}),
 ...rows('Scampi',[['Fry',null],['Semi Gravy (Red)',null],['Semi Gravy (Green)',null],['Full Gravy',null],['Khima',430],['Dal Scampi',450]],{butter:50}),
 ...rows('Seasonal Fish',['Modar','Bumla','Gariyu','Levta','Chelyu','Surmay','Alvo','Baagro','Morva','Jipto'].map(name=>[name,null])),
];

// Unique names use asset/Butter Chicken.png. Repeated names use a category
// folder, e.g. asset/Prawns/Fry.png, so different dishes never share a photo.
const imageFileName = name => name.replace(/[<>:"/\\|?*]/g, '-');
const imageNameCounts = new Map();
for (const item of menu) {
 const file = imageFileName(item.name);
 imageNameCounts.set(file, (imageNameCounts.get(file) || 0) + 1);
}
for (const item of menu) {
 const file = imageFileName(item.name);
 item.image = `asset/${imageNameCounts.get(file) > 1 ? imageFileName(item.category) + '/' : ''}${file}.png`;
}
