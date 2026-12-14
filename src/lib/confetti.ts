/**
 * One-shot confetti burst, drawn on a fixed, click-through canvas that sits
 * above everything (the waitlist dialog included).
 *
 * Plain DOM, no React: the canvas removes itself once the last piece has
 * landed, so the burst outlives whatever component fired it (a dialog can
 * close mid-flight). Pieces fly out of `origin` in arcs, flutter as they fall
 * and fade at the end of their life. Skipped entirely for reduced motion.
 */

const COLORS = ["#2A9D8F", "#E9A23B", "#1B3A57", "#8FD3C9", "#F4C77A"];

// Paper, not pebbles: a fast launch, then air drag caps the fall at about
// GRAVITY / DRAG = 300 px/s, so pieces fountain up and float down.
const GRAVITY = 900; // px/s²
const DRAG = 3; // velocity decay per second (exponential)
const MAX_MS = 4500; // hard stop, whatever happens

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  round: boolean;
  rot: number;
  vrot: number;
  flip: number;
  vflip: number;
  sway: number;
  age: number;
  ttl: number;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Fire a burst from a viewport point. Returns a function that stops it early. */
export function burstConfetti(
  origin: { x: number; y: number },
  { count = 110 }: { count?: number } = {},
): () => void {
  const noop = () => {};
  if (typeof window === "undefined") return noop;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return noop;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "200",
  });
  const ctx = canvas.getContext("2d");
  if (!ctx) return noop;
  document.body.appendChild(canvas);
  ctx.scale(dpr, dpr);

  const pieces: Piece[] = Array.from({ length: count }, () => {
    // Fan out upwards (±80° around straight up), from just inside the badge.
    const angle = -Math.PI / 2 + rand(-1, 1) * (Math.PI * 0.45);
    const speed = rand(800, 1700); // rises roughly 150–350px before falling
    return {
      x: origin.x + rand(-10, 10),
      y: origin.y + rand(-10, 10),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: rand(6, 11),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      round: Math.random() < 0.3,
      rot: rand(0, Math.PI * 2),
      vrot: rand(-9, 9),
      flip: rand(0, Math.PI * 2),
      vflip: rand(6, 14),
      sway: rand(0, Math.PI * 2),
      age: 0,
      ttl: rand(2.2, 3.2),
    };
  });

  let raf = 0;
  let last = performance.now();
  const started = last;

  const stop = () => {
    cancelAnimationFrame(raf);
    canvas.remove();
  };

  const frame = (now: number) => {
    // Clamp the step so a backgrounded tab doesn't teleport pieces.
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    const decay = Math.exp(-DRAG * dt);

    ctx.clearRect(0, 0, w, h);
    let alive = 0;

    for (const p of pieces) {
      p.age += dt;
      if (p.age >= p.ttl || p.y > h + 40) continue;
      alive++;

      p.vx *= decay;
      p.vy = p.vy * decay + GRAVITY * dt;
      // A gentle side-to-side flutter once the piece is falling.
      p.x += (p.vx + Math.sin(p.age * 6 + p.sway) * 60) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      p.flip += p.vflip * dt;

      const fade = Math.min(1, (p.ttl - p.age) / (p.ttl * 0.35));
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.flip)); // paper turning over
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size * 0.22, p.size, p.size * 0.44);
      }
      ctx.restore();
    }

    if (alive === 0 || now - started > MAX_MS) {
      stop();
      return;
    }
    raf = requestAnimationFrame(frame);
  };

  raf = requestAnimationFrame(frame);
  return stop;
}
