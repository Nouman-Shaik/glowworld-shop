# Glow World – Neon & LED board showcase (3D animations)

## 1. Backend
cd server
cp .env.example .env     # then edit the values (admin password, Gmail app password)
npm install
npm start                # runs on http://localhost:5000

## 2. Frontend (new terminal)
cd client
npm install
npm run dev              # open the URL shown (http://localhost:5173)

## Using it
- Customers: browse products, click Enquire, enter name + phone -> you get an email.
- Admin: open  /#admin  (or the Admin link in the footer), log in, add/delete products.
- Shop name is "Glow World" (client/index.html title + client/src/App.jsx logo/footer).
- Currency symbol is set to ₹ in App.jsx; change if needed.
- 3D animations live in client/src/components/ (Particles3D, TiltCard, Hero3D,
  Carousel3D) with styles in client/src/styles.css. They use Framer Motion +
  CSS 3D transforms — no extra packages needed. Tilt/parallax automatically
  switch off for visitors with prefers-reduced-motion.
