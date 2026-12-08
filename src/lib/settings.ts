import type { TimerMode } from './timer';

export interface FieldConfig {
  /** Limites no valor que a pessoa digita (minutos ou segundos, conforme `unit`). */
  min: number;
  max: number;
  /** Quantos segundos vale uma unidade do campo. */
  unit: number;
  /** Valor padrão em segundos. */
  defaultSeconds: number;
  storageKey: string;
}

export const SETTINGS: Record<TimerMode, FieldConfig> = {
  sitting: { min: 20, max: 240, unit: 60, defaultSeconds: 30 * 60, storageKey: 'dualTimerSittingTime' },
  stretching: { min: 1, max: 240, unit: 60, defaultSeconds: 5 * 60, storageKey: 'dualTimerStretchingTime' },
  preparing: { min: 5, max: 30, unit: 1, defaultSeconds: 10, storageKey: 'dualTimerPreparationTime' },
};

export const MUTED_STORAGE_KEY = 'dualTimerMutedState';

export function clampUnits(value: number, cfg: FieldConfig) {
  return Math.min(cfg.max, Math.max(cfg.min, Math.round(value)));
}

/** Converte o texto digitado em segundos válidos; texto inválido vira o mínimo. */
export function parseInputSeconds(raw: string, cfg: FieldConfig) {
  const n = parseInt(raw, 10);
  return (Number.isNaN(n) ? cfg.min : clampUnits(n, cfg)) * cfg.unit;
}

/** Lê um valor salvo (em segundos), descartando lixo e trazendo para dentro dos limites. */
export function parseStoredSeconds(raw: string | null, cfg: FieldConfig) {
  if (raw === null) return cfg.defaultSeconds;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return cfg.defaultSeconds;
  return clampUnits(n / cfg.unit, cfg) * cfg.unit;
}

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // modo privado ou cota cheia: segue sem persistir
  }
}
