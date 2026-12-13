/* ═══════════════════════════════════════════════════════════
   TRILLER.VE — script.js (JavaScript Vanilla)
   • Menú móvil  • Back-to-top  • Filtros  • Render de prendas
   • Carrito con localStorage  • Checkout → WhatsApp
   ═══════════════════════════════════════════════════════════ */
document.documentElement.classList.add('js'); // habilita animaciones reveal

/* ---------- 0. CONSTANTES ---------- */
const WA_NUMBER = '584246445255'; // +58 424-6445255 (10 dígitos VE)
const CART_KEY  = 'triller_cart_v1';
const SIZES     = ['S', 'M', 'L', 'XL'];
const PRINTS    = [ // colores de estampado neón de la marca
  { id: 'cian',    name: 'Cian Neón',    hex: '#00E5FF' },
  { id: 'verde',   name: 'Verde Neón',   hex: '#00FF66' },
  { id: 'amarillo',name: 'Amarillo',     hex: '#FFEE00' },
  { id: 'rosa',    name: 'Rosa Neón',    hex: '#FF007F' },
  { id: 'blanco',  name: 'Blanco',       hex: '#FFFFFF' },
  { id: 'rojo',    name: 'Rojo Triller', hex: '#FF0033' },
];
const fmt = n => '$' + n.toFixed(2).replace('.', ','); // formato VE: $48,50

/* ---------- 1. CATÁLOGO DE PRODUCTOS ---------- */
const PRODUCTS = [
  { id:'bt-neo',   name:'Babytee Neo-Tribal',      cat:'babytees',  catLabel:'Babytees',    price:17.50, old:20.00, kind:'babytee' },
  { id:'bt-corte', name:'Babytee Corte Rules',     cat:'babytees',  catLabel:'Babytees',    price:18.00, kind:'babytee' },
  { id:'ov-cyber', name:'Oversized Cyber Sigil',   cat:'oversized', catLabel:'Oversized',   price:22.00, kind:'tee' },
  { id:'ov-graf',  name:'Oversized Graffiti Tag',  cat:'oversized', catLabel:'Oversized',   price:22.50, kind:'tee' },
  { id:'bx-stn',   name:'Boxyfit Stencil',         cat:'boxyfit',   catLabel:'Boxyfit',     price:20.00, kind:'boxy' },
  { id:'bx-y2k',   name:'Boxyfit Y2K Chrome',      cat:'boxyfit',   catLabel:'Boxyfit',     price:21.00, kind:'boxy' },
  { id:'hd-tribal',name:'Hoodie Neo-Tribal',       cat:'hoodies',   catLabel:'Hoodies',     price:30.00, kind:'hoodie' },
  { id:'hd-flash', name:'Hoodie Back Flash',       cat:'hoodies',   catLabel:'Hoodies',     price:32.00, kind:'hoodie' },
  { id:'sh-cy',    name:'Shorts CY-150',           cat:'shorts',    catLabel:'Shorts',      price:15.00, kind:'shorts' },
  { id:'sh-reg',   name:'Shorts Regular',          cat:'shorts',    catLabel:'Shorts',      price:14.00, kind:'shorts' },
  { id:'pg-cargo', name:'Baggy Pants Cargo',       cat:'pants',     catLabel:'Baggy Pants', price:28.00, kind:'pants' },
  { id:'pg-tribal',name:'Baggy Pants Tribal',      cat:'pants',     catLabel:'Baggy Pants', price:28.50, kind:'pants' },
];

/* ---------- 2. GENERADOR DE ARTE SVG (prendas) ---------- */
/* Dibuja la silueta de la prenda con el color de estampado elegido.
   Así cada tarjeta muestra el estampado neón en vivo, sin fotos. */
const TRIBAL = `<g stroke="__A__" stroke-width="3" fill="none" stroke-linecap="round">
  <path d="M78 108 q10 -13 22 -1 q12 12 22 0"/>
  <path d="M84 121 h32"/>
  <path d="M100 95 l7 7 -7 7 -7 -7 z" fill="__A__" stroke="none"/>
</g>`;

function garmentSVG(kind, fill = '#181818', accent = '#FF0033') {
  let body = '';
  switch (kind) {
    case 'babytee': // franela corta
      body = `<path d="M62 26 Q100 46 138 26 L172 44 L156 80 L136 70 L136 168 Q100 178 64 168 L64 70 L44 80 L28 44 Z" fill="${fill}" stroke="#2e2e2e" stroke-width="2"/>`; break;
    case 'tee': // oversized
      body = `<path d="M58 26 Q100 48 142 26 L180 46 L162 90 L140 78 L140 186 L60 186 L60 78 L38 90 L20 46 Z" fill="${fill}" stroke="#2e2e2e" stroke-width="2"/>`; break;
    case 'boxy': // fit cuadrado
      body = `<path d="M56 30 Q100 46 144 30 L178 48 L164 88 L146 80 L146 158 L54 158 L54 80 L36 88 L22 48 Z" fill="${fill}" stroke="#2e2e2e" stroke-width="2"/>`; break;
    case 'hoodie': // hoodie con capucha y bolsillo
      body = `<path d="M60 34 Q100 52 140 34 L176 52 L160 94 L138 82 L138 190 L62 190 L62 82 L40 94 L24 52 Z" fill="${fill}" stroke="#2e2e2e" stroke-width="2"/>
        <path d="M66 40 Q100 -2 134 40 Q100 62 66 40 Z" fill="#202020" stroke="#2e2e2e" stroke-width="2"/>
        <line x1="92" y1="52" x2="90" y2="76" stroke="${accent}" stroke-width="2.5"/>
        <line x1="108" y1="52" x2="110" y2="76" stroke="${accent}" stroke-width="2.5"/>
        <path d="M76 150 h48 l-6 30 h-36 z" fill="#101010" stroke="#2e2e2e" stroke-width="2"/>`; break;
    case 'shorts':
      body = `<rect x="46" y="26" width="108" height="12" fill="#222"/>
        <path d="M48 38 L152 38 L164 150 L112 150 L100 96 L88 150 L36 150 Z" fill="${fill}" stroke="#2e2e2e" stroke-width="2"/>`; break;
    case 'pants': // baggy pants
      body = `<rect x="48" y="18" width="104" height="12" fill="#222"/>
        <path d="M50 30 L150 30 L162 214 L112 214 L100 100 L88 214 L38 214 Z" fill="${fill}" stroke="#2e2e2e" stroke-width="2"/>
        <rect x="124" y="96" width="26" height="30" fill="#101010" stroke="#2e2e2e" stroke-width="2"/>
        <line x1="60" y1="60" x2="86" y2="60" stroke="${accent}" stroke-width="2.5"/>`; break;
  }
  const chestY = (kind === 'shorts' || kind === 'pants') ? -999 : 0; // tribal solo en parte superior
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230">${body}
    <g transform="translate(0,${chestY})">${TRIBAL.replaceAll('__A__', accent)}</g></svg>`;
}
const svgURI = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

/* Render de las figuras estáticas del index (data-kind / data-fill / data-accent) */
document.querySelectorAll('.js-art').forEach(el => {
  el.innerHTML = garmentSVG(el.dataset.kind, el.dataset.fill || '#181818', el.dataset.accent || '#FF0033');
});

/* ---------- 3. RENDER DEL GRID DE PRODUCTOS ---------- */
const grid = document.getElementById('productGrid');
if (grid) {
  grid.innerHTML = PRODUCTS.map(p => `
    <article class="p-card" data-cat="${p.cat}" data-id="${p.id}">
      <figure class="p-fig">
        <img src="${svgURI(garmentSVG(p.kind, '#181818', PRINTS[0].hex))}" alt="${p.name}" loading="lazy">
      </figure>
      <div class="p-body">
        <p class="p-cat">${p.catLabel}</p>
        <h3 class="p-name">${p.name}</h3>

        <div class="opt">
          <p class="opt-label">Talla</p>
          <div class="sizes" role="group" aria-label="Talla">
            ${SIZES.map(s => `<button type="button" class="size${s === 'M' ? ' on' : ''}" data-size="${s}">${s}</button>`).join('')}
          </div>
        </div>

        <div class="opt">
          <p class="opt-label">Color del estampado</p>
          <div class="dots" role="group" aria-label="Color del estampado">
            ${PRINTS.map((c, i) => `<button type="button" class="dot${i === 0 ? ' on' : ''}" data-print="${c.id}" style="background:${c.hex}" aria-label="${c.name}"></button>`).join('')}
          </div>
        </div>

        <div class="p-foot">
          <span class="p-price">${fmt(p.price)}${p.old ? ` <s style="font-size:.7em;color:#777">${fmt(p.old)}</s>` : ''}</span>
          <button type="button" class="btn btn--sm btn--solid add-btn">Añadir al carrito</button>
        </div>
      </div>
    </article>`).join('');

  /* Selección de talla (delegación de eventos) */
  grid.addEventListener('click', e => {
    const size = e.target.closest('.size');
    if (size) {
      size.parentElement.querySelectorAll('.size').forEach(b => b.classList.remove('on'));
      size.classList.add('on');
      return;
    }
    const dot = e.target.closest('.dot');
    if (dot) {
      dot.parentElement.querySelectorAll('.dot').forEach(b => b.classList.remove('on'));
      dot.classList.add('on');
      // Actualiza la vista previa del estampado en la tarjeta
      const card = dot.closest('.p-card');
      const prod = PRODUCTS.find(p => p.id === card.dataset.id);
      const print = PRINTS.find(c => c.id === dot.dataset.print);
      card.querySelector('.p-fig img').src = svgURI(garmentSVG(prod.kind, '#181818', print.hex));
      return;
    }
    const add = e.target.closest('.add-btn');
    if (add) {
      const card = add.closest('.p-card');
      const prod  = PRODUCTS.find(p => p.id === card.dataset.id);
      const size  = card.querySelector('.size.on')?.dataset.size;
      const print = PRINTS.find(c => c.id === card.querySelector('.dot.on')?.dataset.print);
      if (!size) { showToast('⚠️ Elige una talla primero'); return; }
      addToCart({ id: prod.id, name: prod.name, price: prod.price, size, printId: print.id, printHex: print.hex, printName: print.name, kind: prod.kind });
    }
  });
}

/* ---------- 4. FILTROS POR CATEGORÍA ---------- */
document.querySelectorAll('.chip[data-filter]').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip[data-filter]').forEach(c => c.classList.remove('on'));
    chip.classList.add('on');
    const f = chip.dataset.filter;
    let visible = 0;
    document.querySelectorAll('.p-card').forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('hide', !show);
      if (show) { visible++; card.style.animation = 'none'; void card.offsetWidth; card.style.animation = ''; }
    });
    const empty = document.getElementById('emptyNote');
    if (empty) empty.hidden = visible > 0;
  });
});

/* ---------- 5. CARRITO (localStorage) ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { cart = []; }

const saveCart = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));

function addToCart(item) {
  const key = `${item.id}|${item.size}|${item.printId}`;
  const found = cart.find(i => i.key === key);
  if (found) found.qty += 1;
  else cart.push({ ...item, key, qty: 1 });
  saveCart(); renderCart();
  showToast(`✓ ${item.name} (${item.size} / ${item.printName}) añadido`);
  // Pequeño rebote del contador
  const badge = document.getElementById('cartCount');
  if (badge) { badge.animate([{transform:'scale(1)'},{transform:'scale(1.5)'},{transform:'scale(1)'}], {duration:350}); }
}

function changeQty(key, delta) {
  const it = cart.find(i => i.key === key);
  if (!it) return;
  it.qty += delta;
  if (it.qty <= 0) cart = cart.filter(i => i.key !== key);
  saveCart(); renderCart();
}

function removeItem(key) { cart = cart.filter(i => i.key !== key); saveCart(); renderCart(); }

function renderCart() {
  const box   = document.getElementById('cartItems');
  const badge = document.getElementById('cartCount');
  const total = document.getElementById('cartTotal');
  if (!box) return;

  const count = cart.reduce((s, i) => s + i.qty, 0);
  if (badge) { badge.textContent = count; badge.hidden = count === 0; }

  if (cart.length === 0) {
    box.innerHTML = '<p class="cart-empty">Tu carrito está vacío…<br>¡rompe el estilo y llénalo! 🔥</p>';
  } else {
    box.innerHTML = cart.map(i => `
      <div class="c-item">
        <div class="c-thumb"><img src="${svgURI(garmentSVG(i.kind, '#181818', i.printHex))}" alt=""></div>
        <div>
          <p class="c-name">${i.name}</p>
          <p class="c-meta">Talla ${i.size} · Estampado ${i.printName}</p>
          <p class="c-price">${fmt(i.price * i.qty)}</p>
        </div>
        <div class="c-ctrl">
          <div class="c-qty">
            <button data-act="minus" data-key="${i.key}" aria-label="Restar">−</button>
            <span>${i.qty}</span>
            <button data-act="plus" data-key="${i.key}" aria-label="Sumar">+</button>
          </div>
          <button class="c-del" data-act="del" data-key="${i.key}">quitar</button>
        </div>
      </div>`).join('');
  }
  if (total) total.textContent = fmt(cart.reduce((s, i) => s + i.price * i.qty, 0));
}

/* Controles del drawer (delegación) */
const cartBox = document.getElementById('cartItems');
if (cartBox) {
  cartBox.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const { act, key } = btn.dataset;
    if (act === 'plus')  changeQty(key, 1);
    if (act === 'minus') changeQty(key, -1);
    if (act === 'del')   removeItem(key);
  });
}

/* Vaciar carrito */
const clearBtn = document.getElementById('clearCart');
if (clearBtn) clearBtn.addEventListener('click', () => {
  if (!cart.length) { showToast('El carrito ya está vacío'); return; }
  if (!confirm('¿Seguro que quieres vaciar el carrito?')) return;
  cart = []; saveCart(); renderCart(); showToast('🗑️ Carrito vaciado');
});

/* ---------- 6. CHECKOUT → WHATSAPP ---------- */
function openWhatsApp(msg) {
  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  const win = window.open(url, '_blank');
  if (win) {
    showToast('✅ Abriendo WhatsApp… revisa el mensaje enviado');
  } else {
    showToast('⚠️ No se pudo abrir WhatsApp. Revisa el bloqueo de ventanas emergentes o escríbenos al +58 424-6445255');
  }
}

const checkoutBtn = document.getElementById('checkoutBtn');
if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
  if (!cart.length) { showToast('⚠️ Tu carrito está vacío'); return; }
  const lines = cart.map(i =>
    `▪ ${i.qty}× ${i.name} | Talla: ${i.size} | Estampado: ${i.printName} → ${fmt(i.price * i.qty)}`
  ).join('\n');
  const total = fmt(cart.reduce((s, i) => s + i.price * i.qty, 0));
  const msg =
`Hola TRILLER 🔥 quiero finalizar este pedido:

${lines}

💰 SUBTOTAL: ${total}
(A tasa BCV / coordinar envío o delivery en Maturín)
📍 @triller.ve`;
  openWhatsApp(msg);
});

/* CTAs de combos del index → mensaje directo a WhatsApp */
document.querySelectorAll('.combo-cta').forEach(btn => {
  btn.addEventListener('click', () => {
    const msg = `Hola TRILLER 🔥 quiero pedir el "${btn.dataset.combo}". ¿Está disponible?`;
    openWhatsApp(msg);
  });
});

/* ---------- 6b. LIGHTBOX: ampliar imágenes de producto/combo ---------- */
const lightbox      = document.getElementById('lightbox');
const lightboxImg   = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const ZOOMABLE      = '.combo-img, .p-fig img';
let lightboxTrigger = null;

function openLightbox(img) {
  if (!lightbox || !lightboxImg) return;
  lightboxTrigger = img;
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt || '';
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add('show'));
  document.body.style.overflow = 'hidden';
  lightboxClose?.focus();
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;
  lightbox.classList.remove('show');
  setTimeout(() => { lightbox.hidden = true; lightboxImg.src = ''; }, 250);
  document.body.style.overflow = '';
  lightboxTrigger?.focus();
  lightboxTrigger = null;
}

/* Accesibilidad: las imágenes ampliables se comportan como botones */
document.querySelectorAll(ZOOMABLE).forEach(img => {
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  img.setAttribute('aria-label', `${img.alt || 'Imagen'} — ampliar`);
});

document.addEventListener('click', e => {
  const img = e.target.closest?.(ZOOMABLE);
  if (img) openLightbox(img);
});
document.addEventListener('keydown', e => {
  if (!lightbox || lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
});
document.addEventListener('keydown', e => {
  const img = e.target.closest?.(ZOOMABLE);
  if (img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openLightbox(img); }
});
lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

/* ---------- 7. DRAWER: abrir / cerrar ---------- */
const drawer = document.getElementById('drawer');
const scrim  = document.getElementById('scrim');

function openDrawer() {
  drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
  scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('show'));
  document.body.style.overflow = 'hidden';
}
function closeDrawer() {
  drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
  scrim.classList.remove('show'); setTimeout(() => scrim.hidden = true, 300);
  document.body.style.overflow = '';
}
document.getElementById('openDrawer') ?.addEventListener('click', openDrawer);
document.getElementById('closeDrawer')?.addEventListener('click', closeDrawer);
scrim?.addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

/* ---------- 8. MENÚ HAMBURGUESA ---------- */
const burger = document.getElementById('burger');
const nav = document.getElementById('mainNav');
if (burger && nav) {
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));
}

/* ---------- 8b. SCROLLSPY: resalta el enlace de la sección visible ---------- */
if (nav) {
  const spyLinks = [...nav.querySelectorAll('a.nav-link')].filter(a => a.hash && a.pathname === location.pathname);
  const homeLink = nav.querySelector('a.nav-link:not([href*="#"])');
  const spySections = spyLinks
    .map(link => ({ link, el: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
    .filter(s => s.el);

  let spyTick = false;
  const updateNavSpy = () => {
    spyTick = false;
    if (!spySections.length) return;
    const offset = (document.querySelector('.hdr')?.offsetHeight || 0) + 24;
    /* La sección activa es la más cercana por encima del offset (orden real del DOM,
       no el orden de los enlaces del menú). */
    let current = null;
    spySections.forEach(s => {
      const top = s.el.getBoundingClientRect().top - offset;
      if (top <= 0 && (!current || top > current.top)) current = { s, top };
    });
    current = current ? current.s : null;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      const last = spySections.reduce((a, b) => (a.el.getBoundingClientRect().top > b.el.getBoundingClientRect().top ? a : b));
      current = last;
    }
    nav.querySelectorAll('a.nav-link').forEach(a => { a.classList.remove('on'); a.removeAttribute('aria-current'); });
    if (current) {
      current.link.classList.add('on');
      current.link.setAttribute('aria-current', 'location');
    } else if (homeLink) {
      homeLink.classList.add('on');
      homeLink.setAttribute('aria-current', 'page');
    }
  };
  const queueNavSpy = () => { if (!spyTick) { spyTick = true; requestAnimationFrame(updateNavSpy); } };
  window.addEventListener('scroll', queueNavSpy, { passive: true });
  window.addEventListener('resize', queueNavSpy);
  updateNavSpy();
}

/* ---------- 9. BACK-TO-TOP (aparece tras 300px de scroll) ---------- */
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
  toTop?.classList.toggle('show', window.scrollY > 300);
  document.querySelector('.hdr')?.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });
toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------- 10. SCROLL REVEAL (IntersectionObserver) ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* ---------- 11. TOAST DE FEEDBACK ---------- */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- 12. INICIALIZACIÓN ---------- */
renderCart(); // pinta carrito y contador guardados en localStorage
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------- 13. LUZ AMBIENTAL QUE SIGUE EL CURSOR (Eliminada) ---------- */