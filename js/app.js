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
      div.className = 'flex items-center gap-3 cart-row';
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

    qtyInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') { qtyInput.stepUp(); e.preventDefault(); }
      if (e.key === 'ArrowDown') { qtyInput.stepDown(); e.preventDefault(); }
    });

    addBtn.addEventListener('click', () => {
      const q = Math.max(1, Number(qtyInput.value));
      addToCart(it, q);
      toast(`${it.name} added to order (${q}).`);
      // fly-to-cart animation from item image
      animateAddToCart(node.querySelector('img'));
      // highlight new row in cart
      animateNewCartItem(it.id);
      // quick button pop
      addBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: 220 });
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
    const id = e.target.dataset.id;
    const row = e.target.closest('.cart-row');
    if (row) {
      row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease' });
      setTimeout(() => removeFromCart(id), 300);
    } else {
      removeFromCart(id);
    }
  }
});

// Modal helpers
function showOrderModal() {
  return new Promise((resolve) => {
    const modal = document.getElementById('orderModal');
    const nameIn = document.getElementById('orderName');
    const phoneIn = document.getElementById('orderPhone');
    const confirmBtn = document.getElementById('orderConfirm');
    const cancelBtn = document.getElementById('orderCancel');
    const closeBtn = document.getElementById('orderModalClose');

    function cleanup() {
      // animate closing, then hide to allow exit animation
      modal.classList.add('closing');
      modal.setAttribute('aria-hidden', 'true');
      confirmBtn.removeEventListener('click', onConfirm);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      modal.removeEventListener('click', onBackdrop);
      document.removeEventListener('keydown', onKey);
      setTimeout(() => { modal.classList.remove('closing'); modal.classList.add('hidden'); }, 280);
    }

    function onConfirm() {
      const name = (nameIn.value || '').trim();
      const phone = (phoneIn.value || '').trim();
      if (!name) { toast('Please enter your name.'); nameIn.focus(); return; }
      if (!phone) { toast('Please enter your phone.'); phoneIn.focus(); return; }
      cleanup(); resolve({ name, phone });
    }

    function onCancel() { cleanup(); resolve(null); }
    function onBackdrop(e) { if (e.target === modal) onCancel(); }
    function onKey(e) { if (e.key === 'Escape') onCancel(); if (e.key === 'Enter') onConfirm(); }

    nameIn.value = '';
    phoneIn.value = '';
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => nameIn.focus(), 50);

    confirmBtn.addEventListener('click', onConfirm);
    cancelBtn.addEventListener('click', onCancel);
    closeBtn.addEventListener('click', onCancel);
    modal.addEventListener('click', onBackdrop);
    document.addEventListener('keydown', onKey);
  });
}

function showConfirm(message) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirmModal');
    const msg = document.getElementById('confirmModalMessage');
    const ok = document.getElementById('confirmOk');
    const cancel = document.getElementById('confirmCancel');

    function cleanup() {
      // animate closing, then hide to allow exit animation
      modal.classList.add('closing');
      modal.setAttribute('aria-hidden', 'true');
      ok.removeEventListener('click', onOk);
      cancel.removeEventListener('click', onCancel);
      modal.removeEventListener('click', onBackdrop);
      document.removeEventListener('keydown', onKey);
      setTimeout(() => { modal.classList.remove('closing'); modal.classList.add('hidden'); }, 280);
    }
    function onOk() { cleanup(); resolve(true); }
    function onCancel() { cleanup(); resolve(false); }
    function onBackdrop(e) { if (e.target === modal) onCancel(); }
    function onKey(e) { if (e.key === 'Escape') onCancel(); if (e.key === 'Enter') onOk(); }

    msg.textContent = message || 'Are you sure?';
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    ok.addEventListener('click', onOk);
    cancel.addEventListener('click', onCancel);
    modal.addEventListener('click', onBackdrop);
    document.addEventListener('keydown', onKey);
  });
}

checkoutBtn.addEventListener('click', async () => {
  if (cart.length === 0) return toast('Your cart is empty.');
  const order = await showOrderModal();
  if (!order) return toast('Order cancelled.');
  const { name, phone } = order;
  const total = cart.reduce((s, it) => s + it.price * it.qty, 0);

  toast(`Thanks, ${name}! Your order total is ${total} ₾. We'll contact you at ${phone}.`);
  clearCart();
});

clearCartBtn.addEventListener('click', async () => { if (await showConfirm('Clear your cart?')) clearCart(); });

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

// Animation helper: fly an image toward the cart counter and bump it
function animateAddToCart(imgEl) {
  if (!imgEl || !cartCountEl) return;
  try {
    const rect = imgEl.getBoundingClientRect();
    const cartRect = cartCountEl.getBoundingClientRect();
    const clone = imgEl.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.left = rect.left + 'px';
    clone.style.top = rect.top + 'px';
    clone.style.width = rect.width + 'px';
    clone.style.height = rect.height + 'px';
    clone.className = 'cart-fly rounded-md shadow-lg';
    document.body.appendChild(clone);

    const dx = (cartRect.left + cartRect.width / 2) - (rect.left + rect.width / 2);
    const dy = (cartRect.top + cartRect.height / 2) - (rect.top + rect.height / 2);

    clone.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(.18)`, opacity: 0.12 }
    ], { duration: 700, easing: 'cubic-bezier(.2,.9,.2,1)' });

    setTimeout(() => clone.remove(), 750);

    cartCountEl.classList.add('cart-bump');
    setTimeout(() => cartCountEl.classList.remove('cart-bump'), 380);
  } catch (err) { /* ignore animations if something goes wrong */ }
}

// New cart-row highlight when an item is added
function animateNewCartItem(id) {
  try {
    if (!id) return;
    // desktop cart row
    const btn = cartItemsEl.querySelector(`.remove-item[data-id="${id}"]`);
    if (btn) {
      const row = btn.closest('.cart-row');
      if (row) {
        row.classList.add('cart-new');
        // flash background using WAAPI for cross-browser smoothness
        row.animate([{ backgroundColor: 'rgba(245,158,11,0.12)' }, { backgroundColor: 'transparent' }], { duration: 800, easing: 'ease' });
        // remove class after animation
        setTimeout(() => row.classList.remove('cart-new'), 700);
      }
    }

    // mobile total bump
    if (mobileTotalEl) {
      mobileTotalEl.classList.add('count-bump');
      setTimeout(() => mobileTotalEl.classList.remove('count-bump'), 480);
    }
    if (cartCountEl) {
      cartCountEl.classList.add('count-bump');
      setTimeout(() => cartCountEl.classList.remove('count-bump'), 480);
    }
  } catch (err) { /* ignore */ }
}

// Small UI reveals + interactions
(function(){
  // smooth in-page anchor scrolls
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });

  // reveal on scroll using IntersectionObserver
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('animate-fade-up'); o.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(r => obs.observe(r));
  } else {
    reveals.forEach(r => r.classList.add('animate-fade-up'));
  }

  // subtle CTA pulse using Web Animations API when in viewport
  const pulses = document.querySelectorAll('.btn-pulse');
  pulses.forEach(btn => {
    let handle;
    const anim = () => {
      btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 1400, easing: 'ease-in-out' });
    };
    btn.addEventListener('mouseenter', () => anim());
    // periodic soft pulse
    handle = setInterval(anim, 5000);
    // clear on unload
    window.addEventListener('unload', () => clearInterval(handle));
  });

  // small parallax for hero image
  const heroImg = document.querySelector('.order-card img');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      const rect = heroImg.getBoundingClientRect();
      const offset = Math.max(-20, Math.min(20, (window.innerHeight - rect.top) / 60));
      heroImg.style.transform = `translateY(${offset}px)`;
    }, { passive: true });
  }
})();

// Export for tests if needed
window.__Rcheuli = { menu, cart, addToCart, clearCart };
