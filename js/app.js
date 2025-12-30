// Rcheuli simple cart + menu logic
// Uses localStorage for persistence

const menu = [
  {
    id: 'adjarian', name: 'Adjarian Khachapuri', desc: 'Open boat khachapuri with salted butter & egg', price: 14, img: 'images/adjarian.jpg'
  },
  {
    id: 'imeretian', name: 'Imeretian Khachapuri', desc: 'Round cheese-filled khachapuri', price: 12, img: 'images/imeretian.jpg'
  },
  {
    id: 'megruli', name: 'Megruli Khachapuri', desc: 'Imeretian topped with extra cheese', price: 13, img: 'images/megruli.jpg'
  },
  {
    id: 'penovani', name: 'Penovani Khachapuri', desc: 'Flaky pastry with cheese', price: 11, img: 'images/penovani.jpg'
  },
  {
    id: 'cheese-fries', name: 'Cheese fries (side)', desc: 'Crispy fries with melted cheese', price: 7, img: 'images/fries.jpg'
  },
  {
    id: 'softdrink', name: 'Soft drink', desc: 'Assorted soft drinks', price: 3, img: 'images/drink.jpg'
  }
];

// Cart structure: {id, name, price, qty}
let cart = JSON.parse(localStorage.getItem('rcheuli_cart') || '[]');

// Elements
const menuList = document.getElementById('menuList');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const clearCartBtn = document.getElementById('clearCart');
const orderNowTop = document.getElementById('orderNowTop');
const orderNowHero = document.getElementById('orderNowHero');

function saveCart() { localStorage.setItem('rcheuli_cart', JSON.stringify(cart)); updateCartUI(); }

function updateCartUI() {
  cartItemsEl.innerHTML = '';
  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<div class="text-sm text-slate-400">Cart is empty</div>';
  } else {
    cart.forEach(item => {
      const div = document.createElement('div');
      div.className = 'flex items-center gap-3';
      div.innerHTML = `
        <div class="flex-1">
          <div class="font-medium">${escapeHtml(item.name)} <span class="text-slate-400 text-xs">× ${item.qty}</span></div>
          <div class="text-sm text-slate-500">${item.price} ₾ each</div>
        </div>
        <div class="text-right">
          <div class="font-medium">${(item.price * item.qty)} ₾</div>
          <button class="text-xs text-red-500 remove-item mt-1" data-id="${item.id}">Remove</button>
        </div>
      `;
      cartItemsEl.appendChild(div);
    });
  }
  const total = cart.reduce((s, it) => s + it.price * it.qty, 0);
  cartTotalEl.textContent = `${total} ₾`;
  cartCountEl.textContent = `${cart.reduce((s, it) => s + it.qty, 0)} items`;
}

function addToCart(item, qty=1) {
  const found = cart.find(c => c.id === item.id);
  if (found) found.qty += qty; else cart.push({ id: item.id, name: item.name, price: item.price, qty });
  saveCart();
}

function removeFromCart(id) { cart = cart.filter(c => c.id !== id); saveCart(); }

function clearCart() { cart = []; saveCart(); }

function renderMenu() {
  menuList.innerHTML = '';
  const tpl = document.getElementById('menu-item-template');
  menu.forEach(it => {
    const node = tpl.content.cloneNode(true);
    node.querySelector('img').src = it.img;
    node.querySelector('img').alt = it.name;
    node.querySelector('.item-name').textContent = it.name;
    node.querySelector('.item-desc').textContent = it.desc;
    node.querySelector('.item-price').textContent = `${it.price} ₾`;

    const addBtn = node.querySelector('.add-to-cart');
    const qtyInput = node.querySelector('.qty-input');
    const qtyMinus = node.querySelector('.qty-btn:first-of-type');
    const qtyPlus = node.querySelector('.qty-btn:last-of-type');

    qtyMinus.addEventListener('click', () => { qtyInput.value = Math.max(1, Number(qtyInput.value) - 1); });
    qtyPlus.addEventListener('click', () => { qtyInput.value = Math.max(1, Number(qtyInput.value) + 1); });

    addBtn.addEventListener('click', () => {
      const q = Math.max(1, Number(qtyInput.value));
      addToCart(it, q);
      toast(`${it.name} added to order (${q}).`);
    });

    menuList.appendChild(node);
  });
}

// Small toast helper
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'fixed right-6 bottom-6 bg-slate-800 text-white px-4 py-2 rounded-md shadow-lg';
  t.style.zIndex = 9999;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('opacity-0'), 2200);
  setTimeout(() => t.remove(), 2600);
}

// Escape helper
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[c]); }

// Event delegation for remove
cartItemsEl.addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-item')) {
    const id = e.target.dataset.id; removeFromCart(id);
  }
});

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) return toast('Your cart is empty.');
  // Simulate order modal with prompt
  const name = prompt('Enter your name for the order (for pickup):');
  if (!name) return toast('Order cancelled.');
  const phone = prompt('Enter your phone number:');
  if (!phone) return toast('Order cancelled.');

  // simple order summary
  const total = cart.reduce((s, it) => s + it.price * it.qty, 0);
  alert(`Thanks, ${name}! Your order total is ${total} ₾. We will contact you at ${phone}.\n\n(Production systems should send this to a server or integrate with a POS.)`);
  clearCart();
});

clearCartBtn.addEventListener('click', () => { if (confirm('Clear your cart?')) clearCart(); });

orderNowTop?.addEventListener('click', () => document.getElementById('menu').scrollIntoView({behavior:'smooth'}));
orderNowHero?.addEventListener('click', () => document.getElementById('menu').scrollIntoView({behavior:'smooth'}));

// small nav toggle for mobile (keeps minimal)
const menuToggle = document.getElementById('menuToggle');
if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const nav = document.querySelector('nav');
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', (!expanded).toString());
    if (nav) nav.classList.toggle('hidden');
  });
}

// init
renderMenu(); updateCartUI();

// Mobile cart elements
const mobileCartBar = document.getElementById('mobileCartBar');
const mobileTotalEl = document.getElementById('mobileTotal');
const openCartMobile = document.getElementById('openCartMobile');
const mobileCartModal = document.getElementById('mobileCartModal');
const mobileCartContent = document.getElementById('mobileCartContent');
const mobileCartTotal = document.getElementById('mobileCartTotal');
const closeCartMobile = document.getElementById('closeCartMobile');
const modalBackdrop = document.getElementById('modalBackdrop');
const mobileCheckout = document.getElementById('mobileCheckout');

function updateMobileUI() {
  const total = cart.reduce((s, it) => s + it.price * it.qty, 0);
  if (mobileTotalEl) mobileTotalEl.textContent = `${total} ₾`;
  if (mobileCartTotal) mobileCartTotal.textContent = `${total} ₾`;
  if (mobileCartContent) {
    mobileCartContent.innerHTML = '';
    if (cart.length === 0) mobileCartContent.innerHTML = '<div class="text-sm text-slate-400">Cart is empty</div>';
    else cart.forEach(item => {
      const d = document.createElement('div');
      d.className = 'flex items-center justify-between';
      d.innerHTML = `<div class="text-sm">${escapeHtml(item.name)} <div class="text-xs text-slate-400">× ${item.qty}</div></div><div class="font-medium">${item.price * item.qty} ₾</div>`;
      mobileCartContent.appendChild(d);
    });
  }
}

// Hook updateMobileUI into updateCartUI
const _origUpdateCartUI = updateCartUI;
updateCartUI = function() { _origUpdateCartUI(); updateMobileUI(); };

openCartMobile?.addEventListener('click', () => { if (mobileCartModal) mobileCartModal.classList.remove('hidden'); });
closeCartMobile?.addEventListener('click', () => { if (mobileCartModal) mobileCartModal.classList.add('hidden'); });
modalBackdrop?.addEventListener('click', () => { if (mobileCartModal) mobileCartModal.classList.add('hidden'); });

mobileCheckout?.addEventListener('click', () => checkoutBtn.click());

// ensure mobile UI is synced after init
updateMobileUI();

// Export for tests if needed
window.__Rcheuli = { menu, cart, addToCart, clearCart };
