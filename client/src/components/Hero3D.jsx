/**
 * Hero visual: a CSS-3D neon cube with orbiting rings and floating chips.
 * The parent (.stage3d) provides perspective; everything inside uses
 * preserve-3d so parts sit at real Z depths. Pure CSS animation —
 * paused automatically for prefers-reduced-motion via styles.css.
 */
export default function Hero3D() {
  return (
    <div className="stage3d" aria-hidden="true">
      <div className="stage-inner">
        <div className="orb orb-pink" />
        <div className="orb orb-cyan" />
        <div className="orb orb-violet" />

        <div className="orbit orbit-a"><span className="orbit-dot" /></div>
        <div className="orbit orbit-b"><span className="orbit-dot dot-cyan" /></div>

        <div className="cube-scene">
          <div className="cube-face f-front">GW</div>
          <div className="cube-face f-back">LED</div>
          <div className="cube-face f-right">✦</div>
          <div className="cube-face f-left">NEON</div>
          <div className="cube-face f-top">✦</div>
          <div className="cube-face f-bottom" />
        </div>

        <span className="float-chip chip-neon pop-front">Neon Signs</span>
        <span className="float-chip chip-led pop-back">LED Boards</span>
        <span className="float-chip chip-custom pop-front">Custom ✦</span>
      </div>
    </div>
  );
}
