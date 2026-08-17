import { clamp, palette, rand, type Pointer, type Scene, type SceneFactory } from "./types";

/**
 * Aquarismo — um aquário de verdade dentro da página.
 *
 * O cardume tem três impulsos, na ordem em que mandam: comer, fugir do dedo
 * que encosta no vidro e passear. Tocar na cena joga ração, que afunda devagar
 * e é perseguida até sumir — é essa cadeia (toque → comida → cardume vira e
 * corre) que faz a cena parecer viva em vez de decorativa.
 */

type Fish = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  /** Fase da batida da cauda, para os peixes não nadarem em sincronia. */
  phase: number;
  wander: number;
};

type Pellet = { x: number; y: number; vy: number; life: number };
type Bubble = { x: number; y: number; r: number; speed: number; drift: number };
/** Uma touceira: várias lâminas saindo do mesmo ponto da areia. */
type Blade = { h: number; w: number; lean: number; phase: number; tint: string };
type Plant = { x: number; blades: Blade[] };
type Pebble = { x: number; r: number; tone: string };

const FISH_COLORS = [palette.flare, palette.sun, "#ff7a59", palette.grapeLight, "#ffd166"];

export const createAquarium: SceneFactory = (width, height) => {
  let w = width;
  let h = height;
  let time = 0;

  const fishes: Fish[] = [];
  const pellets: Pellet[] = [];
  const bubbles: Bubble[] = [];
  const plants: Plant[] = [];
  const pebbles: Pebble[] = [];

  const sandHeight = () => h * 0.14;

  const spawn = () => {
    fishes.length = 0;
    bubbles.length = 0;
    plants.length = 0;

    const count = clamp(Math.round((w * h) / 26000), 6, 13);
    for (let i = 0; i < count; i++) {
      fishes.push({
        x: rand(0.1, 0.9) * w,
        y: rand(0.12, 0.78) * h,
        vx: rand(-40, 40),
        vy: rand(-12, 12),
        size: rand(11, 20),
        color: FISH_COLORS[i % FISH_COLORS.length],
        phase: rand(0, Math.PI * 2),
        wander: rand(0, Math.PI * 2),
      });
    }

    for (let i = 0; i < 16; i++) {
      bubbles.push({
        x: rand(0.05, 0.95) * w,
        y: rand(0, 1) * h,
        r: rand(1.5, 4),
        speed: rand(18, 46),
        drift: rand(0.4, 1.4),
      });
    }

    const tints = ["#1f7a5a", "#2f9b6d", "#146b55", "#3aa878"];
    const plantCount = clamp(Math.round(w / 130), 3, 8);
    for (let i = 0; i < plantCount; i++) {
      const blades: Blade[] = [];
      const bladeCount = Math.round(rand(3, 6));
      for (let b = 0; b < bladeCount; b++) {
        blades.push({
          h: rand(0.2, 0.55) * h,
          w: rand(9, 20),
          lean: rand(-0.5, 0.5),
          phase: rand(0, Math.PI * 2),
          tint: tints[Math.floor(rand(0, tints.length))],
        });
      }
      plants.push({ x: (i + rand(0.25, 0.75)) * (w / plantCount), blades });
    }

    pebbles.length = 0;
    for (let i = 0; i < Math.round(w / 55); i++) {
      pebbles.push({
        x: rand(0, 1) * w,
        r: rand(3, 8),
        tone: i % 2 === 0 ? "#b39a6d" : "#9c8256",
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
      // Três grãos com espalhamento leve: um pellet solitário faz o cardume
      // inteiro convergir num ponto só e a cena vira um nó.
      for (let i = 0; i < 3; i++) {
        pellets.push({
          x: x + rand(-14, 14),
          y: y + rand(-10, 10),
          vy: rand(14, 26),
          life: 9,
        });
      }
      if (pellets.length > 18) pellets.splice(0, pellets.length - 18);
    },

    update(dt: number, pointer: Pointer) {
      time += dt;
      const floor = h - sandHeight();

      for (let i = pellets.length - 1; i >= 0; i--) {
        const pellet = pellets[i];
        pellet.y += pellet.vy * dt;
        pellet.life -= dt;
        if (pellet.y > floor - 4) {
          pellet.y = floor - 4;
          pellet.life -= dt * 2; // no fundo, some mais rápido
        }
        if (pellet.life <= 0) pellets.splice(i, 1);
      }

      for (const fish of fishes) {
        let ax = 0;
        let ay = 0;

        // 1. comida — o impulso mais forte
        let nearest: Pellet | null = null;
        let nearestDist = 1e9;
        for (const pellet of pellets) {
          const d = (pellet.x - fish.x) ** 2 + (pellet.y - fish.y) ** 2;
          if (d < nearestDist) {
            nearestDist = d;
            nearest = pellet;
          }
        }

        if (nearest) {
          const dist = Math.sqrt(nearestDist) || 1;
          ax += ((nearest.x - fish.x) / dist) * 230;
          ay += ((nearest.y - fish.y) / dist) * 230;
          if (dist < fish.size * 0.9) {
            nearest.life = 0; // comeu
          }
        } else {
          // 2. passeio: ângulo que gira devagar, sem sobressalto
          fish.wander += rand(-1, 1) * dt * 2.4;
          ax += Math.cos(fish.wander) * 26;
          ay += Math.sin(fish.wander) * 14;
        }

        // 3. dedo no vidro
        if (pointer.inside) {
          const dx = fish.x - pointer.x;
          const dy = fish.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110) {
            const force = (1 - dist / 110) * 420;
            ax += (dx / (dist || 1)) * force;
            ay += (dy / (dist || 1)) * force;
          }
        }

        // paredes: empurrão progressivo, não quique
        const margin = 26;
        if (fish.x < margin) ax += (margin - fish.x) * 6;
        if (fish.x > w - margin) ax -= (fish.x - (w - margin)) * 6;
        if (fish.y < margin) ay += (margin - fish.y) * 6;
        if (fish.y > floor - margin) ay -= (fish.y - (floor - margin)) * 6;

        // arrasto da água: sem ele o peixe acelera para sempre
        fish.vx = (fish.vx + ax * dt) * 0.99;
        fish.vy = (fish.vy + ay * dt) * 0.99;

        const speed = Math.hypot(fish.vx, fish.vy);
        const maxSpeed = nearest ? 165 : 78;
        if (speed > maxSpeed) {
          fish.vx = (fish.vx / speed) * maxSpeed;
          fish.vy = (fish.vy / speed) * maxSpeed;
        }

        fish.x += fish.vx * dt;
        fish.y += fish.vy * dt;
        fish.phase += dt * (4 + speed * 0.05);
      }

      for (const bubble of bubbles) {
        bubble.y -= bubble.speed * dt;
        bubble.x += Math.sin(time * bubble.drift + bubble.y * 0.03) * 12 * dt;
        if (bubble.y < -8) {
          bubble.y = h + rand(0, 40);
          bubble.x = rand(0.05, 0.95) * w;
        }
      }
    },

    draw(ctx: CanvasRenderingContext2D) {
      const floor = h - sandHeight();

      // água
      const water = ctx.createLinearGradient(0, 0, 0, h);
      water.addColorStop(0, "#2aa3d4");
      water.addColorStop(0.55, "#12719f");
      water.addColorStop(1, "#0b4a6d");
      ctx.fillStyle = water;
      ctx.fillRect(0, 0, w, h);

      // luz da superfície: faixas que ondulam devagar
      ctx.save();
      ctx.globalAlpha = 0.13;
      ctx.strokeStyle = "#eaffff";
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const y =
            18 +
            i * 16 +
            Math.sin(x * 0.012 + time * 0.9 + i) * 7 +
            Math.sin(x * 0.03 - time * 0.6) * 3;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      /*
        Plantas: cada touceira é um leque de lâminas que saem do mesmo ponto da
        areia, cada uma com altura, inclinação e fase próprias. A ponta é fina
        e a base larga — folha, não palito.
      */
      for (const plant of plants) {
        for (const blade of plant.blades) {
          const sway = Math.sin(time * 1.05 + blade.phase) * 14;
          const tipX = plant.x + blade.lean * blade.h * 0.45 + sway;
          const tipY = floor + 4 - blade.h;
          const midX = plant.x + blade.lean * blade.h * 0.15 + sway * 0.35;
          const midY = floor - blade.h * 0.5;

          ctx.beginPath();
          ctx.moveTo(plant.x - blade.w / 2, floor + 6);
          ctx.quadraticCurveTo(midX - blade.w * 0.35, midY, tipX, tipY);
          ctx.quadraticCurveTo(midX + blade.w * 0.35, midY, plant.x + blade.w / 2, floor + 6);
          ctx.closePath();
          ctx.fillStyle = blade.tint;
          ctx.globalAlpha = 0.92;
          ctx.fill();

          // nervura central, para a folha não ficar chapada
          ctx.beginPath();
          ctx.moveTo(plant.x, floor + 6);
          ctx.quadraticCurveTo(midX, midY, tipX, tipY);
          ctx.strokeStyle = "rgba(255,255,255,0.14)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // areia
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, floor + 6);
      for (let x = 0; x <= w; x += 16) {
        ctx.lineTo(x, floor + 6 + Math.sin(x * 0.05) * 4 + Math.sin(x * 0.013) * 5);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      const sand = ctx.createLinearGradient(0, floor, 0, h);
      sand.addColorStop(0, "#e6d3a8");
      sand.addColorStop(1, "#c9ae7c");
      ctx.fillStyle = sand;
      ctx.fill();

      // pedrinhas sobre a areia
      for (const pebble of pebbles) {
        const y = floor + 10 + Math.sin(pebble.x * 0.05) * 4 + pebble.r * 0.4;
        ctx.beginPath();
        ctx.ellipse(pebble.x, y, pebble.r, pebble.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fillStyle = pebble.tone;
        ctx.fill();
      }

      // ração
      for (const pellet of pellets) {
        ctx.globalAlpha = clamp(pellet.life / 2, 0, 1);
        ctx.fillStyle = "#e8a33d";
        ctx.beginPath();
        ctx.arc(pellet.x, pellet.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // peixes
      for (const fish of fishes) {
        const angle = Math.atan2(fish.vy, fish.vx);
        const facingLeft = Math.abs(angle) > Math.PI / 2;

        ctx.save();
        ctx.translate(fish.x, fish.y);
        ctx.rotate(facingLeft ? angle + Math.PI : angle);
        if (facingLeft) ctx.scale(1, -1);

        const s = fish.size;
        const tail = Math.sin(fish.phase) * 0.55;

        // cauda
        ctx.beginPath();
        ctx.moveTo(-s * 0.62, 0);
        ctx.lineTo(-s * 1.25, -s * 0.42 + tail * s * 0.3);
        ctx.lineTo(-s * 1.25, s * 0.42 + tail * s * 0.3);
        ctx.closePath();
        ctx.fillStyle = fish.color;
        ctx.globalAlpha = 0.85;
        ctx.fill();

        // corpo
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.55, 0, 0, Math.PI * 2);
        ctx.fillStyle = fish.color;
        ctx.fill();

        // barriga clara
        ctx.beginPath();
        ctx.ellipse(s * 0.05, s * 0.18, s * 0.72, s * 0.28, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fill();

        // olho
        ctx.beginPath();
        ctx.arc(s * 0.48, -s * 0.12, s * 0.13, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(s * 0.52, -s * 0.12, s * 0.06, 0, Math.PI * 2);
        ctx.fillStyle = palette.space;
        ctx.fill();

        ctx.restore();
      }

      // bolhas
      for (const bubble of bubbles) {
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.fill();
      }
    },
  };

  return scene;
};
