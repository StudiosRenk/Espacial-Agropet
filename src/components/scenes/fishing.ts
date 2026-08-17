import { clamp, palette, rand, type Pointer, type Scene, type SceneFactory } from "./types";

/**
 * Pesca — linha na água, com boia que o visitante pode arrastar.
 *
 * A linha é uma corda de Verlet: pontos livres, gravidade e uma restrição de
 * distância resolvida algumas vezes por quadro. É o jeito mais simples de ter
 * um fio que balança e chicoteia sem parecer animação de sprite.
 *
 * A boia ganha empuxo quando afunda, então quica na superfície até se acalmar.
 * Se ficar parada tempo suficiente, um peixe morde e puxa — e o fio inteiro
 * responde, porque quem puxa é a física, não um keyframe.
 */

type Point = { x: number; y: number; px: number; py: number };
type Fish = { x: number; y: number; vx: number; depth: number; size: number };
type Ripple = { x: number; r: number; life: number };

const SEGMENTS = 20;

export const createFishing: SceneFactory = (width, height) => {
  let w = width;
  let h = height;
  let time = 0;
  let dragging = false;
  let idle = 0;
  let biteTimer = 0;

  let rope: Point[] = [];
  const fishes: Fish[] = [];
  const ripples: Ripple[] = [];

  const waterLevel = () => h * 0.58;
  const anchor = () => ({ x: w * 0.82, y: -6 });
  const segmentLength = () => (h * 0.72) / SEGMENTS;

  const build = () => {
    const a = anchor();
    rope = [];
    for (let i = 0; i < SEGMENTS; i++) {
      const x = a.x - i * 2;
      const y = a.y + i * segmentLength();
      rope.push({ x, y, px: x, py: y });
    }

    fishes.length = 0;
    const count = clamp(Math.round(w / 150), 2, 6);
    for (let i = 0; i < count; i++) {
      fishes.push({
        x: rand(0, 1) * w,
        y: waterLevel() + rand(30, Math.max(40, h * 0.32)),
        vx: rand(-46, 46) || 30,
        depth: rand(0.5, 1),
        size: rand(10, 17),
      });
    }
  };

  build();

  const splash = (x: number) => {
    ripples.push({ x, r: 4, life: 1 });
    if (ripples.length > 8) ripples.shift();
  };

  const scene: Scene = {
    resize(nextWidth, nextHeight) {
      w = nextWidth;
      h = nextHeight;
      build();
    },

    tap(x, y) {
      const bob = rope[rope.length - 1];
      if (Math.hypot(bob.x - x, bob.y - y) < 46) {
        dragging = true;
        return;
      }
      splash(x);
      // dá um puxão lateral na linha, como quem joga o anzol
      bob.px = bob.x - (x - bob.x) * 0.12;
      bob.py = bob.y - (y - bob.y) * 0.12;
    },

    update(dt: number, pointer: Pointer) {
      time += dt;
      const level = waterLevel();
      const a = anchor();
      const length = segmentLength();

      if (!pointer.down) dragging = false;

      // integração
      for (let i = 0; i < rope.length; i++) {
        const point = rope[i];
        const vx = (point.x - point.px) * 0.99;
        const vy = (point.y - point.py) * 0.99;
        point.px = point.x;
        point.py = point.y;
        point.x += vx;
        point.y += vy + 1200 * dt * dt;

        // resistência e empuxo dentro da água
        if (point.y > level) {
          const submerged = clamp((point.y - level) / 26, 0, 1);
          point.x -= vx * 0.35 * submerged;
          point.y -= vy * 0.45 * submerged;
          point.y -= submerged * (i === rope.length - 1 ? 1.35 : 0.5);
        }
      }

      // restrições
      const bob = rope[rope.length - 1];
      if (dragging && pointer.inside) {
        bob.x = pointer.x;
        bob.y = pointer.y;
        bob.px = pointer.x;
        bob.py = pointer.y;
        idle = 0;
        biteTimer = 0;
      }

      for (let pass = 0; pass < 6; pass++) {
        rope[0].x = a.x;
        rope[0].y = a.y;

        for (let i = 0; i < rope.length - 1; i++) {
          const p1 = rope[i];
          const p2 = rope[i + 1];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = (dist - length) / dist;
          const mx = dx * diff * 0.5;
          const my = dy * diff * 0.5;

          if (i > 0) {
            p1.x += mx;
            p1.y += my;
          }
          if (!(dragging && i + 1 === rope.length - 1)) {
            p2.x -= mx;
            p2.y -= my;
          }
        }
      }

      // a boia parada atrai peixe
      const bobSpeed = Math.hypot(bob.x - bob.px, bob.y - bob.py);
      idle = bobSpeed < 0.6 && bob.y > level - 12 ? idle + dt : 0;

      if (biteTimer > 0) {
        biteTimer -= dt;
        bob.y += 210 * dt * dt * 60; // o peixe puxa para o fundo
        if (biteTimer <= 0) splash(bob.x);
      } else if (idle > 2.6) {
        biteTimer = 0.5;
        idle = 0;
        splash(bob.x);
      }

      for (const fish of fishes) {
        fish.x += fish.vx * dt;
        if (fish.x < -40) fish.x = w + 40;
        if (fish.x > w + 40) fish.x = -40;
        fish.y += Math.sin(time * 1.2 + fish.x * 0.01) * 6 * dt;

        // curiosidade: peixe sobe um pouco quando a boia está por perto
        if (Math.abs(fish.x - bob.x) < 70 && bob.y > level) {
          fish.y += (level + 30 - fish.y) * 0.6 * dt;
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].r += 90 * dt;
        ripples[i].life -= dt * 0.9;
        if (ripples[i].life <= 0) ripples.splice(i, 1);
      }
    },

    draw(ctx: CanvasRenderingContext2D) {
      const level = waterLevel();

      // céu
      const sky = ctx.createLinearGradient(0, 0, 0, level);
      sky.addColorStop(0, "#cdeefb");
      sky.addColorStop(1, "#eaf8fd");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, level);

      // sol
      ctx.beginPath();
      ctx.arc(w * 0.16, h * 0.16, Math.min(w, h) * 0.09, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,200,20,0.5)";
      ctx.fill();

      // água
      const water = ctx.createLinearGradient(0, level, 0, h);
      water.addColorStop(0, "#2b93c4");
      water.addColorStop(1, "#0d4c72");
      ctx.fillStyle = water;
      ctx.fillRect(0, level, w, h - level);

      // peixes (atrás das ondas)
      for (const fish of fishes) {
        ctx.save();
        ctx.globalAlpha = 0.42 + fish.depth * 0.3;
        ctx.translate(fish.x, fish.y);
        if (fish.vx < 0) ctx.scale(-1, 1);
        ctx.beginPath();
        ctx.ellipse(0, 0, fish.size, fish.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#0a3a58";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-fish.size * 0.8, 0);
        ctx.lineTo(-fish.size * 1.5, -fish.size * 0.45);
        ctx.lineTo(-fish.size * 1.5, fish.size * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // ondas na superfície
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 2;
      for (let row = 0; row < 3; row++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 10) {
          const y =
            level + row * 14 + Math.sin(x * 0.03 + time * (1.4 + row * 0.3)) * (4 - row);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = 0.5 - row * 0.14;
        ctx.stroke();
      }
      ctx.restore();

      // ondas do respingo
      for (const ripple of ripples) {
        ctx.beginPath();
        ctx.ellipse(ripple.x, level + 4, ripple.r, ripple.r * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${clamp(ripple.life * 0.6, 0, 0.6)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // vara
      ctx.beginPath();
      ctx.moveTo(w + 20, -40);
      ctx.quadraticCurveTo(w * 0.93, h * 0.02, rope[0].x, rope[0].y + 4);
      ctx.strokeStyle = "#6b4426";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.stroke();

      // linha
      ctx.beginPath();
      ctx.moveTo(rope[0].x, rope[0].y);
      for (let i = 1; i < rope.length; i++) ctx.lineTo(rope[i].x, rope[i].y);
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // boia
      const bob = rope[rope.length - 1];
      ctx.save();
      ctx.translate(bob.x, bob.y);
      ctx.beginPath();
      ctx.arc(0, 0, 11, Math.PI, 0);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI);
      ctx.fillStyle = "#e0392b";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.strokeStyle = palette.space;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(0, -18);
      ctx.strokeStyle = palette.space;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    },
  };

  return scene;
};
