import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
} from "react";
import type { ReactNode } from "react";
import Toast, { ToastStatus } from "./Toast";
import "./Toast.css";

interface ToastItem {
    id: number;
    message: string;
    status: ToastStatus;
}

interface ToastContextValue {
    showToast: (message: string, status: ToastStatus) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const idRef = useRef(0);

    const showToast = useCallback((message: string, status: ToastStatus) => {
        idRef.current += 1;
        setToasts((prev) => [...prev, { id: idRef.current, message, status }]);
    }, []);

    const removeToast = useCallback((id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="toast-stack">
                {toasts.map((t) => (
                    <Toast
                        key={t.id}
                        message={t.message}
                        status={t.status}
                        onClose={() => removeToast(t.id)}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error("useToast must be used inside a <ToastProvider>");
    }
    return ctx;
}