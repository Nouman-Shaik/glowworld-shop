import {
  motion, useMotionValue, useSpring, useTransform, useMotionTemplate, useReducedMotion,
} from "framer-motion";

/**
 * 3D tilt wrapper: the card rotates in X/Y following the cursor
 * (spring-smoothed), with a glare highlight tracking the pointer.
 * Children with class `pop` / `pop-sm` float above the surface via translateZ.
 */
export default function TiltCard({ children, className = "" }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const spring = { stiffness: 180, damping: 16, mass: 0.4 };
  const rotateX = useSpring(useTransform(my, [0, 1], [9, -9]), spring);
  const rotateY = useSpring(useTransform(mx, [0, 1], [-11, 11]), spring);

  const gx = useTransform(mx, (v) => v * 100);
  const gy = useTransform(my, (v) => v * 100);
  const glare = useMotionTemplate`radial-gradient(520px circle at ${gx}% ${gy}%, rgba(255,255,255,.16), transparent 45%)`;

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => { mx.set(0.5); my.set(0.5); };

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
      <motion.div className="card-glare" style={{ background: glare }} aria-hidden="true" />
    </motion.div>
  );
}
