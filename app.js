/* ==========================================================================
   MARKETPLACE CONECTA — LÓGICA DE APLICACIÓN (SPA)
   Incluye:
   - Pantalla 1: Catálogo, búsqueda rápida, filtros, carrito, pedidos e IA
   - Pantalla 2: Compra guiada en 4 pasos con progreso, flechas y asistente IA
   - Pantalla 3: Panel Vendedor con KPIs, CRUD de productos, pedidos, stock y alertas IA
   ========================================================================== */

const STORAGE_KEY = 'marketplace_conecta_state_v1';

const DEFAULT_STATE = {
  products: [
    {
      id: 1,
      name: 'Auriculares Bluetooth Pro',
      price: 20,
      stock: 10,
      category: 'Tecnología',
      rating: 4.9,
      aiRecommended: true,
      icon: 'fa-headphones',
      desc: 'Cancelación de ruido activa y 24h de batería.'
    },
    {
      id: 2,
      name: 'Lámpara LED Inteligente',
      price: 15,
      stock: 2,
      category: 'Hogar',
      rating: 4.7,
      aiRecommended: true,
      icon: 'fa-lightbulb',
      desc: 'Luz regulable cálida/fría con control táctil.'
    },
    {
      id: 3,
      name: 'Mouse Ergonómico Inalámbrico',
      price: 10,
      stock: 14,
      category: 'Oficina',
      rating: 4.8,
      aiRecommended: true,
      icon: 'fa-computer-mouse',
      desc: 'Diseño silencioso ideal para largas jornadas.'
    },
    {
      id: 4,
      name: 'Mochila Urbana Antirrobo',
      price: 35,
      stock: 8,
      category: 'Accesorios',
      rating: 4.6,
      aiRecommended: false,
      icon: 'fa-suitcase-rolling',
      desc: 'Puerto USB integrado y tela impermeable.'
    },
    {
      id: 5,
      name: 'Soporte Aluminio para Laptop',
      price: 18,
      stock: 3,
      category: 'Oficina',
      rating: 4.9,
      aiRecommended: true,
      icon: 'fa-laptop',
      desc: 'Plegable, ligero y con 6 niveles de altura.'
    },
    {
      id: 6,
      name: 'Botella Térmica Smart',
      price: 12,
      stock: 1,
      category: 'Hogar',
      rating: 4.5,
      aiRecommended: false,
      icon: 'fa-bottle-water',
      desc: 'Mantiene bebidas frías 24h con sensor de temperatura.'
    }
  ],
  cart: [
    { productId: 1, qty: 1 }
  ],
  orders: [
    {
      id: 'ORD-1024',
      date: '12 Dic 2026',
      customer: 'María López',
      items: [{ name: 'Mouse Ergonómico Inalámbrico', qty: 2, price: 10 }],
      total: 20,
      status: 'Entregado',
      payment: 'Tarjeta'
    },
    {
      id: 'ORD-1025',
      date: '13 Dic 2026',
      customer: 'Carlos Pérez',
      items: [{ name: 'Auriculares Bluetooth Pro', qty: 1, price: 20 }],
      total: 20,
      status: 'En camino',
      payment: 'Yape / Plin'
    }
  ]
};

let state = loadState();
let currentScreen = 'store';
let selectedCategory = 'Todos';
let aiOnlyMode = false;

// Estado de Compra Guiada (Pantalla 2)
let checkoutStep = 1;
let checkoutCompleted = false;
let checkoutData = {
  fullName: 'Ana Torres',
  address: 'Av. Larco 450, Dpto 302',
  city: 'Miraflores, Lima',
  reference: 'Frente al parque central',
  shippingMethod: 'standard', // standard ($0) | express ($5)
  paymentMethod: 'card' // card | wallet | cash
};

// Estado de Panel Vendedor (Pantalla 3)
let sellerTab = 'products';

// ======================== PERSISTENCIA ========================
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn('No se pudo cargar localStorage:', e);
  }
  return structuredClone(DEFAULT_STATE);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('No se pudo guardar localStorage:', e);
  }
}

// ======================== NAVEGACIÓN DE PANTALLAS ========================
function switchScreen(screenName) {
  currentScreen = screenName;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${screenName}`).classList.add('active');

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.screen === screenName);
  });

  if (screenName === 'store') {
    renderStoreProducts();
    updateBadges();
  } else if (screenName === 'checkout') {
    checkoutCompleted = false;
    renderCheckoutStep();
  } else if (screenName === 'seller') {
    renderSellerDashboard();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showStoreHome() {
  selectedCategory = 'Todos';
  aiOnlyMode = false;
  document.getElementById('search-input').value = '';
  document.getElementById('price-filter').value = 'all';
  document.getElementById('sort-filter').value = 'ai';
  document.getElementById('only-stock-filter').checked = false;
  updateCategoryPills();
  renderStoreProducts();
}

// ======================== PANTALLA 1: TIENDA ========================
function setCategory(cat) {
  selectedCategory = cat;
  updateCategoryPills();
  renderStoreProducts();
}

function updateCategoryPills() {
  document.querySelectorAll('#category-pills .pill').forEach(p => {
    p.classList.toggle('active', p.dataset.category === selectedCategory);
  });
}

function clearSearch() {
  document.getElementById('search-input').value = '';
  renderStoreProducts();
}

function toggleAiOnly() {
  aiOnlyMode = !aiOnlyMode;
  const label = document.getElementById('ai-filter-label');
  const btn = label.parentElement;
  btn.classList.toggle('active', aiOnlyMode);
  label.textContent = aiOnlyMode ? 'Mostrando sugerencias IA' : 'Destacar sugerencias IA';
  renderStoreProducts();
}

function applySmartRecommendation() {
  aiOnlyMode = true;
  selectedCategory = 'Todos';
  updateCategoryPills();
  document.getElementById('sort-filter').value = 'ai';
  const label = document.getElementById('ai-filter-label');
  label.textContent = 'Mostrando sugerencias IA';
  label.parentElement.classList.add('active');
  renderStoreProducts();
  showToast('Selección personalizada por IA aplicada', 'success');
}

function renderStoreProducts() {
  const query = document.getElementById('search-input').value.trim().toLowerCase();
  const priceRange = document.getElementById('price-filter').value;
  const sortBy = document.getElementById('sort-filter').value;
  const onlyStock = document.getElementById('only-stock-filter').checked;

  document.getElementById('clear-search-btn').classList.toggle('hidden', query.length === 0);

  let filtered = state.products.filter(p => {
    const matchesQuery =
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      (p.desc && p.desc.toLowerCase().includes(query));
    const matchesCat = selectedCategory === 'Todos' || p.category === selectedCategory;
    const matchesStock = !onlyStock || p.stock > 0;
    const matchesAi = !aiOnlyMode || p.aiRecommended;

    let matchesPrice = true;
    if (priceRange === '0-15') matchesPrice = p.price <= 15;
    else if (priceRange === '15-30') matchesPrice = p.price > 15 && p.price <= 30;
    else if (priceRange === '30+') matchesPrice = p.price > 30;

    return matchesQuery && matchesCat && matchesStock && matchesAi && matchesPrice;
  });

  if (sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  else if (sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  else if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating);
  else filtered.sort((a, b) => Number(b.aiRecommended) - Number(a.aiRecommended));

  const grid = document.getElementById('products-grid');
  document.getElementById('results-count').textContent =
    `Mostrando ${filtered.length} de ${state.products.length} productos`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #fff; border-radius: 14px; border: 1px solid #e2e8f0;">
        <i class="fa-solid fa-magnifying-glass" style="font-size: 2rem; color: #94a3b8; margin-bottom: 10px;"></i>
        <h3>No encontramos productos con esos filtros</h3>
        <p style="color: #64748b; margin: 6px 0 14px;">Prueba limpiar la búsqueda o cambiar de categoría.</p>
        <button class="btn-primary-sm" onclick="showStoreHome()">Ver todos los productos</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map(p => {
      const isLow = p.stock > 0 && p.stock <= 3;
      const outOfStock = p.stock <= 0;
      return `
        <article class="product-card ${p.aiRecommended ? 'ai-pick' : ''}">
          <div>
            <div class="product-visual">
              ${p.aiRecommended ? '<span class="tag-ai"><i class="fa-solid fa-sparkles"></i> IA</span>' : ''}
              <span class="tag-stock ${isLow || outOfStock ? 'low' : ''}">
                ${outOfStock ? 'Agotado' : isLow ? `¡Quedan ${p.stock}!` : `Stock: ${p.stock}`}
              </span>
              <i class="fa-solid ${p.icon || 'fa-box'}"></i>
            </div>
            <div class="product-meta">
              <span>${p.category}</span>
              <span class="product-rating"><i class="fa-solid fa-star"></i> ${p.rating || '4.8'}</span>
            </div>
            <h3 class="product-title">${p.name}</h3>
            <p class="product-desc">${p.desc || 'Producto verificado en Marketplace Conecta.'}</p>
          </div>
          <div>
            <div class="product-price-row">
              <span class="product-price">$${Number(p.price).toFixed(2)}</span>
              <span style="font-size: 0.78rem; color: #16a34a; font-weight: 600;">
                <i class="fa-solid fa-truck-fast"></i> Envío gratis
              </span>
            </div>
            <div class="product-actions">
              <button class="btn-green" ${outOfStock ? 'disabled' : ''} onclick="addToCart(${p.id})">
                <i class="fa-solid fa-cart-plus"></i> ${outOfStock ? 'Sin stock' : 'Agregar'}
              </button>
              <button class="btn-quick-buy" ${outOfStock ? 'disabled' : ''} onclick="quickBuy(${p.id})" title="Ir directo a Compra Guiada">
                <i class="fa-solid fa-bolt"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

// ======================== CARRITO Y PEDIDOS ========================
function addToCart(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product || product.stock <= 0) return;

  const existing = state.cart.find(item => item.productId === productId);
  if (existing) {
    if (existing.qty < product.stock) {
      existing.qty += 1;
    } else {
      showToast(`Solo hay ${product.stock} unidades disponibles`, 'warning');
      return;
    }
  } else {
    state.cart.push({ productId, qty: 1 });
  }

  saveState();
  updateBadges();
  showToast(`"${product.name}" agregado al carrito`, 'success');
}

function quickBuy(productId) {
  addToCart(productId);
  checkoutStep = 1;
  switchScreen('checkout');
}

function updateCartQty(productId, delta) {
  const item = state.cart.find(i => i.productId === productId);
  const product = state.products.find(p => p.id === productId);
  if (!item || !product) return;

  const newQty = item.qty + delta;
  if (newQty <= 0) {
    state.cart = state.cart.filter(i => i.productId !== productId);
  } else if (newQty <= product.stock) {
    item.qty = newQty;
  } else {
    showToast(`Stock máximo alcanzado (${product.stock})`, 'warning');
  }

  saveState();
  updateBadges();
  renderCartDrawer();
  if (currentScreen === 'checkout') renderCheckoutStep();
}

function getCartDetails() {
  return state.cart
    .map(item => {
      const product = state.products.find(p => p.id === item.productId);
      if (!product) return null;
      return { ...product, qty: item.qty, subtotal: product.price * item.qty };
    })
    .filter(Boolean);
}

function updateBadges() {
  const totalItems = state.cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById('nav-cart-badge').textContent = totalItems;
  document.getElementById('nav-orders-badge').textContent = state.orders.length;
}

function openCartDrawer() {
  renderCartDrawer();
  document.getElementById('cart-overlay').classList.remove('hidden');
  document.getElementById('cart-drawer').classList.remove('hidden');
}

function closeCartDrawer() {
  document.getElementById('cart-overlay').classList.add('hidden');
  document.getElementById('cart-drawer').classList.add('hidden');
}

function renderCartDrawer() {
  const items = getCartDetails();
  const list = document.getElementById('cart-items-list');
  const total = items.reduce((sum, i) => sum + i.subtotal, 0);
  document.getElementById('cart-total-price').textContent = `$${total.toFixed(2)}`;

  if (items.length === 0) {
    list.innerHTML = `
      <div style="text-align:center; padding: 40px 10px; color: #64748b;">
        <i class="fa-solid fa-cart-shopping" style="font-size: 2.2rem; margin-bottom: 10px;"></i>
        <p>Tu carrito está vacío.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = items
    .map(
      item => `
      <div class="checkout-item-row">
        <div>
          <strong>${item.name}</strong>
          <div style="font-size: 0.85rem; color: #64748b;">$${item.price.toFixed(2)} c/u</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateCartQty(${item.id}, -1)">-</button>
          <strong>${item.qty}</strong>
          <button class="qty-btn" onclick="updateCartQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `
    )
    .join('');
}

function proceedToGuidedCheckout() {
  closeCartDrawer();
  checkoutStep = 1;
  switchScreen('checkout');
}

function openOrdersModal() {
  const list = document.getElementById('customer-orders-list');
  if (state.orders.length === 0) {
    list.innerHTML = '<p style="color:#64748b;">Aún no has realizado pedidos.</p>';
  } else {
    list.innerHTML = state.orders
      .map(
        o => `
        <div class="seller-row">
          <div>
            <strong>${o.id}</strong> · <span style="color:#64748b; font-size:0.85rem;">${o.date}</span>
            <div style="font-size:0.88rem; margin-top:4px;">
              ${o.items.map(i => `${i.qty}x ${i.name}`).join(', ')}
            </div>
          </div>
          <div style="text-align:right;">
            <div><strong>$${Number(o.total).toFixed(2)}</strong></div>
            <span class="stock-pill">${o.status}</span>
          </div>
        </div>
      `
      )
      .join('');
  }
  document.getElementById('orders-modal').classList.remove('hidden');
}

function closeOrdersModal() {
  document.getElementById('orders-modal').classList.add('hidden');
}

// ======================== PANTALLA 2: COMPRA GUIADA ========================
function goToStep(step) {
  if (checkoutCompleted) return;
  checkoutStep = step;
  renderCheckoutStep();
}

function prevStep() {
  if (checkoutStep > 1) {
    checkoutStep -= 1;
    renderCheckoutStep();
  }
}

function nextStep() {
  const items = getCartDetails();
  if (checkoutStep === 1 && items.length === 0) {
    showToast('Agrega al menos un producto para continuar', 'warning');
    return;
  }

  if (checkoutStep === 2) {
    const nameEl = document.getElementById('ship-name');
    const addrEl = document.getElementById('ship-address');
    const cityEl = document.getElementById('ship-city');
    const refEl = document.getElementById('ship-ref');
    if (nameEl && !nameEl.value.trim()) {
      showToast('Por favor ingresa tu nombre completo', 'warning');
      return;
    }
    if (addrEl && !addrEl.value.trim()) {
      showToast('Por favor ingresa tu dirección de entrega', 'warning');
      return;
    }
    checkoutData.fullName = nameEl.value.trim();
    checkoutData.address = addrEl.value.trim();
    checkoutData.city = cityEl.value.trim();
    checkoutData.reference = refEl.value.trim();
  }

  if (checkoutStep < 4) {
    checkoutStep += 1;
    renderCheckoutStep();
  } else {
    finalizeOrder();
  }
}

function selectShipping(method) {
  checkoutData.shippingMethod = method;
  renderCheckoutStep();
}

function selectPayment(method) {
  checkoutData.paymentMethod = method;
  renderCheckoutStep();
}

function renderCheckoutStep() {
  // Actualizar cabecera, progreso y stepper con flechas
  document.getElementById('header-step-indicator').innerHTML =
    `<i class="fa-solid fa-shoe-prints"></i> Paso ${checkoutStep} de 4`;

  const pct = checkoutCompleted ? 100 : checkoutStep * 25;
  document.getElementById('checkout-progress-fill').style.width = `${pct}%`;
  document.getElementById('checkout-progress-percent').textContent = `${pct}% completado`;

  document.querySelectorAll('.step-item').forEach(el => {
    const stepNum = Number(el.dataset.step);
    el.classList.remove('active', 'completed');
    if (checkoutCompleted || stepNum < checkoutStep) {
      el.classList.add('completed');
    } else if (stepNum === checkoutStep) {
      el.classList.add('active');
    }
  });

  document.querySelectorAll('.step-arrow').forEach(arr => {
    const idx = Number(arr.dataset.arrow);
    arr.classList.toggle('passed', checkoutCompleted || idx < checkoutStep);
  });

  const hintEl = document.getElementById('ai-step-hint');
  const hints = {
    1: 'Paso 1: Verifica tus cantidades. Puedes sumar o restar con los botones grandes.',
    2: 'Paso 2: Confirma tu dirección exacta y elige envío estándar gratuito o express.',
    3: 'Paso 3: Todas las transacciones están protegidas con cifrado de extremo a extremo.',
    4: 'Paso 4: Revisa el resumen final y presiona Confirmar para emitir tu pedido.'
  };
  hintEl.textContent = hints[checkoutStep];

  const card = document.getElementById('checkout-step-card');
  const actions = document.getElementById('checkout-actions');
  const prevBtn = document.getElementById('btn-prev-step');
  const nextBtn = document.getElementById('btn-next-step');

  if (checkoutCompleted) {
    actions.classList.add('hidden');
    return;
  }

  actions.classList.remove('hidden');
  prevBtn.classList.toggle('hidden', checkoutStep === 1);
  nextBtn.innerHTML =
    checkoutStep === 4
      ? '<i class="fa-solid fa-circle-check"></i> Confirmar y Finalizar Pedido'
      : 'Continuar al siguiente paso <i class="fa-solid fa-arrow-right"></i>';

  const items = getCartDetails();
  const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
  const shippingCost = checkoutData.shippingMethod === 'express' ? 5 : 0;
  const total = subtotal + shippingCost;

  if (checkoutStep === 1) {
    if (items.length === 0) {
      const quickProduct = state.products.find(p => p.stock > 0);
      card.innerHTML = `
        <h2><i class="fa-solid fa-box-open text-blue"></i> Resumen del producto</h2>
        <p class="step-desc">No tienes productos en tu carrito todavía.</p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn-primary-sm" onclick="switchScreen('store')">
            <i class="fa-solid fa-store"></i> Explorar tienda
          </button>
          ${
            quickProduct
              ? `<button class="btn-green" onclick="addToCart(${quickProduct.id}); renderCheckoutStep();">
                  <i class="fa-solid fa-plus"></i> Probar con "${quickProduct.name}" ($${quickProduct.price})
                 </button>`
              : ''
          }
        </div>
      `;
    } else {
      card.innerHTML = `
        <h2><i class="fa-solid fa-box-open text-blue"></i> Resumen del producto</h2>
        <p class="step-desc">Detalles del producto seleccionado y ajuste rápido de cantidades.</p>
        ${items
          .map(
            item => `
            <div class="checkout-item-row">
              <div style="display:flex; align-items:center; gap:12px;">
                <span class="seller-row-icon"><i class="fa-solid ${item.icon || 'fa-box'}"></i></span>
                <div>
                  <strong>${item.name}</strong>
                  <div style="color:#64748b; font-size:0.86rem;">$${item.price.toFixed(2)} c/u · Subtotal: <strong>$${item.subtotal.toFixed(2)}</strong></div>
                </div>
              </div>
              <div class="qty-controls">
                <button class="qty-btn" onclick="updateCartQty(${item.id}, -1)">-</button>
                <strong>${item.qty}</strong>
                <button class="qty-btn" onclick="updateCartQty(${item.id}, 1)">+</button>
              </div>
            </div>
          `
          )
          .join('')}
        <div class="summary-box">
          <div class="summary-line"><span>Subtotal</span><strong>$${subtotal.toFixed(2)}</strong></div>
          <div class="summary-line"><span>Envío estimado</span><strong style="color:#16a34a;">Gratis</strong></div>
        </div>
      `;
    }
  } else if (checkoutStep === 2) {
    card.innerHTML = `
      <h2><i class="fa-solid fa-location-dot text-blue"></i> Dirección de envío</h2>
      <p class="step-desc">Indica dónde quieres recibir tu pedido.</p>
      <div class="form-row-2">
        <div class="form-group">
          <label for="ship-name">Nombre completo</label>
          <input type="text" id="ship-name" value="${checkoutData.fullName}" />
        </div>
        <div class="form-group">
          <label for="ship-city">Ciudad / Distrito</label>
          <input type="text" id="ship-city" value="${checkoutData.city}" />
        </div>
      </div>
      <div class="form-group">
        <label for="ship-address">Dirección exacta</label>
        <input type="text" id="ship-address" value="${checkoutData.address}" />
      </div>
      <div class="form-group">
        <label for="ship-ref">Referencia (opcional)</label>
        <input type="text" id="ship-ref" value="${checkoutData.reference}" />
      </div>
      <div class="option-grid">
        <div class="option-card ${checkoutData.shippingMethod === 'standard' ? 'selected' : ''}" onclick="selectShipping('standard')">
          <i class="fa-solid fa-truck"></i>
          <div>
            <strong>Envío Estándar (2-3 días)</strong>
            <div style="font-size:0.85rem; color:#16a34a; font-weight:700;">Gratis</div>
          </div>
        </div>
        <div class="option-card ${checkoutData.shippingMethod === 'express' ? 'selected' : ''}" onclick="selectShipping('express')">
          <i class="fa-solid fa-bolt"></i>
          <div>
            <strong>Envío Express (24 horas)</strong>
            <div style="font-size:0.85rem; color:#2563eb; font-weight:700;">+$5.00</div>
          </div>
        </div>
      </div>
    `;
  } else if (checkoutStep === 3) {
    card.innerHTML = `
      <h2><i class="fa-solid fa-credit-card text-blue"></i> Método de pago</h2>
      <p class="step-desc">Selecciona cómo prefieres pagar. Proceso 100% guiado y seguro.</p>
      <div class="option-grid">
        <div class="option-card ${checkoutData.paymentMethod === 'card' ? 'selected' : ''}" onclick="selectPayment('card')">
          <i class="fa-solid fa-credit-card"></i>
          <div>
            <strong>Tarjeta Débito / Crédito</strong>
            <div style="font-size:0.83rem; color:#64748b;">Visa, Mastercard, Amex</div>
          </div>
        </div>
        <div class="option-card ${checkoutData.paymentMethod === 'wallet' ? 'selected' : ''}" onclick="selectPayment('wallet')">
          <i class="fa-solid fa-mobile-screen-button"></i>
          <div>
            <strong>Yape / Plin / QR</strong>
            <div style="font-size:0.83rem; color:#64748b;">Pago instantáneo sin comisiones</div>
          </div>
        </div>
        <div class="option-card ${checkoutData.paymentMethod === 'cash' ? 'selected' : ''}" onclick="selectPayment('cash')">
          <i class="fa-solid fa-money-bill-wave"></i>
          <div>
            <strong>Pago contra entrega</strong>
            <div style="font-size:0.83rem; color:#64748b;">Paga al recibir en tu puerta</div>
          </div>
        </div>
      </div>
    `;
  } else if (checkoutStep === 4) {
    const paymentLabels = {
      card: 'Tarjeta Débito / Crédito',
      wallet: 'Yape / Plin / QR',
      cash: 'Pago contra entrega'
    };
    card.innerHTML = `
      <h2><i class="fa-solid fa-circle-check text-blue"></i> Confirmar tu compra</h2>
      <p class="step-desc">Revisa que todos los datos estén correctos antes de confirmar.</p>
      <div class="summary-box" style="margin-top:0; margin-bottom:14px;">
        <div class="summary-line"><span><i class="fa-solid fa-user"></i> Destinatario</span><strong>${checkoutData.fullName}</strong></div>
        <div class="summary-line"><span><i class="fa-solid fa-location-dot"></i> Dirección</span><strong>${checkoutData.address}, ${checkoutData.city}</strong></div>
        <div class="summary-line"><span><i class="fa-solid fa-credit-card"></i> Pago</span><strong>${paymentLabels[checkoutData.paymentMethod]}</strong></div>
      </div>
      <div class="summary-box">
        ${items
          .map(i => `<div class="summary-line"><span>${i.qty}x ${i.name}</span><span>$${i.subtotal.toFixed(2)}</span></div>`)
          .join('')}
        <div class="summary-line"><span>Envío (${checkoutData.shippingMethod === 'express' ? 'Express 24h' : 'Estándar'})</span><span>${shippingCost === 0 ? 'Gratis' : `$${shippingCost.toFixed(2)}`}</span></div>
        <div class="summary-line total"><span>Total a pagar</span><span>$${total.toFixed(2)}</span></div>
      </div>
    `;
  }
}

function finalizeOrder() {
  const items = getCartDetails();
  if (items.length === 0) return;

  const shippingCost = checkoutData.shippingMethod === 'express' ? 5 : 0;
  const total = items.reduce((s, i) => s + i.subtotal, 0) + shippingCost;
  const orderId = `ORD-${Math.floor(1030 + Math.random() * 8900)}`;

  // Descontar stock en el catálogo (sincronizado con Panel Vendedor)
  items.forEach(item => {
    const prod = state.products.find(p => p.id === item.id);
    if (prod) prod.stock = Math.max(0, prod.stock - item.qty);
  });

  state.orders.unshift({
    id: orderId,
    date: 'Hoy',
    customer: checkoutData.fullName,
    items: items.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
    total,
    status: 'Procesando',
    payment: checkoutData.paymentMethod
  });

  state.cart = [];
  saveState();
  updateBadges();
  checkoutCompleted = true;
  renderCheckoutStep();

  document.getElementById('checkout-step-card').innerHTML = `
    <div style="text-align:center; padding: 20px 10px;">
      <div style="width:72px; height:72px; border-radius:50%; background:#dcfce7; color:#16a34a; display:inline-flex; align-items:center; justify-content:center; font-size:2.2rem; margin-bottom:14px;">
        <i class="fa-solid fa-check"></i>
      </div>
      <h2 style="justify-content:center;">¡Pedido ${orderId} confirmado!</h2>
      <p style="color:#64748b; margin:8px 0 20px;">
        Gracias, <strong>${checkoutData.fullName}</strong>. Hemos actualizado el inventario y enviado tu orden al Panel Vendedor.
      </p>
      <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
        <button class="btn-primary-sm" onclick="switchScreen('store')">
          <i class="fa-solid fa-store"></i> Seguir comprando
        </button>
        <button class="btn-green" onclick="switchScreen('seller')">
          <i class="fa-solid fa-chart-line"></i> Ver orden en Panel Vendedor
        </button>
      </div>
    </div>
  `;
  showToast(`¡Compra ${orderId} completada con éxito!`, 'success');
}

// ======================== ASISTENTE IA (PANTALLA 2) ========================
function toggleAiAssistant() {
  const panel = document.getElementById('ai-assistant-panel');
  const isHidden = panel.classList.contains('hidden');
  panel.classList.toggle('hidden');

  const msgs = document.getElementById('ai-chat-messages');
  if (isHidden && msgs.children.length === 0) {
    addChatBubble(
      '¡Hola! Soy tu Asistente IA de Marketplace Conecta. Estoy aquí para guiarte en tu compra paso a paso. ¿En qué te ayudo?',
      'bot'
    );
  }
}

function addChatBubble(text, sender) {
  const msgs = document.getElementById('ai-chat-messages');
  const div = document.createElement('div');
  div.className = `chat-bubble ${sender}`;
  div.textContent = text;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function askAiQuick(question) {
  addChatBubble(question, 'user');
  setTimeout(() => addChatBubble(getAiReply(question), 'bot'), 300);
}

function sendAiMessage(e) {
  e.preventDefault();
  const input = document.getElementById('ai-input-field');
  const text = input.value.trim();
  if (!text) return;
  addChatBubble(text, 'user');
  input.value = '';
  setTimeout(() => addChatBubble(getAiReply(text), 'bot'), 350);
}

function getAiReply(q) {
  const lower = q.toLowerCase();
  if (lower.includes('envío') || lower.includes('tarda')) {
    return 'El envío estándar es gratuito y tarda 2 a 3 días hábiles. Si lo necesitas urgente, puedes elegir Envío Express 24h en el Paso 2.';
  }
  if (lower.includes('seguro') || lower.includes('pago')) {
    return 'Sí, tu compra está 100% protegida. Aceptamos tarjetas, Yape/Plin y pago contra entrega para tu tranquilidad.';
  }
  if (lower.includes('devolu') || lower.includes('cambio')) {
    return 'Tienes hasta 15 días de garantía de devolución sin costo adicional desde la sección Mis Pedidos.';
  }
  return `Actualmente estás en el Paso ${checkoutStep} de 4. Presiona el botón verde grande para avanzar, o dime si tienes dudas sobre envío o pagos.`;
}

// ======================== PANTALLA 3: PANEL VENDEDOR ========================
function switchSellerTab(tab) {
  sellerTab = tab;
  document.querySelectorAll('[data-seller-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.sellerTab === tab);
  });
  renderSellerDashboard();
}

function renderSellerDashboard() {
  const lowStockProducts = state.products.filter(p => p.stock <= 3);

  // KPIs
  document.getElementById('kpi-products-count').textContent = state.products.length;
  document.getElementById('kpi-orders-count').textContent = state.orders.length;
  document.getElementById('kpi-low-stock-count').textContent = lowStockProducts.length;

  // Alerta IA inferior
  const alertTitle = document.getElementById('seller-ai-alert-title');
  const alertDesc = document.getElementById('seller-ai-alert-desc');
  const restockBtn = document.getElementById('btn-ai-restock');

  if (lowStockProducts.length > 0) {
    const names = lowStockProducts.map(p => `${p.name} (${p.stock} u.)`).join(', ');
    alertTitle.textContent = `Alerta IA: Stock bajo en ${lowStockProducts[0].name}${lowStockProducts.length > 1 ? ` y ${lowStockProducts.length - 1} más` : ''}`;
    alertDesc.textContent = `Productos críticos: ${names}. Recomendamos reponer inventario hoy.`;
    restockBtn.classList.remove('hidden');
  } else {
    alertTitle.textContent = 'Estado IA: Inventario saludable';
    alertDesc.textContent = 'Todos tus productos cuentan con stock suficiente para la demanda proyectada.';
    restockBtn.classList.add('hidden');
  }

  const titleEl = document.getElementById('seller-section-title');
  const area = document.getElementById('seller-content-area');

  if (sellerTab === 'products') {
    titleEl.innerHTML = '<i class="fa-solid fa-list-ul"></i> Lista de productos';
    area.innerHTML = state.products
      .map(
        p => `
        <div class="seller-row">
          <div class="seller-row-info">
            <span class="seller-row-icon"><i class="fa-solid ${p.icon || 'fa-box'}"></i></span>
            <div>
              <strong>${p.name}</strong>
              <div style="font-size:0.86rem; color:#64748b;">
                ${p.category} · <strong>$${Number(p.price).toFixed(2)}</strong>
              </div>
            </div>
            <span class="stock-pill ${p.stock <= 3 ? 'low' : ''}">Stock: ${p.stock}</span>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn-amber" onclick="openProductModal(${p.id})">
              <i class="fa-solid fa-pen"></i> Editar
            </button>
          </div>
        </div>
      `
      )
      .join('');
  } else if (sellerTab === 'orders') {
    titleEl.innerHTML = '<i class="fa-solid fa-receipt"></i> Gestión de pedidos';
    area.innerHTML = state.orders
      .map(
        (o, idx) => `
        <div class="seller-row">
          <div>
            <strong>${o.id}</strong> — ${o.customer} <span style="color:#64748b; font-size:0.84rem;">(${o.date})</span>
            <div style="font-size:0.86rem; color:#475569; margin-top:4px;">
              ${o.items.map(i => `${i.qty}x ${i.name}`).join(', ')} · <strong>Total: $${Number(o.total).toFixed(2)}</strong>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <select onchange="updateOrderStatus(${idx}, this.value)" style="padding:7px 10px; border-radius:8px; border:1px solid #cbd5e1; font-weight:600;">
              <option value="Procesando" ${o.status === 'Procesando' ? 'selected' : ''}>Procesando</option>
              <option value="En camino" ${o.status === 'En camino' ? 'selected' : ''}>En camino</option>
              <option value="Entregado" ${o.status === 'Entregado' ? 'selected' : ''}>Entregado</option>
            </select>
          </div>
        </div>
      `
      )
      .join('');
  } else if (sellerTab === 'stock') {
    titleEl.innerHTML = '<i class="fa-solid fa-warehouse"></i> Control de stock y reposición';
    area.innerHTML = state.products
      .map(p => {
        const pct = Math.min(100, Math.round((p.stock / 20) * 100));
        const isLow = p.stock <= 3;
        return `
          <div class="seller-row">
            <div class="seller-row-info">
              <div>
                <strong>${p.name}</strong>
                <div style="font-size:0.82rem; color:#64748b;">Nivel actual: ${p.stock} unidades</div>
              </div>
              <div class="stock-bar-bg">
                <div class="stock-bar-fill ${isLow ? 'low' : ''}" style="width:${pct}%"></div>
              </div>
            </div>
            <button class="btn-green" style="padding:7px 12px; font-size:0.84rem;" onclick="restockOne(${p.id}, 10)">
              <i class="fa-solid fa-plus"></i> Reponer +10
            </button>
          </div>
        `;
      })
      .join('');
  }
}

function updateOrderStatus(index, newStatus) {
  state.orders[index].status = newStatus;
  saveState();
  showToast(`Pedido ${state.orders[index].id} actualizado a "${newStatus}"`, 'success');
}

function restockOne(productId, amount) {
  const prod = state.products.find(p => p.id === productId);
  if (!prod) return;
  prod.stock += amount;
  saveState();
  renderSellerDashboard();
  showToast(`Stock de "${prod.name}" actualizado a ${prod.stock} u.`, 'success');
}

function aiAutoRestock() {
  let count = 0;
  state.products.forEach(p => {
    if (p.stock <= 3) {
      p.stock += 10;
      count++;
    }
  });
  saveState();
  renderSellerDashboard();
  showToast(`IA repuso +10 unidades en ${count} producto(s) críticos`, 'success');
}

// ======================== MODAL PRODUCTO (CREAR / EDITAR) ========================
function openProductModal(productId = null) {
  const title = document.getElementById('product-modal-title');
  if (productId) {
    const p = state.products.find(item => item.id === productId);
    if (!p) return;
    title.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Editar Producto';
    document.getElementById('edit-product-id').value = p.id;
    document.getElementById('edit-product-name').value = p.name;
    document.getElementById('edit-product-price').value = p.price;
    document.getElementById('edit-product-stock').value = p.stock;
    document.getElementById('edit-product-category').value = p.category;
    document.getElementById('edit-product-desc').value = p.desc || '';
  } else {
    title.innerHTML = '<i class="fa-solid fa-plus"></i> Nuevo Producto';
    document.getElementById('edit-product-id').value = '';
    document.getElementById('edit-product-name').value = '';
    document.getElementById('edit-product-price').value = '';
    document.getElementById('edit-product-stock').value = 10;
    document.getElementById('edit-product-category').value = 'Tecnología';
    document.getElementById('edit-product-desc').value = '';
  }
  document.getElementById('product-modal').classList.remove('hidden');
}

function closeProductModal() {
  document.getElementById('product-modal').classList.add('hidden');
}

function saveProduct(e) {
  e.preventDefault();
  const id = document.getElementById('edit-product-id').value;
  const name = document.getElementById('edit-product-name').value.trim();
  const price = parseFloat(document.getElementById('edit-product-price').value);
  const stock = parseInt(document.getElementById('edit-product-stock').value, 10);
  const category = document.getElementById('edit-product-category').value;
  const desc = document.getElementById('edit-product-desc').value.trim();

  const iconByCat = {
    Tecnología: 'fa-microchip',
    Hogar: 'fa-couch',
    Accesorios: 'fa-bag-shopping',
    Oficina: 'fa-briefcase'
  };

  if (id) {
    const prod = state.products.find(p => p.id === Number(id));
    if (prod) {
      prod.name = name;
      prod.price = price;
      prod.stock = stock;
      prod.category = category;
      prod.desc = desc;
    }
    showToast(`Producto "${name}" actualizado`, 'success');
  } else {
    const newId = Math.max(0, ...state.products.map(p => p.id)) + 1;
    state.products.unshift({
      id: newId,
      name,
      price,
      stock,
      category,
      rating: 4.8,
      aiRecommended: true,
      icon: iconByCat[category] || 'fa-box',
      desc: desc || 'Nuevo producto disponible en Marketplace Conecta.'
    });
    showToast(`Producto "${name}" creado en el catálogo`, 'success');
  }

  saveState();
  closeProductModal();
  renderSellerDashboard();
  renderStoreProducts();
}

// ======================== TOASTS ========================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'fa-circle-check' : type === 'warning' ? 'fa-triangle-exclamation' : 'fa-circle-info';
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ======================== INICIALIZACIÓN ========================
document.addEventListener('DOMContentLoaded', () => {
  renderStoreProducts();
  updateBadges();
});
