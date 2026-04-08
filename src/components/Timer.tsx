import { useState, useEffect, useRef } from "preact/hooks";

interface Props {
  startTime: number;
  timeLimitMinutes: number;
  onElapsed?: (seconds: number) => void;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function Timer({ startTime, timeLimitMinutes, onElapsed }: Props) {
  const [elapsed, setElapsed] = useState(0);
  const [warningDismissed, setWarningDismissed] = useState(false);
  const onElapsedRef = useRef(onElapsed);
  onElapsedRef.current = onElapsed;

  useEffect(() => {
    const id = setInterval(() => {
      const s = Math.floor((Date.now() - startTime) / 1000);
      setElapsed(s);
      onElapsedRef.current?.(s);
    }, 1000);
    return () => clearInterval(id);
  }, [startTime]);

  const overTime = elapsed > timeLimitMinutes * 60;

  return (
    <>
      <span class={`timer ${overTime ? "timer-over" : ""}`}>
        {formatTime(elapsed)}
      </span>
      {overTime && !warningDismissed && (
        <div class="time-warning">
          <span>Time limit of {timeLimitMinutes} minutes exceeded!</span>
          <button onClick={() => setWarningDismissed(true)}>Dismiss</button>
        </div>
      )}
    </>
  );
}

export function getElapsedSeconds(startTime: number): number {
  return Math.floor((Date.now() - startTime) / 1000);
}
