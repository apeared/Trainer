import { useEffect, useRef, useState } from "react";
import "./Toast.css";

export enum ToastStatus {
  success = "success",
  warning = "warning",
  failed = "failed",
}

interface ToastProps {
  message: string;
  status: ToastStatus;
  duration?: number;
  onClose?: () => void;
}

export default function Toast({
  message,
  status,
  duration = 3000,
  onClose,
}: ToastProps) {
  const [isPaused, setIsPaused] = useState(false);
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isPaused) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      remainingRef.current -= Date.now() - startedAtRef.current;
      return;
    }

    startedAtRef.current = Date.now();
    timeoutRef.current = setTimeout(() => {
      onClose?.();
    }, remainingRef.current);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isPaused, onClose]);

  return (
    <div
      className={`toast toast--${ToastStatus[status].toLowerCase()}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="status"
    >
      <p className="toast__message">{message}</p>
      <div className="toast__timer-track">
        <div
          className="toast__timer-bar"
          style={{
            animationDuration: `${duration}ms`,
            animationPlayState: isPaused ? "paused" : "running",
          }}
        />
      </div>
    </div>
  );
}