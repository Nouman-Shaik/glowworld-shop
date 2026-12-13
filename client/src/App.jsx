// import { useEffect, useRef, useState } from "react";
// import {
//   motion, AnimatePresence, useScroll, useSpring, useTransform,
//   useMotionValue, useReducedMotion,
// } from "framer-motion";
// import Particles3D from "./components/Particles3D.jsx";
// import TiltCard from "./components/TiltCard.jsx";
// import Hero3D from "./components/Hero3D.jsx";
// import Carousel3D from "./components/Carousel3D.jsx";

// const api = (url, opts) => fetch(url, opts).then(async (r) => {
//   const d = await r.json();
//   if (!r.ok) throw new Error(d.error || "Something went wrong");
//   return d;
// });

// /* Demo products shown until real products are added from the Admin panel.
//    Also used as a fallback if the backend is not running or has no products yet,
//    so the shop never looks empty. Images live in client/public/. */
// const DEMO_PRODUCTS = [
//   {
//     id: "demo-1",
//     name: "Custom Neon Name Sign",
//     description: "Your name or shop name lit up in glowing flex neon — any text, any colour. Perfect for rooms, cafés and shop fronts. (Demo product)",
//     price: "4999",
//     category: "Neon",
//     image: "/demo-neon-sign.svg",
//   },
//   {
//     id: "demo-2",
//     name: "Digital LED Shop Board",
//     description: "Bright 'OPEN' style LED board for shops and food counters. High visibility day and night, made to your size. (Demo product)",
//     price: "8999",
//     category: "LED Board",
//     image: "/demo-led-board.svg",
//   },
//   {
//     id: "demo-3",
//     name: "Custom Logo Neon Sign for Café",
//     description: "Send us your logo and we turn it into a neon sign — great for cafés, salons and brands that want to stand out. (Demo product)",
//     price: "12999",
//     category: "Custom",
//     image: "/demo-custom-logo.svg",
//   },
// ];

// /* soft neon glow that follows the cursor (desktop only, see styles.css) */
// function CursorGlow() {
//   const x = useMotionValue(-600);
//   const y = useMotionValue(-600);
//   const sx = useSpring(x, { stiffness: 60, damping: 20, mass: 0.6 });
//   const sy = useSpring(y, { stiffness: 60, damping: 20, mass: 0.6 });
//   useEffect(() => {
//     const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
//     window.addEventListener("pointermove", move);
//     return () => window.removeEventListener("pointermove", move);
//   }, [x, y]);
//   return <motion.div className="cursor-glow" style={{ x: sx, y: sy }} aria-hidden="true" />;
// }

// /* headline words flip in from below in 3D, staggered */
// const wordAnim = {
//   hidden: { opacity: 0, rotateX: -85, y: 46 },
//   show: (i) => ({
//     opacity: 1, rotateX: 0, y: 0,
//     transition: { delay: 0.15 + i * 0.13, type: "spring", stiffness: 130, damping: 15 },
//   }),
// };
// const Word = ({ children, i }) => (
//   <motion.span className="word" custom={i} variants={wordAnim} initial="hidden" animate="show">
//     {children}&nbsp;
//   </motion.span>
// );

// export default function App() {
//   const [products, setProducts] = useState(DEMO_PRODUCTS);
//   const [enquiry, setEnquiry] = useState(null); // product name or "" for general
//   const [token, setToken] = useState(sessionStorage.getItem("token"));
//   const [showAdmin, setShowAdmin] = useState(location.hash === "#admin");
//   const [filter, setFilter] = useState("All");
//   const reduce = useReducedMotion();

//   const load = () =>
//     api("/api/products")
//       .then((d) => setProducts(Array.isArray(d) && d.length ? d : DEMO_PRODUCTS))
//       .catch(() => setProducts(DEMO_PRODUCTS));
//   useEffect(() => { load(); }, []);
//   useEffect(() => {
//     const h = () => setShowAdmin(location.hash === "#admin");
//     addEventListener("hashchange", h);
//     return () => removeEventListener("hashchange", h);
//   }, []);

//   /* scroll progress bar (top of page) */
//   const { scrollYProgress } = useScroll();
//   const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25, mass: 0.4 });

//   /* hero: mouse parallax at two depths + 3D fold-away on scroll */
//   const heroRef = useRef(null);
//   const { scrollYProgress: heroScroll } = useScroll({
//     target: heroRef, offset: ["start start", "end start"],
//   });
//   const heroRotateX = useTransform(heroScroll, [0, 1], [0, 20]);
//   const heroScale = useTransform(heroScroll, [0, 1], [1, 0.92]);
//   const heroY = useTransform(heroScroll, [0, 1], [0, 110]);
//   const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.25]);

//   const hmx = useMotionValue(0.5);
//   const hmy = useMotionValue(0.5);
//   const smx = useSpring(hmx, { stiffness: 55, damping: 18 });
//   const smy = useSpring(hmy, { stiffness: 55, damping: 18 });
//   const textX = useTransform(smx, [0, 1], [9, -9]);        // text drifts gently, against mouse
//   const textY = useTransform(smy, [0, 1], [6, -6]);
//   const visualX = useTransform(smx, [0, 1], [-30, 30]);    // 3D scene moves further = nearer
//   const visualY = useTransform(smy, [0, 1], [-20, 20]);

//   const onHeroMove = (e) => {
//     if (reduce) return;
//     const r = e.currentTarget.getBoundingClientRect();
//     hmx.set((e.clientX - r.left) / r.width);
//     hmy.set((e.clientY - r.top) / r.height);
//   };

//   const cats = ["All", ...new Set(products.map((p) => p.category))];
//   const shown = filter === "All" ? products : products.filter((p) => p.category === filter);

//   return (
//     <>
//       <Particles3D />
//       <CursorGlow />
//       <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />

//       <header className="nav">
//         <motion.span
//           className="logo"
//           whileHover={{ rotateY: 360, scale: 1.06 }}
//           transition={{ duration: 0.9, ease: "easeInOut" }}
//           style={{ transformPerspective: 600 }}
//         >
//           Glow World
//         </motion.span>
//         <button className="btn ghost" onClick={() => setEnquiry("")}>Contact us</button>
//       </header>

//       <main>
//         <section className="hero" ref={heroRef} onMouseMove={onHeroMove}>
//           <motion.div
//             className="hero-inner"
//             style={{ rotateX: heroRotateX, scale: heroScale, y: heroY, opacity: heroOpacity }}
//           >
//             <motion.div className="hero-copy" style={{ x: textX, y: textY }}>
//               <span className="eyebrow">✦ GLOW WORLD ✦ NEON &amp; LED STUDIO</span>
//               <motion.h1
//                 animate={{ opacity: [1, 1, 0.35, 1, 0.55, 1, 1] }}
//                 transition={{ duration: 2.4, times: [0, 0.3, 0.34, 0.4, 0.44, 0.5, 1] }}
//               >
//                 <Word i={0}>Light</Word>
//                 <Word i={1}>up</Word>
//                 <br />
//                 <Word i={2}>your</Word>
//                 <Word i={3}>name.</Word>
//               </motion.h1>
//               <p>Custom neon signs and digital LED boards for shops, cafés, events and homes — designed, made and lit up by Glow World.</p>
//               <div className="hero-cta">
//                 <a className="btn" href="#products">See our work</a>
//                 <button className="btn ghost" onClick={() => setEnquiry("")}>Get a quote</button>
//               </div>
//               <div className="hero-perks">
//                 <span className="perk"><b>✦</b> Custom designs</span>
//                 <span className="perk"><b>✦</b> Shops · Cafés · Events · Homes</span>
//                 <span className="perk"><b>✦</b> Made to order</span>
//               </div>
//             </motion.div>

//             <motion.div style={{ x: visualX, y: visualY, transformStyle: "preserve-3d" }}>
//               <Hero3D />
//             </motion.div>
//           </motion.div>
//         </section>

//         <div className="marquee" aria-hidden="true">
//           <div className="marquee-track">
//             {[0, 1].map((dup) => (
//               <span key={dup}>
//                 <span>NEON SIGNS</span><span className="m-pink">✦</span>
//                 <span>LED BOARDS</span><span className="m-pink">✦</span>
//                 <span>CUSTOM LOGOS</span><span className="m-pink">✦</span>
//                 <span>CAFÉ &amp; SHOP BOARDS</span><span className="m-pink">✦</span>
//                 <span>HOME DÉCOR</span><span className="m-pink">✦</span>
//               </span>
//             ))}
//           </div>
//         </div>

//         <section id="products" className="section">
//           <motion.div
//             initial={{ opacity: 0, rotateX: -35, y: 40 }}
//             whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
//             viewport={{ once: true, margin: "-80px" }}
//             transition={{ type: "spring", stiffness: 90, damping: 16 }}
//             style={{ transformPerspective: 1200 }}
//           >
//             <h2 className="section-title">Our <span className="grad-text">work</span></h2>
//             <p className="section-sub">Move your cursor over a piece — it leans towards the light.</p>
//           </motion.div>

//           <div className="filters" style={{ marginTop: 28 }}>
//             {cats.map((c) => (
//               <button key={c} className={"chip" + (c === filter ? " on" : "")} onClick={() => setFilter(c)}>{c}</button>
//             ))}
//           </div>
//           {shown.length === 0 && <p className="empty">No products yet. Check back soon.</p>}
//           <motion.div layout className="grid">
//             <AnimatePresence>
//               {shown.map((p) => (
//                 <motion.article
//                   key={p.id} layout className="card-outer"
//                   initial={{ opacity: 0, scale: 0.9, y: 60, rotateX: -30 }}
//                   animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
//                   exit={{ opacity: 0, scale: 0.9, y: 30, rotateX: 20 }}
//                   transition={{ type: "spring", stiffness: 120, damping: 17 }}
//                   style={{ transformPerspective: 1000 }}
//                 >
//                   <TiltCard className="card">
//                     <img src={p.image} alt={p.name} loading="lazy" />
//                     <div className="info">
//                       <h3>{p.name}</h3>
//                       <p>{p.description}</p>
//                       <div className="row">
//                         <strong>{p.price ? "₹" + p.price : "Ask for price"}</strong>
//                         <button className="btn small" onClick={() => setEnquiry(p.name)}>Enquire</button>
//                       </div>
//                     </div>
//                   </TiltCard>
//                 </motion.article>
//               ))}
//             </AnimatePresence>
//           </motion.div>
//         </section>

//         <Carousel3D />
//       </main>

//       <footer className="foot">
//         <span className="logo">Glow World</span>
//         <p className="foot-tag">Custom neon signs &amp; digital LED boards for shops, cafés, events and homes.</p>
//         <nav className="foot-links" aria-label="Footer">
//           <a href="#products">See our work</a>
//           <button type="button" className="link foot-link-btn" onClick={() => setEnquiry("")}>Contact us</button>
//           <a href="#admin">Admin</a>
//         </nav>
//         <div className="foot-bar">
//           <span>No Copyrights © 2026 · Created by <b>Nouman Shaik</b></span>
//           <span className="foot-bar-sep" aria-hidden="true">✦</span>
//           <span>Glow World — Neon &amp; LED Studio</span>
//         </div>
//       </footer>

//       <AnimatePresence>
//         {enquiry !== null && <ContactModal product={enquiry} onClose={() => setEnquiry(null)} />}
//         {showAdmin && (
//           <AdminPanel token={token} setToken={setToken} products={products} reload={load}
//             onClose={() => { location.hash = ""; setShowAdmin(false); }} />
//         )}
//       </AnimatePresence>
//     </>
//   );
// }

// function Modal({ children, onClose }) {
//   return (
//     <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
//       <motion.div
//         className="modal"
//         initial={{ y: 70, opacity: 0, rotateX: -22, scale: 0.92 }}
//         animate={{ y: 0, opacity: 1, rotateX: 0, scale: 1 }}
//         exit={{ y: 50, opacity: 0, rotateX: 14, scale: 0.95 }}
//         transition={{ type: "spring", stiffness: 160, damping: 19 }}
//         style={{ transformPerspective: 900 }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         {children}
//       </motion.div>
//     </motion.div>
//   );
// }

// function ContactModal({ product, onClose }) {
//   const [f, setF] = useState({ name: "", phone: "" });
//   const [state, setState] = useState({ busy: false, done: false, err: "" });
//   const send = async (e) => {
//     e.preventDefault();
//     setState({ busy: true, done: false, err: "" });
//     try {
//       await api("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, productName: product }) });
//       setState({ busy: false, done: true, err: "" });
//     } catch (er) { setState({ busy: false, done: false, err: er.message }); }
//   };
//   return (
//     <Modal onClose={onClose}>
//       {state.done ? (
//         <><h2>Thank you!</h2><p>We received your details and will call you soon.</p><button className="btn" onClick={onClose}>Close</button></>
//       ) : (
//         <form onSubmit={send}>
//           <h2>{product ? `Enquire: ${product}` : "Contact us"}</h2>
//           <input placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
//           <input placeholder="Phone number" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required />
//           {state.err && <p className="err">{state.err}</p>}
//           <button className="btn" disabled={state.busy}>{state.busy ? "Sending…" : "Request a call back"}</button>
//         </form>
//       )}
//     </Modal>
//   );
// }

// function AdminPanel({ token, setToken, products, reload, onClose }) {
//   const [login, setLogin] = useState({ username: "", password: "" });
//   const [form, setForm] = useState({ name: "", description: "", price: "", category: "Neon" });
//   const [file, setFile] = useState(null);
//   const [msg, setMsg] = useState("");
//   const headers = { Authorization: "Bearer " + token };

//   const doLogin = async (e) => {
//     e.preventDefault();
//     try {
//       const { token } = await api("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(login) });
//       sessionStorage.setItem("token", token); setToken(token); setMsg("");
//     } catch (er) { setMsg(er.message); }
//   };
//   const add = async (e) => {
//     e.preventDefault();
//     const fd = new FormData();
//     Object.entries(form).forEach(([k, v]) => fd.append(k, v));
//     fd.append("image", file);
//     try {
//       await api("/api/products", { method: "POST", headers, body: fd });
//       setForm({ name: "", description: "", price: "", category: "Neon" }); setFile(null); e.target.reset();
//       setMsg("Product added"); reload();
//     } catch (er) { setMsg(er.message); if (/login/i.test(er.message)) { sessionStorage.removeItem("token"); setToken(null); } }
//   };
//   const del = async (id) => {
//     if (!window.confirm("Delete this product?")) return;
//     await api("/api/products/" + id, { method: "DELETE", headers }); reload();
//   };

//   return (
//     <Modal onClose={onClose}>
//       {!token ? (
//         <form onSubmit={doLogin}>
//           <h2>Admin login</h2>
//           <input placeholder="Username" value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} />
//           <input placeholder="Password" type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
//           {msg && <p className="err">{msg}</p>}
//           <button className="btn">Log in</button>
//         </form>
//       ) : (
//         <>
//           <form onSubmit={add}>
//             <h2>Add product</h2>
//             <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
//             <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
//             <input placeholder="Price (optional)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
//             <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
//               <option>Neon</option><option>LED Board</option><option>Custom</option>
//             </select>
//             <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} required />
//             {msg && <p className="err">{msg}</p>}
//             <button className="btn">Add product</button>
//           </form>
//           <div className="list">
//             {products.map((p) => (
//               <div key={p.id} className="li"><span>{p.name}</span><button className="link" onClick={() => del(p.id)}>Delete</button></div>
//             ))}
//           </div>
//           <button className="link" onClick={() => { sessionStorage.removeItem("token"); setToken(null); }}>Log out</button>
//         </>
//       )}
//     </Modal>
//   );
// }



import { useEffect, useRef, useState } from "react";
import {
  motion, AnimatePresence, useScroll, useSpring, useTransform,
  useMotionValue, useReducedMotion,
} from "framer-motion";
import Particles3D from "./components/Particles3D.jsx";
import TiltCard from "./components/TiltCard.jsx";
import Hero3D from "./components/Hero3D.jsx";
import Carousel3D from "./components/Carousel3D.jsx";

const api = (url, opts) => fetch(url, opts).then(async (r) => {
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Something went wrong");
  return d;
});

/* Demo products shown until real products are added from the Admin panel.
   Also used as a fallback if the backend is not running or has no products yet,
   so the shop never looks empty. Images live in client/public/. */
const DEMO_PRODUCTS = [
  {
    id: "demo-1",
    name: "Custom Neon Name Sign",
    description: "Your name or shop name lit up in glowing flex neon — any text, any colour. Perfect for rooms, cafés and shop fronts. (Demo product)",
    price: "4999",
    category: "Neon",
    image: "/demo-neon-sign.svg",
  },
  {
    id: "demo-2",
    name: "Digital LED Shop Board",
    description: "Bright 'OPEN' style LED board for shops and food counters. High visibility day and night, made to your size. (Demo product)",
    price: "8999",
    category: "LED Board",
    image: "/demo-led-board.svg",
  },
  {
    id: "demo-3",
    name: "Custom Logo Neon Sign for Café",
    description: "Send us your logo and we turn it into a neon sign — great for cafés, salons and brands that want to stand out. (Demo product)",
    price: "12999",
    category: "Custom",
    image: "/demo-custom-logo.svg",
  },
];

/* soft neon glow that follows the cursor (desktop only, see styles.css) */
function CursorGlow() {
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const sx = useSpring(x, { stiffness: 60, damping: 20, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 60, damping: 20, mass: 0.6 });
  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);
  return <motion.div className="cursor-glow" style={{ x: sx, y: sy }} aria-hidden="true" />;
}

/* headline words flip in from below in 3D, staggered */
const wordAnim = {
  hidden: { opacity: 0, rotateX: -85, y: 46 },
  show: (i) => ({
    opacity: 1, rotateX: 0, y: 0,
    transition: { delay: 0.15 + i * 0.13, type: "spring", stiffness: 130, damping: 15 },
  }),
};
const Word = ({ children, i }) => (
  <motion.span className="word" custom={i} variants={wordAnim} initial="hidden" animate="show">
    {children}&nbsp;
  </motion.span>
);

export default function App() {
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [enquiry, setEnquiry] = useState(null); // product name or "" for general
  const [token, setToken] = useState(sessionStorage.getItem("token"));
  const [showAdmin, setShowAdmin] = useState(location.hash === "#admin");
  const [filter, setFilter] = useState("All");
  const reduce = useReducedMotion();

  const load = () =>
    api("/api/products")
      .then((d) => setProducts(Array.isArray(d) && d.length ? d : DEMO_PRODUCTS))
      .catch(() => setProducts(DEMO_PRODUCTS));
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const h = () => setShowAdmin(location.hash === "#admin");
    addEventListener("hashchange", h);
    return () => removeEventListener("hashchange", h);
  }, []);

  /* scroll progress bar (top of page) */
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25, mass: 0.4 });

  /* hero: mouse parallax at two depths + 3D fold-away on scroll */
  const heroRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef, offset: ["start start", "end start"],
  });
  const heroRotateX = useTransform(heroScroll, [0, 1], [0, 20]);
  const heroScale = useTransform(heroScroll, [0, 1], [1, 0.92]);
  const heroY = useTransform(heroScroll, [0, 1], [0, 110]);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.25]);

  const hmx = useMotionValue(0.5);
  const hmy = useMotionValue(0.5);
  const smx = useSpring(hmx, { stiffness: 55, damping: 18 });
  const smy = useSpring(hmy, { stiffness: 55, damping: 18 });
  const textX = useTransform(smx, [0, 1], [9, -9]);        // text drifts gently, against mouse
  const textY = useTransform(smy, [0, 1], [6, -6]);
  const visualX = useTransform(smx, [0, 1], [-30, 30]);    // 3D scene moves further = nearer
  const visualY = useTransform(smy, [0, 1], [-20, 20]);

  const onHeroMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    hmx.set((e.clientX - r.left) / r.width);
    hmy.set((e.clientY - r.top) / r.height);
  };

  const cats = ["All", ...new Set(products.map((p) => p.category))];
  const shown = filter === "All" ? products : products.filter((p) => p.category === filter);

  return (
    <>
      <Particles3D />
      <CursorGlow />
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />

      <header className="nav">
        <motion.span
          className="logo"
          whileHover={{ rotateY: 360, scale: 1.06 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
          style={{ transformPerspective: 600 }}
        >
          Glow World
        </motion.span>
        <button className="btn ghost" onClick={() => setEnquiry("")}>Contact us</button>
      </header>

      <main>
        <section className="hero" ref={heroRef} onMouseMove={onHeroMove}>
          <motion.div
            className="hero-inner"
            style={{ rotateX: heroRotateX, scale: heroScale, y: heroY, opacity: heroOpacity }}
          >
            <motion.div className="hero-copy" style={{ x: textX, y: textY }}>
              <span className="eyebrow">✦ GLOW WORLD ✦ NEON &amp; LED STUDIO</span>
              <motion.h1
                animate={{ opacity: [1, 1, 0.35, 1, 0.55, 1, 1] }}
                transition={{ duration: 2.4, times: [0, 0.3, 0.34, 0.4, 0.44, 0.5, 1] }}
              >
                <Word i={0}>Light</Word>
                <Word i={1}>up</Word>
                <br />
                <Word i={2}>your</Word>
                <Word i={3}>brand.</Word>
              </motion.h1>
              <p>Custom neon signs and digital LED boards for shops, cafés, events and homes — designed, made and lit up by Glow World.</p>
              <div className="hero-cta">
                <a className="btn" href="#products">See our work</a>
                <button className="btn ghost" onClick={() => setEnquiry("")}>Get a quote</button>
              </div>
              <div className="hero-perks">
                <span className="perk"><b>✦</b> Custom designs</span>
                <span className="perk"><b>✦</b> Shops · Cafés · Events · Homes</span>
                <span className="perk"><b>✦</b> Made to order</span>
              </div>
            </motion.div>

            <motion.div style={{ x: visualX, y: visualY, transformStyle: "preserve-3d" }}>
              <Hero3D />
            </motion.div>
          </motion.div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <span key={dup}>
                <span>NEON SIGNS</span><span className="m-pink">✦</span>
                <span>LED BOARDS</span><span className="m-pink">✦</span>
                <span>CUSTOM LOGOS</span><span className="m-pink">✦</span>
                <span>CAFÉ &amp; SHOP BOARDS</span><span className="m-pink">✦</span>
                <span>HOME DÉCOR</span><span className="m-pink">✦</span>
              </span>
            ))}
          </div>
        </div>

        <section id="products" className="section">
          <motion.div
            initial={{ opacity: 0, rotateX: -35, y: 40 }}
            whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 90, damping: 16 }}
            style={{ transformPerspective: 1200 }}
          >
            <h2 className="section-title">Our <span className="grad-text">work</span></h2>
            <p className="section-sub">Move your cursor over a piece — it leans towards the light.</p>
          </motion.div>

          <div className="filters" style={{ marginTop: 28 }}>
            {cats.map((c) => (
              <button key={c} className={"chip" + (c === filter ? " on" : "")} onClick={() => setFilter(c)}>{c}</button>
            ))}
          </div>
          {shown.length === 0 && <p className="empty">No products yet. Check back soon.</p>}
          <motion.div layout className="grid">
            <AnimatePresence>
              {shown.map((p) => (
                <motion.article
                  key={p.id} layout className="card-outer"
                  initial={{ opacity: 0, scale: 0.9, y: 60, rotateX: -30 }}
                  animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 30, rotateX: 20 }}
                  transition={{ type: "spring", stiffness: 120, damping: 17 }}
                  style={{ transformPerspective: 1000 }}
                >
                  <TiltCard className="card">
                    <img src={p.image} alt={p.name} loading="lazy" />
                    <div className="info">
                      <h3>{p.name}</h3>
                      <p>{p.description}</p>
                      <div className="row">
                        <strong>{p.price ? "₹" + p.price : "Ask for price"}</strong>
                        <button className="btn small" onClick={() => setEnquiry(p.name)}>Enquire</button>
                      </div>
                    </div>
                  </TiltCard>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        <Carousel3D />
      </main>

      <footer className="foot">
        <span className="logo">Glow World</span>
        <p className="foot-tag">Custom neon signs &amp; digital LED boards for shops, cafés, events and homes.</p>
        <nav className="foot-links" aria-label="Footer">
          <a href="#products">See our work</a>
          <button type="button" className="link foot-link-btn" onClick={() => setEnquiry("")}>Contact us</button>
          <a href="#admin">Admin</a>
        </nav>
        <div className="foot-bar">
          <span>No Copyrights © 2026 · Created by <b>Nouman Shaik</b></span>
          <span className="foot-bar-sep" aria-hidden="true">✦</span>
          <span>Glow World — Neon &amp; LED Studio</span>
        </div>
      </footer>

      <AnimatePresence>
        {enquiry !== null && <ContactModal product={enquiry} onClose={() => setEnquiry(null)} />}
        {showAdmin && (
          <AdminPanel token={token} setToken={setToken} products={products} reload={load}
            onClose={() => { location.hash = ""; setShowAdmin(false); }} />
        )}
      </AnimatePresence>
    </>
  );
}

function Modal({ children, onClose }) {
  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="modal"
        initial={{ y: 70, opacity: 0, rotateX: -22, scale: 0.92 }}
        animate={{ y: 0, opacity: 1, rotateX: 0, scale: 1 }}
        exit={{ y: 50, opacity: 0, rotateX: 14, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 160, damping: 19 }}
        style={{ transformPerspective: 900 }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function ContactModal({ product, onClose }) {
  const [f, setF] = useState({ name: "", phone: "" });
  const [state, setState] = useState({ busy: false, done: false, err: "" });
  const send = async (e) => {
    e.preventDefault();
    setState({ busy: true, done: false, err: "" });
    try {
      await api("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, productName: product }) });
      setState({ busy: false, done: true, err: "" });
    } catch (er) { setState({ busy: false, done: false, err: er.message }); }
  };
  return (
    <Modal onClose={onClose}>
      {state.done ? (
        <><h2>Thank you!</h2><p>We received your details and will call you soon.</p><button className="btn" onClick={onClose}>Close</button></>
      ) : (
        <form onSubmit={send}>
          <h2>{product ? `Enquire: ${product}` : "Contact us"}</h2>
          <input id="contact-name" name="name" autoComplete="name" aria-label="Your name" placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
          <input id="contact-phone" name="phone" autoComplete="tel" aria-label="Phone number" placeholder="Phone number" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required />
          {state.err && <p className="err">{state.err}</p>}
          <button className="btn" disabled={state.busy}>{state.busy ? "Sending…" : "Request a call back"}</button>
        </form>
      )}
    </Modal>
  );
}

function AdminPanel({ token, setToken, products, reload, onClose }) {
  const [login, setLogin] = useState({ username: "", password: "" });
  const [form, setForm] = useState({ name: "", description: "", price: "", category: "Neon" });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const headers = { Authorization: "Bearer " + token };

  const doLogin = async (e) => {
    e.preventDefault();
    try {
      const { token } = await api("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(login) });
      sessionStorage.setItem("token", token); setToken(token); setMsg("");
    } catch (er) { setMsg(er.message); }
  };
  const add = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append("image", file);
    try {
      await api("/api/products", { method: "POST", headers, body: fd });
      setForm({ name: "", description: "", price: "", category: "Neon" }); setFile(null); e.target.reset();
      setMsg("Product added"); reload();
    } catch (er) { setMsg(er.message); if (/login/i.test(er.message)) { sessionStorage.removeItem("token"); setToken(null); } }
  };
  const del = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await api("/api/products/" + id, { method: "DELETE", headers }); reload();
  };

  return (
    <Modal onClose={onClose}>
      {!token ? (
        <form onSubmit={doLogin}>
          <h2>Admin login</h2>
          <input id="admin-username" name="username" autoComplete="username" aria-label="Username" placeholder="Username" value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} />
          <input id="admin-password" name="password" autoComplete="current-password" aria-label="Password" placeholder="Password" type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
          {msg && <p className="err">{msg}</p>}
          <button className="btn">Log in</button>
        </form>
      ) : (
        <>
          <form onSubmit={add}>
            <h2>Add product</h2>
            <input id="product-name" name="name" autoComplete="off" aria-label="Product name" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input id="product-description" name="description" autoComplete="off" aria-label="Description" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input id="product-price" name="price" autoComplete="off" aria-label="Price" placeholder="Price (optional)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <select id="product-category" name="category" aria-label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>Neon</option><option>LED Board</option><option>Custom</option>
            </select>
            <input id="product-image" name="image" aria-label="Product image" type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} required />
            {msg && <p className="err">{msg}</p>}
            <button className="btn">Add product</button>
          </form>
          <div className="list">
            {products.map((p) => (
              <div key={p.id} className="li"><span>{p.name}</span><button className="link" onClick={() => del(p.id)}>Delete</button></div>
            ))}
          </div>
          <button className="link" onClick={() => { sessionStorage.removeItem("token"); setToken(null); }}>Log out</button>
        </>
      )}
    </Modal>
  );
}