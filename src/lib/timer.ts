export type TimerMode = 'sitting' | 'preparing' | 'stretching';

/** Duração de cada modo, em segundos. */
export type Durations = Record<TimerMode, number>;

export const NEXT_MODE: Record<TimerMode, TimerMode> = {
  sitting: 'preparing',
  preparing: 'stretching',
  stretching: 'sitting',
};

export const MODE_LABEL: Record<TimerMode, string> = {
  sitting: '🪁 Próxima pausa em:',
  preparing: '🔔 Prepare-se para alongar!',
  stretching: '🤸‍♂️ Hora de Alongar!',
};

/** Segundos finais do alongamento em que a música vai abaixando. */
export const MUSIC_FADE_SECONDS = 9;

/**
 * Avança o ciclo até `now`. Se várias fases terminaram enquanto a aba esteve
 * suspensa, pula todas e devolve a fase em que o relógio está de fato.
 */
export function advance(
  mode: TimerMode,
  endAt: number,
  now: number,
  durations: Durations
): { mode: TimerMode; endAt: number; changed: boolean } {
  let changed = false;
  while (endAt <= now) {
    mode = NEXT_MODE[mode];
    endAt += Math.max(1, durations[mode]) * 1000;
    changed = true;
  }
  return { mode, endAt, changed };
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Volume relativo (0–1) da música do modo atual. Depende só do tempo restante,
 * então pausar, minimizar ou mutar no meio do fade não quebra a curva.
 */
export function musicLevel(mode: TimerMode, remainingSeconds: number, durations: Durations) {
  if (mode === 'stretching') return clamp01(remainingSeconds / MUSIC_FADE_SECONDS);
  if (mode === 'preparing') return clamp01(remainingSeconds / (durations.preparing / 2));
  return 0;
}

export function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
