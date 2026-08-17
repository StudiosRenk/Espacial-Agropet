import { clamp, palette, rand, type Pointer, type Scene, type SceneFactory } from "./types";

/**
 * Farmácia veterinária — cápsulas e comprimidos em suspensão.
 *
 * Tudo flutua devagar e se afasta do cursor; quem sai da caixa é trazido de
 * volta por uma mola suave, então nada escapa nem fica preso na parede. Tocar
 * dá um empurrão radial que espalha o conjunto e ele volta a se acomodar
 * sozinho — a graça é justamente ver a bagunça se reorganizar.
 */

type Kind = "capsule" | "tablet";

type Pill = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  spin: number;
  kind: Kind;
  a: string;
  b: string;
};

const PAIRS: Array<[string, string]> = [
  [palette.flare, "#ffd98a"],
  [palette.grape, "#d9bbf0"],
  [palette.skyDeep, "#a9e2f7"],
  ["#e05252", "#ffd0d0"],
  [palette.sun, "#fff0b8"],
];

export const createPills: SceneFactory = (width, height) => {
  let w = width;
  let h = height;
  let time = 0;
  const pills: Pill[] = [];

  const spawn = () => {
    pills.length = 0;
    const count = clamp(Math.round((w * h) / 15000), 9, 20);
    for (let i = 0; i < count; i++) {
      const [a, b] = PAIRS[i % PAIRS.length];
      pills.push({
        x: rand(0.12, 0.88) * w,
        y: rand(0.12, 0.88) * h,
        vx: rand(-22, 22),
        vy: rand(-22, 22),
        r: rand(13, 22),
        rot: rand(0, Math.PI * 2),
        spin: rand(-0.9, 0.9),
        kind: i % 3 === 2 ? "tablet" : "capsule",
        a,
        b,
      });
    }
  };

  spawn();

  const scene: Scene = {
    resize(nextWidth, nextHeight) {
      w = nextWidth;
      h = nextHeight;
      spawn();
    },

    tap(x, y) {
      for (const pill of pills) {
        const dx = pill.x - x;
        const dy = pill.y - y;
        const dist = Math.hypot(dx, dy) || 1;
        const force = clamp(1 - dist / (Math.max(w, h) * 0.7), 0.1, 1) * 520;
        pill.vx += (dx / dist) * force;
        pill.vy += (dy / dist) * force;
        pill.spin += rand(-4, 4);
      }
    },

    update(dt: number, pointer: Pointer) {
      time += dt;

      for (const pill of pills) {
        // deriva lenta, para nada ficar completamente parado
        pill.vx += Math.sin(time * 0.6 + pill.y * 0.01) * 6 * dt;
        pill.vy += Math.cos(time * 0.5 + pill.x * 0.01) * 6 * dt;

        if (pointer.inside) {
          const dx = pill.x - pointer.x;
          const dy = pill.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const reach = 130;
          if (dist < reach) {
            const force = (1 - dist / reach) * 900;
            pill.vx += (dx / (dist || 1)) * force * dt;
            pill.vy += (dy / (dist || 1)) * force * dt;
          }
        }

        // mola de volta para dentro da caixa
        const margin = pill.r + 8;
        if (pill.x < margin) pill.vx += (margin - pill.x) * 9 * dt;
        if (pill.x > w - margin) pill.vx -= (pill.x - (w - margin)) * 9 * dt;
        if (pill.y < margin) pill.vy += (margin - pill.y) * 9 * dt;
        if (pill.y > h - margin) pill.vy -= (pill.y - (h - margin)) * 9 * dt;

        pill.vx *= 0.985;
        pill.vy *= 0.985;
        pill.x += pill.vx * dt;
        pill.y += pill.vy * dt;
        pill.rot += pill.spin * dt;
        pill.spin *= 0.99;
      }

      // separação simples entre pares próximos
      for (let i = 0; i < pills.length; i++) {
        for (let j = i + 1; j < pills.length; j++) {
          const a = pills[i];
          const b = pills[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const min = (a.r + b.r) * 0.95;
          const distSq = dx * dx + dy * dy;
          if (distSq > min * min || distSq === 0) continue;
          const dist = Math.sqrt(distSq);
          const push = (min - dist) / 2;
          const nx = (dx / dist) * push;
          const ny = (dy / dist) * push;
          a.x -= nx;
          a.y -= ny;
          b.x += nx;
          b.y += ny;
        }
      }
    },

    draw(ctx: CanvasRenderingContext2D) {
      const background = ctx.createLinearGradient(0, 0, w, h);
      background.addColorStop(0, "#ffffff");
      background.addColorStop(1, "#e9f3fa");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);

      // cruz veterinária ao fundo, bem apagada
      ctx.save();
      ctx.globalAlpha = 0.05;
      ctx.fillStyle = palette.grape;
      const arm = Math.min(w, h) * 0.36;
      const thick = arm * 0.34;
      ctx.translate(w / 2, h / 2);
      ctx.fillRect(-thick / 2, -arm / 2, thick, arm);
      ctx.fillRect(-arm / 2, -thick / 2, arm, thick);
      ctx.restore();

      for (const pill of pills) {
        ctx.save();
        ctx.translate(pill.x, pill.y);
        ctx.rotate(pill.rot);

        ctx.shadowColor = "rgba(42,27,74,0.18)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;

        if (pill.kind === "capsule") {
          const len = pill.r * 2.1;
          const rad = pill.r * 0.62;

          // metade de trás
          ctx.beginPath();
          ctx.roundRect(-len / 2, -rad, len, rad * 2, rad);
          ctx.fillStyle = pill.b;
          ctx.fill();

          // metade da frente, recortada na cintura da cápsula
          ctx.save();
          ctx.beginPath();
          ctx.rect(-len / 2, -rad, len / 2, rad * 2);
          ctx.clip();
          ctx.beginPath();
          ctx.roundRect(-len / 2, -rad, len, rad * 2, rad);
          ctx.fillStyle = pill.a;
          ctx.fill();
          ctx.restore();

          ctx.shadowColor = "transparent";
          ctx.beginPath();
          ctx.roundRect(-len / 2 + 3, -rad * 0.55, len * 0.32, rad * 0.4, rad * 0.2);
          ctx.fillStyle = "rgba(255,255,255,0.55)";
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, pill.r * 0.86, 0, Math.PI * 2);
          ctx.fillStyle = pill.b;
          ctx.fill();

          ctx.shadowColor = "transparent";
          ctx.beginPath();
          ctx.moveTo(-pill.r * 0.6, 0);
          ctx.lineTo(pill.r * 0.6, 0);
          ctx.lineWidth = 2;
          ctx.strokeStyle = "rgba(42,27,74,0.22)";
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(-pill.r * 0.28, -pill.r * 0.34, pill.r * 0.26, pill.r * 0.16, -0.6, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255,255,255,0.7)";
          ctx.fill();
        }

        ctx.restore();
      }
    },
  };

  return scene;
};
