import { describe, expect, it } from 'vitest';
import { advance, formatTime, musicLevel, MUSIC_FADE_SECONDS, type Durations } from './timer';

const durations: Durations = { sitting: 30 * 60, preparing: 10, stretching: 5 * 60 };

describe('advance', () => {
  it('não muda de fase antes do fim', () => {
    expect(advance('sitting', 5000, 4999, durations)).toEqual({
      mode: 'sitting',
      endAt: 5000,
      changed: false,
    });
  });

  it('passa para a próxima fase somando a duração dela ao fim anterior', () => {
    expect(advance('sitting', 5000, 5000, durations)).toEqual({
      mode: 'preparing',
      endAt: 15_000,
      changed: true,
    });
  });

  it('pula várias fases quando a aba ficou suspensa', () => {
    // preparação (10 s) e alongamento (300 s) terminam durante a suspensão
    const now = 1000 + 10_000 + 300_000 + 1;
    const next = advance('sitting', 1000, now, durations);
    expect(next.mode).toBe('sitting');
    expect(next.endAt).toBe(1000 + 10_000 + 300_000 + 1800_000);
  });

  it('não entra em loop infinito com duração zero', () => {
    const next = advance('sitting', 0, 10, { sitting: 0, preparing: 0, stretching: 0 });
    expect(next.endAt).toBeGreaterThan(10);
  });
});

describe('musicLevel', () => {
  it('alongamento: volume cheio até os segundos finais, depois cai linear', () => {
    expect(musicLevel('stretching', 120, durations)).toBe(1);
    expect(musicLevel('stretching', MUSIC_FADE_SECONDS / 2, durations)).toBeCloseTo(0.5);
    expect(musicLevel('stretching', 0, durations)).toBe(0);
  });

  it('preparação: cai na segunda metade', () => {
    expect(musicLevel('preparing', 8, durations)).toBe(1);
    expect(musicLevel('preparing', 2.5, durations)).toBeCloseTo(0.5);
  });

  it('sentado: sem música', () => {
    expect(musicLevel('sitting', 100, durations)).toBe(0);
  });
});

describe('formatTime', () => {
  it('formata mm:ss', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(240 * 60)).toBe('240:00');
  });

  it('nunca mostra negativo', () => {
    expect(formatTime(-3)).toBe('00:00');
  });
});
