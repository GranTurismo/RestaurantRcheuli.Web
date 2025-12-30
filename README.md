# Khachapuri house "Rcheuli" — Static Tailwind Landing + Order Prototype

This is a small static prototype of a landing page + online order UI for Khachapuri house "Rcheuli". It uses the Tailwind Play CDN for fast iteration and a little vanilla JS for a simple cart and order flow.

Features
- Modern responsive landing page built with Tailwind CSS (CDN)
- Menu with Add-to-cart, quantity controls and cart persisted to localStorage
- Order simulation via a lightweight in-page modal (placeholder for real checkout integration)
- Accessible, responsive layout with a focus on good UX

Quick preview
1. Open `index.html` in a browser (double-click) or use Live Server (VS Code extension) to preview with auto-reload.
2. The site uses the Tailwind CDN for styles (no build required). The cart is persisted to localStorage; orders are simulated via a lightweight in-page modal in this prototype.

Production / Next steps
- Replace the Tailwind CDN with a proper build (tailwindcss via npm + postcss) for performance, purging unused CSS, and better customization.
- Add a backend API (Express/Serverless or 3rd-party service) to receive orders and send confirmations.
- Integrate a payment processor if you want to accept online payments.
- Add and optimize real product photos in `/images` and include alt text for accessibility.
- Implement a proper checkout flow with validation, order confirmation, and notifications.

Notes
- The mobile cart uses a bottom sheet on small screens and a sticky sidebar on larger screens.
- The current prototype prioritizes accessibility and responsive UX; keyboard users can use the "Skip to content" link and the cart uses aria-live updates for screen readers.

Photo credits
- Hero: "Khachapuri with egg" — Anthony Rahayel (Pexels) — https://www.pexels.com/photo/32134462/
- Adjarian: Valeriya (Pexels) — https://www.pexels.com/photo/18330959/
- Imeretian: Anhelina Vasylyk (Pexels) — https://www.pexels.com/photo/33637722/
- Megruli: Ofir Eliav (Pexels) — https://www.pexels.com/photo/6806028/
- Penovani: Anhelina Vasylyk (Pexels) — https://www.pexels.com/photo/33637751/
- Cheese fries (side): Pixabay/Pexels — https://www.pexels.com/photo/461198/
- Soft drink: Pexels — https://www.pexels.com/photo/4780743/

Notes
- Menu items and images are placeholders — replace as needed with real photos and pricing.

Design credits
- Simple, mobile-first UI with sticky cart and accessible controls.

Enjoy! 🥟
