import { clamp, palette, rand, type Pointer, type Scene, type SceneFactory } from "./types";

/**
 * Aves e agropecuária — bando no céu.
 *
 * Boids clássico: separação, alinhamento e coesão, mais uma quarta regra —
 * fugir do cursor. São as três primeiras que fazem o bando parecer um bando
 * (vira junto, abre e fecha) em vez de um punhado de pontos independentes.
 *
 * Tocar espanta o grupo a partir daquele ponto e derruba algumas penas.
 */

type Bird = { x: number; y: number; vx: number; vy: number; size: number; flap: number };
type Feather = { x: number; y: number; vx: number; vy: number; rot: number; life: number };
type Cloud = { x: number; y: number; scale: number; speed: number };

export const createBirds: SceneFactory = (width, height) => {
  let w = width;
  let h = height;
  let time = 0;

  const birds: Bird[] = [];
  const feathers: Feather[] = [];
  const clouds: Cloud[] = [];

  const spawn = () => {
    birds.length = 0;
    clouds.length = 0;

    const count = clamp(Math.round((w * h) / 12000), 10, 26);
    for (let i = 0; i < count; i++) {
      birds.push({
        x: rand(0.1, 0.9) * w,
        y: rand(0.12, 0.8) * h,
        vx: rand(30, 80),
        vy: rand(-16, 16),
        size: rand(7, 13),
        flap: rand(0, Math.PI * 2),
      });
    }

    for (let i = 0; i < 4; i++) {
      clouds.push({
        x: rand(0, 1) * w,
        y: rand(0.08, 0.62) * h,
        scale: rand(0.55, 1.25),
        speed: rand(4, 11),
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
      for (const bird of birds) {
        const dx = bird.x - x;
        const dy = bird.y - y;
        const dist = Math.hypot(dx, dy) || 1;
        const force = clamp(1 - dist / (Math.max(w, h) * 0.6), 0, 1) * 320;
        bird.vx += (dx / dist) * force;
        bird.vy += (dy / dist) * force;
      }

      for (let i = 0; i < 5; i++) {
        feathers.push({
          x: x + rand(-30, 30),
          y: y + rand(-20, 20),
          vx: rand(-26, 26),
          vy: rand(10, 34),
          rot: rand(0, Math.PI * 2),
          life: rand(1.6, 2.8),
        });
      }
      if (feathers.length > 24) feathers.splice(0, feathers.length - 24);
    },

    update(dt: number, pointer: Pointer) {
      time += dt;

      for (const cloud of clouds) {
        cloud.x += cloud.speed * dt;
        if (cloud.x > w + 120 * cloud.scale) cloud.x = -120 * cloud.scale;
      }

      for (const bird of birds) {
        let sepX = 0;
        let sepY = 0;
        let alignX = 0;
        let alignY = 0;
        let cohX = 0;
        let cohY = 0;
        let neighbours = 0;

        for (const other of birds) {
          if (other === bird) continue;
          const dx = other.x - bird.x;
          const dy = other.y - bird.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 120 * 120 || distSq === 0) continue;

          const dist = Math.sqrt(distSq);
          neighbours++;
          alignX += other.vx;
          alignY += other.vy;
          cohX += other.x;
          cohY += other.y;

          if (dist < 34) {
            sepX -= (dx / dist) * (34 - dist);
            sepY -= (dy / dist) * (34 - dist);
          }
        }

        let ax = sepX * 5.5;
        let ay = sepY * 5.5;

        if (neighbours > 0) {
          ax += (alignX / neighbours - bird.vx) * 1.1;
          ay += (alignY / neighbours - bird.vy) * 1.1;
          ax += (cohX / neighbours - bird.x) * 0.5;
          ay += (cohY / neighbours - bird.y) * 0.5;
        }

        if (pointer.inside) {
          const dx = bird.x - pointer.x;
          const dy = bird.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const reach = 150;
          if (dist < reach) {
            const force = (1 - dist / reach) * 900;
            ax += (dx / (dist || 1)) * force;
            ay += (dy / (dist || 1)) * force;
          }
        }

        // o bando prefere a faixa central do céu
        ay += (h * 0.45 - bird.y) * 0.6;
        if (bird.x < 40) ax += (40 - bird.x) * 5;
        if (bird.x > w - 40) ax -= (bird.x - (w - 40)) * 5;

        bird.vx += ax * dt;
        bird.vy += ay * dt;

        const speed = Math.hypot(bird.vx, bird.vy);
        const min = 45;
        const max = 190;
        if (speed > max) {
          bird.vx = (bird.vx / speed) * max;
          bird.vy = (bird.vy / speed) * max;
        } else if (speed < min) {
          const scale = min / (speed || 1);
          bird.vx *= scale;
          bird.vy *= scale;
        }

        bird.x += bird.vx * dt;
        bird.y += bird.vy * dt;
        bird.flap += dt * (7 + speed * 0.03);
      }

      for (let i = feathers.length - 1; i >= 0; i--) {
        const feather = feathers[i];
        feather.vx += Math.sin(time * 2 + feather.y * 0.05) * 22 * dt;
        feather.vy += (36 - feather.vy) * dt;
        feather.x += feather.vx * dt;
        feather.y += feather.vy * dt;
        feather.rot += dt * 1.6;
        feather.life -= dt;
        if (feather.life <= 0 || feather.y > h + 20) feathers.splice(i, 1);
      }
    },

    draw(ctx: CanvasRenderingContext2D) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#8fd3ee");
      sky.addColorStop(0.65, "#c8ecf9");
      sky.addColorStop(1, "#f2fbfe");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // sol
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.2, Math.min(w, h) * 0.1, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,200,20,0.42)";
      ctx.fill();

      // nuvens
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (const cloud of clouds) {
        const s = cloud.scale;
        ctx.beginPath();
        ctx.arc(cloud.x, cloud.y, 26 * s, 0, Math.PI * 2);
        ctx.arc(cloud.x + 26 * s, cloud.y + 6 * s, 20 * s, 0, Math.PI * 2);
        ctx.arc(cloud.x - 26 * s, cloud.y + 8 * s, 17 * s, 0, Math.PI * 2);
        ctx.arc(cloud.x + 6 * s, cloud.y - 16 * s, 18 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // pássaros
      for (const bird of birds) {
        const angle = Math.atan2(bird.vy, bird.vx);
        const beat = Math.sin(bird.flap);
        const s = bird.size;

        ctx.save();
        ctx.translate(bird.x, bird.y);
        ctx.rotate(angle);

        ctx.strokeStyle = palette.space;
        ctx.lineWidth = Math.max(1.6, s * 0.18);
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(-s * 0.9, beat * s * 0.5);
        ctx.quadraticCurveTo(-s * 0.2, -beat * s * 0.75, s * 0.15, 0);
        ctx.quadraticCurveTo(-s * 0.2, beat * s * 0.75 + 0.1, -s * 0.9, -beat * s * 0.5);
        ctx.stroke();

        // corpo curto, só para o bicho ter massa
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.34, s * 0.19, 0, 0, Math.PI * 2);
        ctx.fillStyle = palette.space;
        ctx.fill();

        ctx.restore();
      }

      // penas
      for (const feather of feathers) {
        ctx.save();
        ctx.translate(feather.x, feather.y);
        ctx.rotate(feather.rot);
        ctx.globalAlpha = clamp(feather.life / 1.4, 0, 1);
        ctx.beginPath();
        ctx.ellipse(0, 0, 3, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = palette.sun;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 8);
        ctx.strokeStyle = "rgba(42,27,74,0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };

  return scene;
};
