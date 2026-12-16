/* ═══════════════════════════════════════════════════════════
   TRILLER.VE — script.js (JavaScript Vanilla)
   • Menú móvil  • Back-to-top  • Filtros  • Render de prendas
   • Carrito con localStorage  • Checkout → WhatsApp
   ═══════════════════════════════════════════════════════════ */
document.documentElement.classList.add('js'); // habilita animaciones reveal

/* ---------- 0. CONSTANTES ---------- */
const WA_NUMBER = '584246445255'; // +58 424-6445255 (10 dígitos VE)
const CART_KEY  = 'triller_cart_v1';
const SIZES     = ['S', 'M', 'L'];
const PRINTS    = [ // colores de estampado neón de la marca
  { id: 'cian',    name: 'Cian Neón',    hex: '#00E5FF' },
  { id: 'verde',   name: 'Verde Neón',   hex: '#00FF66' },
  { id: 'amarillo',name: 'Amarillo',     hex: '#FFEE00' },
  { id: 'rosa',    name: 'Rosa Neón',    hex: '#FF007F' },
  { id: 'blanco',  name: 'Blanco',       hex: '#FFFFFF' },
  { id: 'rojo',    name: 'Rojo Triller', hex: '#FF0033' },
];
const fmt = n => '$' + n.toFixed(2); // formato: $48.50

/* ---------- 1. CATÁLOGO DE PRODUCTOS ---------- */
const PRODUCTS = [
  { id:'bt-neo',   name:'Babytee Neo-Tribal',      cat:'babytees',  catLabel:'Babytees',    price:17.50, img:'assets/camisaChoppersEspaldaNBGRECORTE.png', back:'assets/camisaChoppersSinFondo.png', kind:'babytee' },
  { id:'bt-corte', name:'Babytee Corte Rules',     cat:'babytees',  catLabel:'Babytees',    price:18.00, img:'assets/2oversized (1).png', back:'assets/combo-2oversized.png', kind:'babytee' },
  { id:'ov-cyber', name:'Oversized Cyber Sigil',   cat:'oversized', catLabel:'Oversized',   price:22.00, img:'assets/camisaChoppersEspaldaNBGRECORTE.png', back:'assets/camisaChoppersSinFondo.png', kind:'tee' },
  { id:'ov-graf',  name:'Oversized Graffiti Tag',  cat:'oversized', catLabel:'Oversized',   price:22.50, img:'assets/2oversized (1).png', back:'assets/combo-2oversized.png', kind:'tee' },
  { id:'bx-stn',   name:'Boxyfit Stencil',         cat:'boxyfit',   catLabel:'Boxyfit',     price:20.00, img:'assets/camisaChoppersEspaldaNBGRECORTE.png', back:'assets/camisaChoppersSinFondo.png', kind:'boxy' },
  { id:'bx-y2k',   name:'Boxyfit Y2K Chrome',      cat:'boxyfit',   catLabel:'Boxyfit',     price:21.00, img:'assets/2oversized (1).png', back:'assets/combo-2oversized.png', kind:'boxy' },
  { id:'hd-tribal',name:'Hoodie Neo-Tribal',       cat:'hoodies',   catLabel:'Hoodies',     price:30.00, img:'assets/hoodieBaggy (1).png', back:'assets/combo-hoodieBaggy.png', kind:'hoodie' },
  { id:'hd-flash', name:'Hoodie Back Flash',       cat:'hoodies',   catLabel:'Hoodies',     price:32.00, img:'assets/2hoodies (1).png', back:'assets/combo-2hoodies.png', kind:'hoodie' },
  { id:'sh-cy',    name:'Shorts CY-150',           cat:'shorts',    catLabel:'Shorts',      price:15.00, img:'assets/camisaChoppersEspaldaNBGRECORTE.png', back:'assets/camisaChoppersSinFondo.png', kind:'shorts' },
  { id:'sh-reg',   name:'Shorts Regular',          cat:'shorts',    catLabel:'Shorts',      price:14.00, img:'assets/2oversized (1).png', back:'assets/combo-2oversized.png', kind:'shorts' },
  { id:'pg-cargo', name:'Baggy Pants Cargo',       cat:'pants',     catLabel:'Baggy Pants', price:28.00, img:'assets/hoodieBaggy (1).png', back:'assets/combo-hoodieBaggy.png', kind:'pants' },
  { id:'pg-tribal',name:'Baggy Pants Tribal',      cat:'pants',     catLabel:'Baggy Pants', price:28.50, img:'assets/2hoodies (1).png', back:'assets/combo-2hoodies.png', kind:'pants' },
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
    <article class="combo rv" tabindex="0" data-combo-id="${p.id}" data-combo-price="${p.price}" data-combo-name="${p.name}" data-back="${p.back}" data-kind="${p.kind}">
      <div class="combo-art"><img class="combo-img" src="${p.img}" alt="${p.name}" loading="lazy" decoding="async"></div>
      <h3 class="combo-name">${p.name}</h3>
      <div class="combo-meta">
        <div class="sizes combo-sizes" role="group" aria-label="Talla">
          ${SIZES.map((s, i) => `<button type="button" class="size${i === 1 ? ' on' : ''}" data-size="${s}">${s}</button>`).join('')}
        </div>
        <strong class="sticker-price">${fmt(p.price)}</strong>
      </div>
      <button class="btn btn--sm btn--solid combo-cta" data-combo="${p.name} — ${fmt(p.price)}">Añadir al carrito</button>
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
    document.querySelectorAll('.combo').forEach(card => {
      const prod = PRODUCTS.find(p => p.id === card.dataset.comboId);
      const show = f === 'all' || prod?.cat === f;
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

function addToCart(item, qty = 1) {
  const key = `${item.id}|${item.size}|${item.printId}`;
  const found = cart.find(i => i.key === key);
  if (found) found.qty += qty;
  else cart.push({ ...item, key, qty });
  saveCart(); renderCart();
  const label = item.isCombo ? `${item.name} (Talla ${item.size})` : `${item.name} (${item.size} / ${item.printName})`;
  showToast(`✓ ${qty > 1 ? qty + '× ' : ''}${label} añadido`);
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
        <div class="c-thumb"><img src="${i.thumb ? encodeURI(i.thumb) : svgURI(garmentSVG(i.kind, '#181818', i.printHex || '#FF0033'))}" alt=""></div>
        <div>
          <p class="c-name">${i.name}</p>
          <p class="c-meta">Talla ${i.size} · ${i.isCombo ? 'Combo' : `Estampado ${i.printName}`}</p>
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
    `▪ ${i.qty}× ${i.name} | Talla: ${i.size} | ${i.isCombo ? 'Combo' : `Estampado: ${i.printName}`} → ${fmt(i.price * i.qty)}`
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

/* Selectores de talla de los combos */
document.querySelectorAll('.combo .size').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.combo').querySelectorAll('.size').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
  });
});

/* CTAs de combos/productos → añadir directamente al carrito según la talla seleccionada en la tarjeta */
document.querySelectorAll('.combo-cta').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const card = btn.closest('.combo');
    if (!card) return;
    const sizeBtn = card.querySelector('.size.on');
    if (!sizeBtn) {
      showToast('⚠️ Elige una talla primero');
      return;
    }
    const size = sizeBtn.dataset.size;
    const name = card.dataset.comboName || card.querySelector('.combo-name')?.textContent.trim() || 'Prenda';
    const price = parseFloat(card.dataset.comboPrice) || 0;
    const id = card.dataset.comboId || name.toLowerCase().replace(/\s+/g, '-');
    const kind = card.dataset.kind || 'tee';
    const front = card.querySelector('.combo-img')?.getAttribute('src') || '';

    addToCart({
      id: `${id}-${size}`, name: `${name} (${size})`, price, size,
      printId: 'combo', printHex: '#FF0033', printName: 'Combo',
      kind, thumb: front, isCombo: true
    }, 1);
  });
});

/* ---------- 6a. PDP DE COMBOS: detalle, vistas, cantidades por talla y medidas ---------- */
const pdp = document.getElementById('pdp');
if (pdp) {
  const pdpImg         = document.getElementById('pdpImg');
  const pdpName        = document.getElementById('pdpName');
  const pdpUnit        = document.getElementById('pdpUnit');
  const pdpKicker      = document.getElementById('pdpKicker');
  const pdpSummaryCount= document.getElementById('pdpSummaryCount');
  const pdpSummaryTotal= document.getElementById('pdpSummaryTotal');
  const pdpAdd         = document.getElementById('pdpAdd');
  const pdpMeasure     = document.getElementById('pdpMeasure');
  const pdpClose       = document.getElementById('pdpClose');
  const pdpFrontThumb  = document.getElementById('pdpFrontThumb');
  const pdpBackThumb   = document.getElementById('pdpBackThumb');
  const pdpViews       = [...pdp.querySelectorAll('.pdp-view')];
  const sizeRows       = [...pdp.querySelectorAll('.pdp-size-row')];
  const sizesModal     = document.getElementById('sizesModal');
  const sizesClose     = document.getElementById('sizesClose');
  const lightbox       = document.getElementById('lightbox');
  const lightboxImg    = document.getElementById('lightboxImg');

  let pdpState = { card: null, price: 0, front: '', back: '', name: '', id: '', kind: 'tee', qtys: { S: 0, M: 0, L: 0 } };

  const updatePdpSummary = () => {
    let totalQty = 0;
    let totalPrice = 0;
    Object.entries(pdpState.qtys).forEach(([size, q]) => {
      totalQty += q;
      totalPrice += q * pdpState.price;
    });
    if (pdpSummaryCount) pdpSummaryCount.textContent = `${totalQty} ${totalQty === 1 ? 'prenda' : 'prendas'}`;
    if (pdpSummaryTotal) pdpSummaryTotal.textContent = `Subtotal ${fmt(totalPrice)}`;
    if (pdpAdd) {
      const span = pdpAdd.querySelector('span') || pdpAdd;
      span.textContent = totalQty > 0 ? `Añadir al carrito (${totalQty})` : 'Añadir al carrito';
      pdpAdd.disabled = totalQty === 0;
    }
  };

  const setPdpView = view => {
    const isBack = view === 'back';
    if (pdpImg) {
      pdpImg.src = isBack ? pdpState.back : pdpState.front;
      pdpImg.alt = pdpState.name + (isBack ? ' — espalda' : ' — frente');
    }
    pdpViews.forEach(b => {
      const on = b.dataset.view === view;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  };

  const openPdp = card => {
    const img   = card.querySelector('.combo-img');
    const name  = card.dataset.comboName || card.querySelector('.combo-name')?.textContent.trim() || 'Combo';
    const price = parseFloat(card.dataset.comboPrice) || 0;
    const front = img?.getAttribute('src') || '';
    const back  = card.dataset.back || front;
    pdpState = {
      card, price, front, back, name,
      id: card.dataset.comboId || name.toLowerCase().replace(/\s+/g, '-'),
      kind: card.dataset.kind || 'tee',
      qtys: { S: 0, M: 0, L: 0 }
    };
    if (pdpName) pdpName.textContent = name;
    if (pdpUnit) pdpUnit.textContent = fmt(price);
    if (pdpKicker) pdpKicker.textContent = pdpState.id.toUpperCase();
    if (pdpFrontThumb) { pdpFrontThumb.src = front; pdpFrontThumb.alt = name; }
    if (pdpBackThumb)  { pdpBackThumb.src  = back;  pdpBackThumb.alt  = name + ' espalda'; }
    
    sizeRows.forEach(row => {
      const size = row.querySelector('.size').dataset.size;
      const qVal = row.querySelector('.pdp-q-val');
      if (qVal) qVal.textContent = pdpState.qtys[size] || 0;
    });

    pdpViews.forEach(b => {
      const on = b.dataset.view === 'front';
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    if (pdpImg) { pdpImg.src = front; pdpImg.alt = name; }
    updatePdpSummary();
    pdp.hidden = false;
    requestAnimationFrame(() => pdp.classList.add('show'));
    document.body.style.overflow = 'hidden';
    pdpClose?.focus();
  };

  const closeSizes = () => {
    if (!sizesModal || sizesModal.hidden) return;
    sizesModal.hidden = true;
    pdpMeasure?.focus();
  };

  const closePdp = () => {
    if (pdp.hidden) return;
    pdp.classList.remove('show');
    if (sizesModal && !sizesModal.hidden) closeSizes();
    setTimeout(() => { pdp.hidden = true; }, 250);
    document.body.style.overflow = '';
    pdpState.card?.focus();
  };

  const openSizes = () => {
    if (!sizesModal) return;
    sizesModal.hidden = false;
    requestAnimationFrame(() => sizesModal.classList.add('show'));
    sizesClose?.focus();
  };

  pdpViews.forEach(btn => btn.addEventListener('click', () => setPdpView(btn.dataset.view)));

  sizeRows.forEach(row => {
    const sizeBtn = row.querySelector('.size');
    const minusBtn = row.querySelector('.pdp-q-minus');
    const plusBtn = row.querySelector('.pdp-q-plus');
    const qVal = row.querySelector('.pdp-q-val');
    const size = sizeBtn?.dataset.size || 'M';

    minusBtn?.addEventListener('click', () => {
      if (pdpState.qtys[size] > 0) {
        pdpState.qtys[size] -= 1;
        if (qVal) qVal.textContent = pdpState.qtys[size];
        updatePdpSummary();
      }
    });

    plusBtn?.addEventListener('click', () => {
      pdpState.qtys[size] = Math.min(99, (pdpState.qtys[size] || 0) + 1);
      if (qVal) qVal.textContent = pdpState.qtys[size];
      updatePdpSummary();
    });
  });

  pdpAdd?.addEventListener('click', () => {
    Object.entries(pdpState.qtys).forEach(([size, qty]) => {
      if (qty > 0) {
        addToCart({
          id: `${pdpState.id}-${size}`, name: `${pdpState.name} (${size})`, price: pdpState.price, size,
          printId: 'combo', printHex: '#FF0033', printName: 'Combo',
          kind: pdpState.kind, thumb: pdpState.front, isCombo: true
        }, qty);
      }
    });
    closePdp();
  });

  pdpImg?.addEventListener('click', () => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = pdpImg.currentSrc || pdpImg.src;
    lightboxImg.alt = pdpImg.alt || '';
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('show'));
  });

  pdpMeasure?.addEventListener('click', openSizes);
  sizesClose?.addEventListener('click', closeSizes);
  sizesModal?.addEventListener('click', e => { if (e.target === sizesModal) closeSizes(); });
  pdpClose?.addEventListener('click', closePdp);
  pdp.addEventListener('click', e => { if (e.target === pdp) closePdp(); });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (sizesModal && !sizesModal.hidden) { closeSizes(); return; }
    if (!pdp.hidden) closePdp();
  });

  document.querySelectorAll('.combo').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('button, a')) return;
      openPdp(card);
    });
    card.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
        e.preventDefault();
        openPdp(card);
      }
    });
  });

  document.addEventListener('keydown', e => {
    const cards = [...document.querySelectorAll('.combo')];
    const currentIndex = cards.indexOf(document.activeElement);
    if (currentIndex !== -1) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = cards[(currentIndex + 1) % cards.length];
        next?.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = cards[(currentIndex - 1 + cards.length) % cards.length];
        prev?.focus();
      }
    }
  });
}

/* ---------- 6b. LIGHTBOX: ampliar imágenes de producto/combo ---------- */
const lightbox      = document.getElementById('lightbox');
const lightboxImg   = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const ZOOMABLE      = '.p-fig img';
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