/**
 * Lightweight, zero-dependency canvas confetti burst in romantic pink & gold tones.
 * Respects reduced-motion settings automatically.
 */
export function launchRomanticConfetti(
  palette: string[] = ['#F8C8DC', '#EFA7C1', '#D989A9', '#B85F83', '#FDE68A', '#FFFFFF'],
  count = 65
): void {
  if (typeof window === 'undefined') return;
  const prefersReduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('reduced-motion');
  if (prefersReduced) return;

  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    rotation: number;
    vRot: number;
    shape: 'circle' | 'rect' | 'heart';
    alpha: number;
  }

  const shapes: Array<'circle' | 'rect' | 'heart'> = ['circle', 'rect', 'heart'];
  const particles: Particle[] = Array.from({ length: count }, (_, idx) => {
    const spreadX = (Math.random() - 0.5) * 11;
    return {
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * (0.35 + Math.random() * 0.25),
      vx: spreadX,
      vy: -6 - Math.random() * 7,
      size: 6 + Math.random() * 6,
      color: palette[idx % palette.length],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      shape: shapes[idx % shapes.length],
      alpha: 1,
    };
  });

  let frame = 0;
  const maxFrames = 135;

  const tick = () => {
    frame += 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22; // gentle gravity
      p.vx *= 0.99;
      p.rotation += p.vRot;
      if (frame > maxFrames - 35) {
        p.alpha = Math.max(0, p.alpha - 0.03);
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        const s = p.size * 0.5;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.4);
        ctx.bezierCurveTo(-s, -s * 0.5, -s * 1.4, s * 0.6, 0, s * 1.4);
        ctx.bezierCurveTo(s * 1.4, s * 0.6, s, -s * 0.5, 0, s * 0.4);
        ctx.fill();
      }
      ctx.restore();
    }

    if (frame < maxFrames) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(tick);
}
