import { useEffect, useRef } from "react";

/**
 * Canvas particle field with simulated depth:
 * particles farther away are smaller, dimmer and slower (z = depth 0.2–1).
 * The whole field parallaxes opposite the mouse, stronger for near particles.
 */
export default function Particles3D() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const COLORS = ["255,63,164", "63,242,255", "167,139,250", "255,255,255"];

    let w = 0, h = 0, raf = 0, particles = [];
    let mx = 0, my = 0, tx = 0, ty = 0; // smoothed mouse parallax -0.5..0.5

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      z: 0.25 + Math.random() * 0.75, // depth
      r: 0.6 + Math.random() * 1.9,
      speed: 0.12 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });

    const init = () => {
      const n = Math.max(40, Math.min(130, Math.floor((w * h) / 14000)));
      particles = Array.from({ length: n }, () => spawn(true));
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    };

    let t = 0;
    const draw = () => {
      t += 1;
      mx += (tx - mx) * 0.045;
      my += (ty - my) * 0.045;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of particles) {
        if (!reduced) {
          p.y -= p.speed * p.z;
          p.x += Math.sin((t / 90) + p.phase) * 0.15 * p.z;
          if (p.y < -12) Object.assign(p, spawn(false));
        }
        const twinkle = 0.65 + 0.35 * Math.sin(t / 45 + p.phase);
        const alpha = (0.15 + 0.85 * p.z) * twinkle;
        const px = p.x + mx * 46 * p.z;
        const py = p.y + my * 30 * p.z;
        const radius = p.r * (0.5 + p.z);

        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius * 4);
        grad.addColorStop(0, `rgba(${p.color},${alpha})`);
        grad.addColorStop(1, `rgba(${p.color},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    const onMove = (e) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas className="particles3d" ref={ref} aria-hidden="true" />;
}
