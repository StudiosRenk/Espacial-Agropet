import { clamp, palette, rand, type Pointer, type Scene, type SceneFactory } from "./types";

/**
 * Pet shop — ração caindo na tigela.
 *
 * Física de verdade, só que barata: gravidade, colisão círculo-círculo
 * resolvida por deslocamento posicional (duas passadas por quadro) e uma
 * tigela modelada como arco de circunferência. Com ~70 grãos, o par a par sai
 * por menos de 5 mil testes por quadro — nada perto do custo de um layout.
 *
 * O cursor empurra os grãos como uma mão passando por cima; tocar despeja mais
 * um punhado. Quando a tigela transborda, os grãos mais antigos somem por
 * baixo, então a cena nunca engorda sem limite.
 */

type Grain = {
  x: number;
  y: number;
  px: number;
  py: number;
  r: number;
  rot: number;
  tone: string;
};

const TONES = ["#b9752f", "#a2601f", "#cf8b3c", "#8f5218", "#c47f33"];
const MAX_GRAINS = 74;

export const createKibble: SceneFactory = (width, height) => {
  let w = width;
  let h = height;
  const grains: Grain[] = [];

  // tigela: arco de circunferência com o centro acima da base
  let bowlX = w / 2;
  let bowlY = h * 0.42;
  let bowlR = Math.min(w * 0.42, h * 0.62);

  const layout = () => {
    bowlX = w / 2;
    bowlR = Math.min(w * 0.4, h * 0.56);
    bowlY = h * 0.9 - bowlR;
  };

  /*
    O espalhamento vertical é grande de propósito. Em Verlet, dois grãos que
    nascem sobrepostos são separados por deslocamento de posição — e esse
    deslocamento vira velocidade no quadro seguinte. Um punhado nascendo no
    mesmo ponto explodiria para fora da tela em vez de cair na tigela.
  */
  const pour = (x: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const r = rand(6, 11);
      const gx = clamp(x + rand(-70, 70), r, w - r);
      const gy = -rand(20, 60) - i * 26;
      grains.push({
        x: gx,
        y: gy,
        px: gx - rand(-0.6, 0.6),
        py: gy - rand(1, 3),
        r,
        rot: rand(0, Math.PI),
        tone: TONES[Math.floor(rand(0, TONES.length))],
      });
    }
    if (grains.length > MAX_GRAINS) grains.splice(0, grains.length - MAX_GRAINS);
  };

  layout();
  pour(w / 2, 26);

  const scene: Scene = {
    resize(nextWidth, nextHeight) {
      w = nextWidth;
      h = nextHeight;
      layout();
      grains.length = 0;
      pour(w / 2, 22);
    },

    tap(x) {
      pour(x, 7);
    },

    update(dt: number, pointer: Pointer) {

      // Verlet: a velocidade está implícita na diferença entre as duas últimas
      // posições, o que torna a resolução de colisão estável sem impulso.
      const gravity = 1500;
      for (const grain of grains) {
        const vx = (grain.x - grain.px) * 0.985;
        const vy = (grain.y - grain.py) * 0.985;
        grain.px = grain.x;
        grain.py = grain.y;
        grain.x += vx;
        grain.y += vy + gravity * dt * dt;
        grain.rot += vx * 0.02;

        if (pointer.inside) {
          const dx = grain.x - pointer.x;
          const dy = grain.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const reach = 78;
          if (dist < reach) {
            const force = (1 - dist / reach) * 3.2;
            grain.x += (dx / (dist || 1)) * force;
            grain.y += (dy / (dist || 1)) * force;
          }
        }
      }

      for (let pass = 0; pass < 2; pass++) {
        // grão contra grão
        for (let i = 0; i < grains.length; i++) {
          const a = grains[i];
          for (let j = i + 1; j < grains.length; j++) {
            const b = grains[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const min = a.r + b.r;
            const distSq = dx * dx + dy * dy;
            if (distSq > min * min || distSq === 0) continue;
            const dist = Math.sqrt(distSq);
            // Teto no empurrão: sem ele, uma sobreposição grande vira um
            // impulso grande no próximo quadro e a pilha explode.
            const push = Math.min((min - dist) / 2, 2.5);
            const nx = (dx / dist) * push;
            const ny = (dy / dist) * push;
            a.x -= nx;
            a.y -= ny;
            b.x += nx;
            b.y += ny;
          }
        }

        // grão contra tigela e paredes
        for (const grain of grains) {
          const dx = grain.x - bowlX;
          const dy = grain.y - bowlY;
          const dist = Math.hypot(dx, dy);
          const limit = bowlR - grain.r;
          // só prende quem já entrou na tigela (abaixo do centro do arco)
          if (dist > limit && grain.y > bowlY) {
            grain.x = bowlX + (dx / dist) * limit;
            grain.y = bowlY + (dy / dist) * limit;
          }
          grain.x = clamp(grain.x, grain.r, w - grain.r);
          // chão, para o grão que erra a tigela não sumir por baixo
          const floor = h - 6 - grain.r;
          if (grain.y > floor) grain.y = floor;
        }
      }

      // transbordou: os mais antigos escoam
      if (grains.length > MAX_GRAINS) grains.splice(0, grains.length - MAX_GRAINS);

    },

    draw(ctx: CanvasRenderingContext2D) {
      const background = ctx.createLinearGradient(0, 0, 0, h);
      background.addColorStop(0, "#fdf6ea");
      background.addColorStop(1, "#f3e2c9");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);

      // sombra da tigela no chão
      ctx.beginPath();
      ctx.ellipse(bowlX, bowlY + bowlR + 6, bowlR * 0.92, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(90,60,20,0.12)";
      ctx.fill();

      // interior da tigela (atrás dos grãos)
      ctx.save();
      ctx.beginPath();
      ctx.arc(bowlX, bowlY, bowlR, 0, Math.PI);
      ctx.closePath();
      const inner = ctx.createLinearGradient(0, bowlY, 0, bowlY + bowlR);
      inner.addColorStop(0, "#1f7fb8");
      inner.addColorStop(1, "#12547d");
      ctx.fillStyle = inner;
      ctx.fill();
      ctx.restore();

      for (const grain of grains) {
        ctx.save();
        ctx.translate(grain.x, grain.y);
        ctx.rotate(grain.rot);
        ctx.beginPath();
        // grão de ração: círculo levemente achatado, com um sulco
        ctx.ellipse(0, 0, grain.r, grain.r * 0.84, 0, 0, Math.PI * 2);
        ctx.fillStyle = grain.tone;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-grain.r * 0.25, -grain.r * 0.28, grain.r * 0.3, grain.r * 0.2, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fill();
        ctx.restore();
      }

      // borda da tigela por cima, para os grãos ficarem "dentro"
      ctx.beginPath();
      ctx.arc(bowlX, bowlY, bowlR, 0, Math.PI);
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#2596cf";
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(bowlX, bowlY, bowlR, 12, 0, 0, Math.PI * 2);
      ctx.lineWidth = 9;
      ctx.strokeStyle = "#37a9e0";
      ctx.stroke();

      // patinha estampada na frente da tigela
      const pawY = bowlY + bowlR * 0.52;
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.beginPath();
      ctx.ellipse(bowlX, pawY + 10, 13, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(bowlX - 14 + i * 14, pawY - 8, 5, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = palette.space;
      ctx.globalAlpha = 0.06;
      ctx.fillRect(0, h - 3, w, 3);
      ctx.globalAlpha = 1;
    },
  };

  return scene;
};
