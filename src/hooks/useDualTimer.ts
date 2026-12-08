import { useCallback, useEffect, useRef, useState } from 'react';
import { advance, type Durations, type TimerMode } from '../lib/timer';

export type TimerStatus = 'idle' | 'running' | 'paused';

/** Intervalo curto para o fade da música ficar suave; o tempo vem sempre do relógio. */
const TICK_MS = 250;

/**
 * Relógio do ciclo sentado → preparação → alongamento.
 * Guarda o instante em que a fase termina (`endAt`) em vez de decrementar um
 * contador, então aba minimizada ou timers atrasados não acumulam erro.
 */
export function useDualTimer(durations: Durations, onModeChange: (mode: TimerMode) => void) {
  const [mode, setMode] = useState<TimerMode>('sitting');
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [remainingMs, setRemainingMs] = useState(0);

  const modeRef = useRef<TimerMode>('sitting');
  const endAtRef = useRef(0);
  const pausedRemainingRef = useRef(0);
  const durationsRef = useRef(durations);
  const onModeChangeRef = useRef(onModeChange);

  useEffect(() => {
    durationsRef.current = durations;
    onModeChangeRef.current = onModeChange;
  });

  useEffect(() => {
    if (status !== 'running') return;

    const tick = () => {
      const now = Date.now();
      const next = advance(modeRef.current, endAtRef.current, now, durationsRef.current);
      endAtRef.current = next.endAt;
      if (next.changed) {
        modeRef.current = next.mode;
        setMode(next.mode);
        onModeChangeRef.current(next.mode);
      }
      setRemainingMs(next.endAt - now);
    };

    tick();
    const id = setInterval(tick, TICK_MS);
    return () => clearInterval(id);
  }, [status]);

  const start = useCallback(() => {
    const total = durationsRef.current.sitting * 1000;
    modeRef.current = 'sitting';
    endAtRef.current = Date.now() + total;
    setMode('sitting');
    setRemainingMs(total);
    setStatus('running');
  }, []);

  const pause = useCallback(() => {
    pausedRemainingRef.current = Math.max(0, endAtRef.current - Date.now());
    setRemainingMs(pausedRemainingRef.current);
    setStatus('paused');
  }, []);

  const resume = useCallback(() => {
    endAtRef.current = Date.now() + pausedRemainingRef.current;
    setStatus('running');
  }, []);

  const reset = useCallback(() => {
    modeRef.current = 'sitting';
    setMode('sitting');
    setStatus('idle');
  }, []);

  return { mode, status, remainingMs, start, pause, resume, reset };
}
