import { clamp, palette, rand, type Pointer, type Scene, type SceneFactory } from "./types";

/**
 * Banho e tosa — banheira de espuma.
 *
 * As bolhas sobem sozinhas e desviam do cursor como bolha de sabão de verdade
 * (empurrada pelo ar da mão que passa perto). Tocar estoura a bolha mais
 * próxima num respingo de gotas. A espuma da base é redesenhada a cada quadro
 * com fase própria, então nunca fica parecendo um carimbo.
 */

type Bubble = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  wobble: number;
  hue: number;
};

type Drop = { x: number; y: number; vx: number; vy: number; life: number; r: number };

export const createBubbles: SceneFactory = (width, height) => {
  let w = width;
  let h = height;
  let time = 0;

  const bubbles: Bubble[] = [];
  const drops: Drop[] = [];

  const makeBubble = (fromBottom: boolean): Bubble => ({
    x: rand(0.05, 0.95) * w,
    y: fromBottom ? h + rand(10, 90) : rand(0, 1) * h,
    r: rand(9, 30),
    vx: rand(-8, 8),
    vy: -rand(16, 42),
    wobble: rand(0, Math.PI * 2),
    hue: rand(0, 1),
  });

  const spawn = () => {
    bubbles.length = 0;
    const count = clamp(Math.round((w * h) / 14000), 10, 26);
    for (let i = 0; i < count; i++) bubbles.push(makeBubble(false));
  };

  spawn();

  const burst = (x: number, y: number, r: number) => {
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + rand(-0.2, 0.2);
      const speed = rand(60, 170);
      drops.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: rand(0.5, 0.9),
        r: clamp(r * rand(0.08, 0.2), 1.5, 5),
      });
    }
  };

  const scene: Scene = {
    resize(nextWidth, nextHeight) {
      w = nextWidth;
      h = nextHeight;
      spawn();
    },

    tap(x, y) {
      let hit = -1;
      let best = 1e9;
      for (let i = 0; i < bubbles.length; i++) {
        const d = Math.hypot(bubbles[i].x - x, bubbles[i].y - y);
        if (d < bubbles[i].r + 26 && d < best) {
          best = d;
          hit = i;
        }
      }

      if (hit >= 0) {
        burst(bubbles[hit].x, bubbles[hit].y, bubbles[hit].r);
        bubbles[hit] = makeBubble(true);
      } else {
        // Tocou no vazio: sopra um punhado de bolhas novas dali
        for (let i = 0; i < 4; i++) {
          const bubble = makeBubble(true);
          bubble.x = x + rand(-30, 30);
          bubble.y = y + rand(-10, 30);
          bubble.r = rand(7, 18);
          bubbles.push(bubble);
        }
        if (bubbles.length > 40) bubbles.splice(0, bubbles.length - 40);
      }
    },

    update(dt: number, pointer: Pointer) {
      time += dt;

      for (const bubble of bubbles) {
        bubble.wobble += dt * 1.6;
        bubble.x += (bubble.vx + Math.sin(bubble.wobble) * 14) * dt;
        bubble.y += bubble.vy * dt;

        // bolha maior sobe mais devagar, como no mundo real
        bubble.vy += (-26 + bubble.r * 0.35 - bubble.vy) * dt * 0.6;

        if (pointer.inside) {
          const dx = bubble.x - pointer.x;
          const dy = bubble.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const reach = 120;
          if (dist < reach) {
            const force = (1 - dist / reach) * 260;
            bubble.x += (dx / (dist || 1)) * force * dt;
            bubble.y += (dy / (dist || 1)) * force * dt;
          }
        }

        if (bubble.y < -bubble.r * 2 || bubble.x < -60 || bubble.x > w + 60) {
          Object.assign(bubble, makeBubble(true));
        }
      }

      for (let i = drops.length - 1; i >= 0; i--) {
        const drop = drops[i];
        drop.vy += 520 * dt;
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
        drop.life -= dt;
        if (drop.life <= 0) drops.splice(i, 1);
      }
    },

    draw(ctx: CanvasRenderingContext2D) {
      const background = ctx.createLinearGradient(0, 0, 0, h);
      background.addColorStop(0, "#cfeefb");
      background.addColorStop(1, "#8fd6ef");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);

      // água na base
      const level = h * 0.82;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, level);
      for (let x = 0; x <= w; x += 10) {
        ctx.lineTo(x, level + Math.sin(x * 0.02 + time * 1.4) * 5);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fill();

      for (const bubble of bubbles) {
        const { x, y, r } = bubble;

        // filme de sabão: leve iridescência puxando ao lilás/amarelo da marca
        const shell = ctx.createRadialGradient(
          x - r * 0.35,
          y - r * 0.4,
          r * 0.1,
          x,
          y,
          r,
        );
        shell.addColorStop(0, "rgba(255,255,255,0.9)");
        shell.addColorStop(0.45, `rgba(255,255,255,0.12)`);
        shell.addColorStop(
          0.82,
          bubble.hue > 0.5 ? "rgba(154,95,200,0.22)" : "rgba(255,200,20,0.2)",
        );
        shell.addColorStop(1, "rgba(255,255,255,0.42)");

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = shell;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // brilho especular
        ctx.beginPath();
        ctx.ellipse(x - r * 0.34, y - r * 0.4, r * 0.22, r * 0.14, -0.6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.fill();
      }

      for (const drop of drops) {
        ctx.globalAlpha = clamp(drop.life * 1.6, 0, 1);
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // espuma: três fileiras de círculos com fases diferentes
      ctx.fillStyle = "#ffffff";
      for (let row = 0; row < 3; row++) {
        const baseY = h - 6 - row * 12;
        const radius = 26 - row * 5;
        for (let x = -20; x < w + 40; x += radius * 1.15) {
          const offset = Math.sin(x * 0.03 + time * (0.5 + row * 0.2) + row) * 5;
          ctx.beginPath();
          ctx.arc(x, baseY + offset, radius, 0, Math.PI * 2);
          ctx.globalAlpha = row === 0 ? 1 : 0.85;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = palette.white;
      ctx.fillRect(0, h - 10, w, 10);
    },
  };

  return scene;
};
