
import { useEffect, useState } from "react";
import "./HyperspaceTransition.css";

const STAR_COUNT = 180;

const stars = Array.from({ length: STAR_COUNT }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  const random = seed / 233280;
  const random2 = ((seed * 17 + 13) % 997) / 997;
  const random3 = ((seed * 31 + 7) % 991) / 991;

  const depth = random;
  const angle = random2 * Math.PI * 2;
  const distance = 8 + random3 * 68;

  const layer =
    depth < 0.55
      ? "distant"
      : depth < 0.88
        ? "mid"
        : "foreground";

  return {
    id: i,
    dx: `${Math.cos(angle) * distance}vw`,
    dy: `${Math.sin(angle) * distance}vh`,
    delay: `${-(random2 * 1.8).toFixed(2)}s`,
    duration:
      layer === "distant"
        ? `${1.8 + random3 * 2.2}s`
        : layer === "mid"
          ? `${0.65 + random3 * 1.1}s`
          : `${0.3 + random3 * 0.5}s`,
    width:
      layer === "distant"
        ? `${0.7 + random3 * 0.6}px`
        : layer === "mid"
          ? `${1 + random3 * 1.2}px`
          : `${1.5 + random3 * 2}px`,
    brightness:
      layer === "distant"
        ? 0.25 + random2 * 0.3
        : layer === "mid"
          ? 0.4 + random2 * 0.4
          : 0.65 + random2 * 0.35,
    layer,
  };
});

export default function HyperspaceTransition({ onComplete }) {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown((current) => {
        if (current <= 1) {
          window.clearInterval(timer);

          window.setTimeout(() => {
            onComplete?.();
          }, 450);

          return 1;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [onComplete]);

  return (
    <div
      className="hyperspace-screen"
      role="status"
      aria-label={`Taking you there in ${countdown}`}
    >
      <div className="hyperspace-nebula" />

      <div className="hyperspace-starfield" aria-hidden="true">
        {stars.map((star) => (
          
<span
  key={star.id}
  className={`hyperspace-star star-${star.layer}`}
  style={{
    "--dx": star.dx,
    "--dy": star.dy,
    "--delay": star.delay,
 "--duration": star.duration,
    "--star-width": star.width,
    "--brightness": star.brightness,
    "--angle": `${Math.atan2(
      parseFloat(star.dy),
      parseFloat(star.dx)
    )}rad`,
  }}
/>

        ))}
      </div>

      <div className="hyperspace-flash" aria-hidden="true" />

      <section className="hyperspace-hud">
        <div className="hyperspace-hud-top">
          <span className="hyperspace-live-dot" />
          <span>ORBITAL TRANSIT SYSTEM</span>
          <span className="hyperspace-hud-code">OS // 01</span>
        </div>

        <div className="hyperspace-divider" />

        <p className="hyperspace-kicker">HYPERSPACE ACCELERATION</p>

        <h1 className="hyperspace-countdown" key={countdown}>
          {countdown}
        </h1>

        <p className="hyperspace-message">
          TAKING YOU THERE IN
        </p>

        <div className="hyperspace-progress">
          <span
            key={countdown}
            style={{ "--progress": `${((6 - countdown) / 5) * 100}%` }}
          />
        </div>

        <div className="hyperspace-hud-bottom">
          <span>WARP DRIVE</span>
          <span>ENGAGED</span>
        </div>
      </section>
    </div>
  );
}
