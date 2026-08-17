/**
 * Contrato das cenas interativas dos departamentos.
 *
 * Cada departamento da loja ganha uma cena própria em canvas 2D — aquário,
 * banheira de espuma, monitor cardíaco… Todas obedecem a esta interface, então
 * o palco (`SceneStage`) não sabe nada sobre peixe ou bolha: ele só cuida de
 * canvas, tempo, ponteiro e ciclo de vida.
 */

export type Pointer = {
  /** Coordenadas em px do CSS, com origem no canto do palco. */
  x: number;
  y: number;
  /** false quando o cursor saiu — a cena deve voltar ao repouso. */
  inside: boolean;
  /** Ponteiro pressionado neste frame. */
  down: boolean;
};

export type Scene = {
  /** Avança a simulação. `dt` vem em segundos, já limitado a 1/30 s. */
  update: (dt: number, pointer: Pointer) => void;
  draw: (ctx: CanvasRenderingContext2D) => void;
  /** Clique/toque dentro do palco. */
  tap?: (x: number, y: number) => void;
  /** Palco redimensionado (px de CSS). */
  resize?: (width: number, height: number) => void;
};

export type SceneFactory = (width: number, height: number) => Scene;

/* ---------- utilitários compartilhados pelas cenas ---------- */

export const rand = (min: number, max: number) => min + Math.random() * (max - min);

export const clamp = (value: number, min: number, max: number) =>
  value < min ? min : value > max ? max : value;

/** Interpolação enquadrada em tempo: independe da taxa de quadros. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

/** Paleta da marca, para as cenas não inventarem cores novas. */
export const palette = {
  space: "#2a1b4a",
  spaceDeep: "#1a1030",
  grape: "#7b3fa8",
  grapeLight: "#9a5fc8",
  sky: "#b2e6f5",
  skyMid: "#7fd0ec",
  skyDeep: "#1e93c9",
  sun: "#ffc814",
  flare: "#f5891f",
  cloud: "#f5fafd",
  white: "#ffffff",
} as const;
