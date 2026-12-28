/* Kitchenware Lab: photography-led demo store. Photos licensed by Unsplash; products/prices are illustrative. */
const products=[
{ id:1,name:"CERAMIC POUR-OVER SET",desc:"Ceramic coffee dripper & mug",category:"Coffee",price:48,image:"https://images.unsplash.com/photo-1793078479552-eb98223c2ad8?auto=format&fit=crop&w=900&q=80" },
{ id:2,name:"CHEF'S KNIFE",desc:"Kitchen preparation knife",category:"Prep",price:125,image:"https://images.unsplash.com/photo-1793551279506-32db8b15c035?auto=format&fit=crop&w=900&q=80" },
{ id:3,name:"WOOD CUTTING BOARD",desc:"Handmade chopping board",category:"Prep",price:69,image:"https://images.unsplash.com/photo-1587302108992-20648821725d?auto=format&fit=crop&w=900&q=80" },
{ id:4,name:"CAST-IRON SKILLET",desc:"Heavy-duty stovetop frying pan",category:"Cookware",price:159,image:"https://images.unsplash.com/photo-1695089026973-c1067361d0e1?auto=format&fit=crop&w=900&q=80" },
{ id:5,name:"GLASS COFFEE CARAFE",desc:"Glass coffee serving carafe",category:"Coffee",price:59,image:"https://images.unsplash.com/photo-1509395595438-0a9e68bffa4a?auto=format&fit=crop&w=900&q=80" },
{ id:6,name:"CERAMIC DINNERWARE",desc:"Plates & bowls",category:"Dining",price:88,image:"https://images.unsplash.com/photo-1793167396164-131d0810db38?auto=format&fit=crop&w=900&q=80" },
{ id:7,name:"STAINLESS KETTLE",desc:"Stainless-steel kettle",category:"Coffee",price:112,image:"https://images.unsplash.com/photo-1559761340-1e6a341f0b51?auto=format&fit=crop&w=900&q=80" },
{ id:8,name:"MEASURING SPOONS",desc:"Kitchen measuring utensils",category:"Prep",price:36,image:"https://images.unsplash.com/photo-1674065919667-acc3237970b8?auto=format&fit=crop&w=900&q=80" },
{ id:9,name:"PEPPER & SALT MILLS",desc:"Wooden seasoning grinders",category:"Dining",price:42,image:"https://images.unsplash.com/photo-1653206223797-4a6a73cd0af2?auto=format&fit=crop&w=900&q=80" }
];
const $=s=>document.querySelector(s),money=n=>'S$'+n.toFixed(2);
let filter='All',term='',cart=[];
function image(p){return '<img loading="lazy" referrerpolicy="no-referrer" src="'+p.image+'" alt="Photograph showing '+p.desc+'" onerror="this.hidden=true;this.parentElement.classList.add(\'photo-failed\')">'}
function render(){const subset=products.filter(p=>(filter==='All'||p.category===filter)&&(p.name+' '+p.desc).toLowerCase().includes(term));$('#products').innerHTML=subset.length?subset.map(p=>`<article class="product"><div class="product-image"><span>PRODUCT / ${String(p.id).padStart(2,'0')}</span>${image(p)}<button data-add="${p.id}" aria-label="Add ${p.name} to demo bag">+</button></div><div class="product-info"><div><strong>${p.name}</strong><p>${p.desc} / ${p.category}</p></div><span>${money(p.price)}</span></div></article>`).join(''):'<p>No products match your search. Try a different category.</p>';}
function bagLine(p,i){return `<div class="cart-line">${image(p)}<div><strong>${p.name}</strong><p>${p.desc} · ${money(p.price)}</p><button type="button" data-remove="${i}" aria-label="Remove ${p.name} from bag">Remove item</button></div></div>`}
function updateCart(){const total=cart.reduce((s,p)=>s+p.price,0),count=cart.length;$('#bagCount').textContent=String(count).padStart(2,'0');$('#sideBagCount').textContent=count+' ITEM'+(count===1?'':'S');$('#floatingBagCount').textContent=count;$('#total').textContent=money(total);$('#sideTotal').textContent=money(total);const content=cart.length?cart.map(bagLine).join(''):'<div class="empty-bag">Your bag is empty. Add a product using the + button to see it here.</div>';$('#cartItems').innerHTML=content;$('#cartDrawerItems').innerHTML=content;}
function openCart(){const dialog=$('#cart');if(!dialog.open)dialog.showModal()}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));render()});
$('#search').addEventListener('input',e=>{term=e.target.value.toLowerCase().trim();render()});
$('#products').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;cart.push(products.find(p=>p.id===+b.dataset.add));updateCart();b.textContent='✓';setTimeout(()=>{if(b.isConnected)b.textContent='+'},700)});
function removeItem(e){const b=e.target.closest('[data-remove]');if(!b)return;cart.splice(Number(b.dataset.remove),1);updateCart();}
$('#cartItems').addEventListener('click',removeItem);$('#cartDrawerItems').addEventListener('click',removeItem);
$('#bag').onclick=openCart;$('#reviewBag').onclick=openCart;$('#floatingBag').onclick=openCart;
$('#architecture').onclick=$('#showArch').onclick=()=>$('#archDialog').showModal();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).close());
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
render();updateCart();
