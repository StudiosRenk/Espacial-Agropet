import { clamp, damp, palette, type Pointer, type Scene, type SceneFactory } from "./types";

/**
 * Clínica veterinária — monitor cardíaco.
 *
 * O traçado é um buffer circular de amostras: a cada quadro entram pontos
 * novos pela direita e o desenho inteiro anda para a esquerda, que é como um
 * monitor de verdade funciona — nada de "linha que reinicia".
 *
 * A frequência responde ao cursor: quanto mais perto do centro do peito, mais
 * rápido o coração bate (o BPM no canto acompanha). Tocar dispara uma sístole
 * extra e um anel de pulso.
 */

type Ring = { r: number; life: number };

const BASE_BPM = 74;
/** Amostras escritas por segundo — define quantos batimentos cabem na tela. */
const SWEEP_RATE = 150;

export const createHeartbeat: SceneFactory = (width, height) => {
  let w = width;
  let h = height;
  let samples: number[] = [];
  let cursorSample = 0;
  let beatPhase = 0;
  let bpm = BASE_BPM;
  let displayBpm = BASE_BPM;
  let pulse = 0;
  let sweep = 0;
  const rings: Ring[] = [];

  const resample = () => {
    // Uma amostra a cada 2px de largura: detalhe suficiente e barato de varrer.
    const count = Math.max(60, Math.round(w / 2));
    samples = new Array(count).fill(0);
    cursorSample = 0;
  };

  resample();

  /** Forma de onda de um ciclo cardíaco: P, complexo QRS e T. */
  const wave = (t: number) => {
    if (t < 0.12) return Math.sin((t / 0.12) * Math.PI) * 0.12; // P
    if (t < 0.18) return 0;
    if (t < 0.21) return -((t - 0.18) / 0.03) * 0.22; // Q
    if (t < 0.25) return -0.22 + ((t - 0.21) / 0.04) * 1.32; // R (subida)
    if (t < 0.29) return 1.1 - ((t - 0.25) / 0.04) * 1.55; // S (descida)
    if (t < 0.34) return -0.45 + ((t - 0.29) / 0.05) * 0.45;
    if (t < 0.55) return 0;
    if (t < 0.75) return Math.sin(((t - 0.55) / 0.2) * Math.PI) * 0.24; // T
    return 0;
  };

  const scene: Scene = {
    resize(nextWidth, nextHeight) {
      w = nextWidth;
      h = nextHeight;
      resample();
    },

    tap() {
      // batida extra: joga a fase para o início do QRS
      beatPhase = 0.18;
      pulse = 1;
      rings.push({ r: 0, life: 1 });
    },

    update(dt: number, pointer: Pointer) {
      // proximidade do centro acelera o ritmo
      let excitement = 0;
      if (pointer.inside) {
        const dx = (pointer.x - w / 2) / (w / 2);
        const dy = (pointer.y - h / 2) / (h / 2);
        excitement = clamp(1 - Math.hypot(dx, dy), 0, 1);
      }
      bpm = damp(bpm, BASE_BPM + excitement * 58, 2.2, dt);
      displayBpm = damp(displayBpm, bpm, 3, dt);

      const previousPhase = beatPhase;
      beatPhase += (bpm / 60) * dt;
      if (beatPhase >= 1) {
        beatPhase -= 1;
        rings.push({ r: 0, life: 1 });
      }

      // pulso visual dispara na subida do R
      if (previousPhase < 0.24 && beatPhase >= 0.24) pulse = 1;
      pulse = damp(pulse, 0, 4.5, dt);

      /*
        Varredura em amostras por SEGUNDO, com acumulador para a parte
        fracionária. Assim a densidade do traçado não depende da taxa de
        quadros — e o número de batimentos visíveis na tela é uma escolha de
        projeto (≈3), não um efeito colateral do monitor de quem abriu.
      */
      sweep += SWEEP_RATE * dt;
      const steps = Math.floor(sweep);
      sweep -= steps;

      for (let i = 0; i < steps; i++) {
        const phase = (beatPhase + (i / Math.max(steps, 1)) * (bpm / 60) * dt) % 1;
        samples[cursorSample] = wave(phase);
        cursorSample = (cursorSample + 1) % samples.length;
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        rings[i].r += 190 * dt;
        rings[i].life -= dt * 1.5;
        if (rings[i].life <= 0) rings.splice(i, 1);
      }
    },

    draw(ctx: CanvasRenderingContext2D) {
      ctx.fillStyle = "#141033";
      ctx.fillRect(0, 0, w, h);

      // grade do monitor
      ctx.strokeStyle = "rgba(122,190,255,0.09)";
      ctx.lineWidth = 1;
      const grid = 26;
      ctx.beginPath();
      for (let x = 0; x <= w; x += grid) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y <= h; y += grid) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      const midY = h * 0.56;
      const amplitude = h * 0.3;

      // anéis do batimento
      for (const ring of rings) {
        ctx.beginPath();
        ctx.arc(w * 0.5, midY, ring.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,200,20,${clamp(ring.life * 0.22, 0, 0.22)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // traçado
      const count = samples.length;
      const step = w / (count - 1);

      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // rastro luminoso
      ctx.save();
      ctx.shadowColor = "rgba(120,255,200,0.55)";
      ctx.shadowBlur = 14;
      ctx.strokeStyle = "#5ff0b6";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const index = (cursorSample + i) % count;
        const x = i * step;
        const y = midY - samples[index] * amplitude;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // cabeça do traçado
      const headY = midY - samples[(cursorSample - 1 + count) % count] * amplitude;
      ctx.beginPath();
      ctx.arc(w - step, headY, 4 + pulse * 4, 0, Math.PI * 2);
      ctx.fillStyle = "#b6ffe4";
      ctx.fill();

      // coração
      const heartScale = (Math.min(w, h) / 420) * (1 + pulse * 0.16);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.24);
      ctx.scale(heartScale, heartScale);
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.bezierCurveTo(-34, 2, -30, -26, -12, -26);
      ctx.bezierCurveTo(-4, -26, 0, -19, 0, -14);
      ctx.bezierCurveTo(0, -19, 4, -26, 12, -26);
      ctx.bezierCurveTo(30, -26, 34, 2, 0, 26);
      ctx.closePath();
      ctx.fillStyle = `rgba(245,137,31,${0.72 + pulse * 0.28})`;
      ctx.fill();
      ctx.restore();

      // leitura
      ctx.fillStyle = palette.sun;
      ctx.font = `800 ${Math.round(clamp(w * 0.06, 22, 40))}px Montserrat, system-ui, sans-serif`;
      ctx.textBaseline = "top";
      ctx.fillText(`${Math.round(displayBpm)}`, 18, 16);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "700 11px Montserrat, system-ui, sans-serif";
      ctx.fillText("BPM", 20 + Math.round(clamp(w * 0.06, 22, 40)) * 1.2, 26);
    },
  };

  return scene;
};
