import { useCallback, useEffect, useMemo } from 'react';
import { useDualTimer } from '../hooks/useDualTimer';
import { useTimerAudio } from '../hooks/useTimerAudio';
import { useNumericInput } from '../hooks/useNumericInput';
import { usePersistentMuted, usePersistentSeconds } from '../hooks/usePersistentState';
import { SETTINGS } from '../lib/settings';
import { MODE_LABEL, formatTime, musicLevel, type TimerMode } from '../lib/timer';
import { notify, requestNotificationPermission } from '../lib/notify';

const NOTIFICATION: Record<TimerMode, [string, string]> = {
  sitting: ['De volta à atividade', 'Pausa concluída. Até a próxima!'],
  preparing: ['Prepare-se para alongar!', 'A pausa começa em instantes.'],
  stretching: ['Hora de alongar! 🤸‍♂️', 'Levante e alongue o corpo.'],
};

const DISPLAY_CLASS: Record<TimerMode, string> = {
  sitting: 'border-sit',
  preparing: 'border-prep',
  stretching: 'border-stretch',
};

function Icon({ name }: { name: string }) {
  return (
    <span className="material-symbols-outlined" aria-hidden="true">
      {name}
    </span>
  );
}

export function DualTimer() {
  const [muted, setMuted] = usePersistentMuted();
  const [sitting, setSitting] = usePersistentSeconds(SETTINGS.sitting);
  const [stretching, setStretching] = usePersistentSeconds(SETTINGS.stretching);
  const [preparing, setPreparing] = usePersistentSeconds(SETTINGS.preparing);

  const sittingInput = useNumericInput(sitting, setSitting, SETTINGS.sitting);
  const stretchingInput = useNumericInput(stretching, setStretching, SETTINGS.stretching);
  const preparingInput = useNumericInput(preparing, setPreparing, SETTINGS.preparing);

  const durations = useMemo(
    () => ({ sitting, preparing, stretching }),
    [sitting, preparing, stretching]
  );

  const audio = useTimerAudio(muted);

  const handleModeChange = useCallback(
    (mode: TimerMode) => {
      if (mode === 'sitting') {
        audio.stopMusic();
        audio.playBell('start');
      } else {
        audio.playBell('finish');
        audio.playMusic(mode);
      }
      notify(...NOTIFICATION[mode]);
    },
    [audio]
  );

  const timer = useDualTimer(durations, handleModeChange);
  const isIdle = timer.status === 'idle';
  const secondsLeft = isIdle ? sittingInput.previewSeconds : Math.ceil(timer.remainingMs / 1000);

  useEffect(() => {
    if (timer.status === 'running') {
      audio.setLevel(musicLevel(timer.mode, timer.remainingMs / 1000, durations));
    }
  }, [audio, timer.status, timer.mode, timer.remainingMs, durations]);

  useEffect(() => {
    document.title = isIdle ? 'Alongaí' : `${formatTime(secondsLeft)} · Alongaí`;
  }, [isIdle, secondsLeft]);

  const handleStartPause = () => {
    if (timer.status === 'idle') {
      requestNotificationPermission();
      audio.playBell('start');
      timer.start();
    } else if (timer.status === 'running') {
      timer.pause();
      audio.pauseMusic();
    } else {
      timer.resume();
      audio.resumeMusic();
    }
  };

  const handleReset = () => {
    timer.reset();
    audio.stopAll();
  };

  const handleHardReset = () => {
    handleReset();
    setSitting(SETTINGS.sitting.defaultSeconds);
    setStretching(SETTINGS.stretching.defaultSeconds);
    setPreparing(SETTINGS.preparing.defaultSeconds);
  };

  const startPauseLabel = isIdle ? 'Iniciar' : timer.status === 'paused' ? 'Continuar' : 'Pausar';
  const muteLabel = muted ? 'Ativar música do alongamento' : 'Silenciar música do alongamento';

  return (
    <div className="timer-container">
      <button
        className={`sound-button${muted ? ' is-muted' : ''}`}
        onClick={() => setMuted((m) => !m)}
        title={muteLabel}
        aria-label={muteLabel}
        aria-pressed={muted}
      >
        <Icon name={muted ? 'volume_off' : 'volume_up'} />
      </button>

      <div className={`timer-mode ${timer.mode}`}>{MODE_LABEL[timer.mode]}</div>

      <div className={`timer-display ${DISPLAY_CLASS[timer.mode]}`} role="timer" aria-live="off">
        {formatTime(secondsLeft)}
      </div>

      <div className="timer-controls main-actions">
        <button onClick={handleStartPause} title={startPauseLabel} aria-label={startPauseLabel}>
          <Icon name={timer.status === 'running' ? 'pause' : 'play_arrow'} />
        </button>
        <button onClick={handleReset} title="Reiniciar timer" aria-label="Reiniciar timer">
          <Icon name="refresh" />
        </button>
        <button
          onClick={handleHardReset}
          title="Restaurar tempos padrão"
          aria-label="Restaurar tempos padrão"
        >
          <Icon name="restart_alt" />
        </button>
      </div>

      <div className="timer-settings">
        <label>
          <span>Tempo sentado (min):</span>
          <input {...sittingInput.inputProps} disabled={!isIdle} />
        </label>
        <label>
          <span>Tempo alongando (min):</span>
          <input {...stretchingInput.inputProps} disabled={!isIdle} />
        </label>
        <label>
          <span>Preparação (seg):</span>
          <input {...preparingInput.inputProps} disabled={!isIdle} />
        </label>
      </div>
    </div>
  );
}
