import gsap from "gsap";

type Surface = CanvasRenderingContext2D;
const turn = Math.PI * 2;

// Coordinates are relative to a 400 × 500 portrait. One canvas sits on
// each side of the photo so the orbit can disappear naturally behind it.
function flare(ctx: Surface, x: number, y: number, radius: number, color: string) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
  halo.addColorStop(0, color);
  halo.addColorStop(1, color.slice(0, 7) + "00");
  ctx.fillStyle = halo;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function star(ctx: Surface, x: number, y: number, radius: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius * 1.26);
  ctx.beginPath();
  ctx.moveTo(0, -1);
  for (let i = 0; i < 4; i++) {
    ctx.quadraticCurveTo(0.06, -0.06, 1, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fillStyle = "#e9fbff";
  ctx.fill();
  ctx.restore();
}

export function startOrbit(stage: HTMLElement) {
  const far = stage.querySelector<HTMLCanvasElement>(".orbit-far")!.getContext("2d");
  const near = stage.querySelector<HTMLCanvasElement>(".orbit-near")!.getContext("2d");
  if (!far || !near) return { burst() {}, pause() {}, stop() {} };
  const layers = [far, near];

  // A repeatable star field avoids sudden changes on resize.
  const lights = Array.from({ length: 23 }, (_, i) => ({
    angle: 2.39996 * i,
    radius: 0.73 + 0.33 * Math.sin(i * 33.7),
    phase: i * 1.37,
    size: i % 14 ? 0.6 + (i % 5) / 4 : 7 + (i % 5),
  }));
  let time = 0;
  let head = Math.PI - 0.22;
  let burstTime = -5;
  let spread = 1;
  let starHeight = 350;
  const resize = () => {
    const mobile = window.innerWidth <= 780;
    spread = mobile ? 0.8 : window.innerWidth < 1150 ? 0.88 : 0.96;
    starHeight = mobile ? 276 : 342;
    const size = Math.round(far.canvas.clientWidth * Math.min(1.15, devicePixelRatio));
    for (const ctx of layers) {
      if (ctx.canvas.width === size && ctx.canvas.height === size) continue;
      ctx.canvas.width = ctx.canvas.height = size;
      ctx.setTransform(size / 800, 0, 0, size / 800, size / 2, size / 2);
    }
  };

  let elapsedSinceDraw = 0;
  const draw = (_: number, delta: number) => {
    elapsedSinceDraw += Math.min(delta, 50);
    if (elapsedSinceDraw < 32) return;
    const step = elapsedSinceDraw / 1000;
    elapsedSinceDraw = 0;
    time += step;
    for (const ctx of layers) {
      ctx.clearRect(-400, -400, 800, 800);
    }
    const elapsed = time - burstTime;
    const pulse = Math.exp(-elapsed * 3.4);

    for (const { angle, radius, phase, size } of lights) {
      const a = angle + time * 0.022;
      const r = radius + 0.028 * Math.sin(phase + time);
      const x = Math.cos(a) * 364 * r;
      const y = Math.sin(a) * starHeight * r;
      far.globalAlpha = 0.39 + 0.30 * Math.sin(phase + time * 1.6);
      if (size > 3) {
        flare(far, x, y, size * 2, "#3b93ff");
        star(far, x, y, size);
      } else {
        far.fillStyle = phase % 5 < 3 ? "#72b0ff" : "#edffff";
        far.beginPath();
        far.arc(x, y, size, 0, turn);
        far.fill();
      }
    }
    far.globalAlpha = 1;

    // The projected ellipse tilts slowly. Its lower arc crosses the shirt,
    // keeping the face and the caption clear. The trail tapers behind the star.
    const width = 320 * spread;
    const height = 67 + 13 * Math.sin(1.1 * time);
    const slope = -0.305 + 0.056 * Math.sin(0.77 * time);
    head -= (0.94 + pulse * 2.8) * step;
    const point = (a: number) => {
      const x = width * Math.cos(a);
      return [x, slope * x + height * Math.sin(a)];
    };
    for (const ctx of layers) {
      const front = ctx === near;
      const offset = front ? 0 : Math.PI;
      ctx.beginPath();
      for (let n = 0; n <= 48; n++) {
        const [x, y] = point(offset + Math.PI * n / 48);
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = front ? "#4ca2ff99" : "#74baff88";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    for (let i = 19; i >= 0; i--) {
      const a = head + i * 0.063;
      const [x, y] = point(a);
      const [nextX, nextY] = point(a + 0.066);
      const ctx = Math.sin(a) > 0 ? near : far;
      const intensity = 1 - i / 20;
      ctx.globalAlpha = intensity;
      ctx.lineWidth = 1 + intensity * 2.3;
      ctx.strokeStyle = i < 4 ? "#d5ffff" : "#36afff";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nextX, nextY);
      ctx.stroke();
      ctx.lineWidth = intensity * 11;
      ctx.strokeStyle = "#1488ff38";
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    const [x, y] = point(head);
    const ctx = Math.sin(head) > 0 ? near : far;
    flare(ctx, x, y, 33, "#257fff");
    flare(ctx, x, y, 15, "#6cffff");
    star(ctx, x, y, 12 + 2 * Math.cos(4 * time));

    if (elapsed < 1.12) {
      // A radial shower of sparks is emitted by each flip.
      const t = elapsed / 1.12;
      for (let i = 0; i < 44; i++) {
        const a = i * 2.39996;
        const r = 85 + (185 + (i % 8) * 15) * (1 - (1 - t) ** 3);
        const x = r * Math.cos(a);
        const y = r * Math.sin(a) + 40 * t * t;
        far.globalAlpha = (1 - t) ** 0.8;
        far.strokeStyle = i % 2 ? "#75ceff" : "#e2faff";
        far.lineWidth = 1.6;
        far.beginPath();
        far.moveTo(x, y);
        far.lineTo(x * (0.82 + 0.18 * t), y * (0.82 + 0.18 * t));
        far.stroke();
        if (i % 4 === 0) star(far, x, y, 6 * (1 - t));
      }
      far.globalAlpha = 1;
    }
  };

  const sizing = new ResizeObserver(resize);
  sizing.observe(stage);
  let visible = false;
  let paused = false;
  const update = () => {
    if (visible && !paused && !document.hidden) gsap.ticker.add(draw);
    else gsap.ticker.remove(draw);
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    stage.classList.toggle("off-screen", !visible);
    update();
  });
  document.addEventListener("visibilitychange", update);
  resize();
  observer.observe(stage);
  return {
    burst() { if (!paused) burstTime = time; },
    pause(value: boolean) { paused = value; update(); },
    stop() {
      document.removeEventListener("visibilitychange", update);
      observer.disconnect();
      sizing.disconnect();
      gsap.ticker.remove(draw);
      stage.classList.remove("off-screen");
      for (const ctx of layers) ctx.clearRect(-400, -400, 800, 800);
    },
  };
}
