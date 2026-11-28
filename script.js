// CATÁLOGO: agregá tus productos reales en este arreglo.
// Cada producto puede incluir: id, name, category, price, description, image.
// No se cargaron productos ni precios de ejemplo para no mostrar información inventada.
const products = [];
const WHATSAPP_NUMBER = ""; // Reemplazar por el número con código de país, sin + ni espacios. Ej: 54911XXXXXXXX

let cart = JSON.parse(localStorage.getItem("glowGraceCart") || "[]");
const $ = (s) => document.querySelector(s);
const money = (n) => new Intl.NumberFormat("es-AR", {style:"currency",currency:"ARS",maximumFractionDigits:0}).format(n);

function renderProducts(){
  const q = ($("#searchInput").value || "").toLowerCase().trim();
  const cat = $("#categoryFilter").value;
  const filtered = products.filter(p => (cat==="Todos" || p.category===cat) && (`${p.name} ${p.category} ${p.description||""}`).toLowerCase().includes(q));
  $("#productGrid").innerHTML = filtered.map(p => `
    <article class="product-card">
      <div class="product-image">${p.image ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:contain;position:relative;z-index:2">` : `<div class="product-placeholder"><div class="product-symbol">✦</div>GLOW GRACE</div>`}</div>
      <div class="product-info"><span class="product-category">${p.category}</span><button class="add-btn" onclick="addToCart('${p.id}')" aria-label="Agregar ${p.name}">+</button><div class="product-name">${p.name}</div><div class="product-price">${money(p.price)}</div></div>
    </article>`).join("");
  $("#emptyNote").style.display = filtered.length ? "none" : "block";
  $("#productGrid").style.display = filtered.length ? "grid" : "none";
}
function saveCart(){localStorage.setItem("glowGraceCart",JSON.stringify(cart));renderCart();}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;const found=cart.find(x=>x.id===id);if(found)found.qty++;else cart.push({id,qty:1});saveCart();$("#toast").classList.add("show");setTimeout(()=>$("#toast").classList.remove("show"),1600);}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart();}
function renderCart(){
  const count=cart.reduce((s,x)=>s+x.qty,0);$("#cartCount").textContent=count;
  const lines=cart.map(x=>{const p=products.find(y=>y.id===x.id);return p?{...p,qty:x.qty}:null}).filter(Boolean);
  $("#cartItems").innerHTML=lines.length?lines.map(p=>`<div class="cart-line"><div><strong>${p.name}</strong><small>${money(p.price)} c/u · ${money(p.price*p.qty)}</small></div><div class="qty-controls"><button onclick="changeQty('${p.id}',-1)">−</button><span>${p.qty}</span><button onclick="changeQty('${p.id}',1)">+</button></div></div>`).join(""):`<div class="cart-empty">Todavía no agregaste productos.<br><span>¡Hay muchos favoritos esperándote! ✦</span></div>`;
  $("#cartTotal").textContent=money(lines.reduce((s,p)=>s+p.price*p.qty,0));
}
function openCart(){ $("#cartDrawer").classList.add("open");$("#cartOverlay").classList.add("open");}
function closeCart(){ $("#cartDrawer").classList.remove("open");$("#cartOverlay").classList.remove("open");}
$("#openCart").addEventListener("click",openCart);$("#closeCart").addEventListener("click",closeCart);$("#cartOverlay").addEventListener("click",closeCart);
$("#searchToggle").addEventListener("click",()=>{document.querySelector("#searchBox").scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>$("#searchInput").focus(),400);});
$("#searchInput").addEventListener("input",renderProducts);$("#categoryFilter").addEventListener("change",renderProducts);
$("#menuToggle").addEventListener("click",()=>$("#mobileNav").classList.toggle("open"));
document.querySelectorAll(".category").forEach(a=>a.addEventListener("click",()=>{const c=a.dataset.category;$("#categoryFilter").value=c;renderProducts();}));
$("#checkoutBtn").addEventListener("click",()=>{
  if(!cart.length){alert("Tu carrito está vacío.");return;}
  if(!WHATSAPP_NUMBER){alert("Para activar los pedidos, agregá el número de WhatsApp en script.js (variable WHATSAPP_NUMBER).");return;}
  const lines=cart.map(x=>{const p=products.find(y=>y.id===x.id);return p?`• ${p.name} x${x.qty} — ${money(p.price*x.qty)}`:"";}).filter(Boolean);
  const total=cart.reduce((s,x)=>{const p=products.find(y=>y.id===x.id);return s+(p?p.price*x.qty:0)},0);
  const message=`¡Hola! Quiero hacer este pedido en Glow Grace 💗\n\n${lines.join("\n")}\n\nTOTAL: ${money(total)}\n\n¿Me indican cómo continuar?`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,"_blank");
});
renderProducts();renderCart();
