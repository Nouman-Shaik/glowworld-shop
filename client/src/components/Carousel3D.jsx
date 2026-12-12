import { motion } from "framer-motion";

const PANELS = [
  { symbol: "✦", title: "Neon Signs", desc: "Your name, lit up in colour" },
  { symbol: "◆", title: "LED Boards", desc: "Bright boards for shops" },
  { symbol: "●", title: "Cafés & Food", desc: "Menus and open signs" },
  { symbol: "▲", title: "Shops & Stores", desc: "Get noticed from afar" },
  { symbol: "♥", title: "Home Décor", desc: "Warm light for your walls" },
  { symbol: "★", title: "Events", desc: "Weddings, parties, launches" },
  { symbol: "✧", title: "Open Signs", desc: "Say it, glowing" },
  { symbol: "✚", title: "Custom Logos", desc: "Your logo, as neon" },
];

/**
 * CSS-3D ring carousel: panels are placed around a circle with
 * rotateY + translateZ(var(--rz)) inside a preserve-3d ring that
 * spins continuously. Hovering pauses the spin.
 */
export default function Carousel3D() {
  return (
    <section className="section carousel-section">
      <motion.div
        initial={{ opacity: 0, rotateX: -35, y: 40 }}
        whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 90, damping: 16 }}
        style={{ transformPerspective: 1200 }}
      >
        <h2 className="section-title">Pick your <span className="grad-text">glow</span></h2>
        <p className="section-sub">Hover to pause and take a closer look.</p>
      </motion.div>

      <div className="carousel3d" aria-label="Types of signs we make">
        <div className="ring3d">
          {PANELS.map((p, i) => (
            <div
              key={p.title}
              className="ring-panel"
              style={{ transform: `rotateY(${i * 45}deg) translateZ(var(--rz))` }}
            >
              <span className="ring-symbol">{p.symbol}</span>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
          ))}
        </div>
        <div className="carousel-shadow" aria-hidden="true" />
      </div>
    </section>
  );
}
