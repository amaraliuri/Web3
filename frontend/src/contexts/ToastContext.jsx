import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removerToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback((mensagem, tipo = 'success') => {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, mensagem, tipo }]);

        setTimeout(() => {
            removerToast(id);
        }, 3500);
    }, [removerToast]);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div style={styles.container}>
                {toasts.map((toast) => {
                    const isError = toast.tipo === 'error';
                    const isInfo = toast.tipo === 'info';
                    const corBorda = isError ? '#ef4444' : isInfo ? '#4facfe' : '#10b981';

                    return (
                        <div
                            key={toast.id}
                            className="toast-item"
                            style={{ ...styles.toast, borderLeft: `4px solid ${corBorda}` }}
                        >
                            {isError ? (
                                <AlertCircle size={20} color="#ef4444" style={{ flexShrink: 0 }} />
                            ) : isInfo ? (
                                <Info size={20} color="#4facfe" style={{ flexShrink: 0 }} />
                            ) : (
                                <CheckCircle2 size={20} color="#10b981" style={{ flexShrink: 0 }} />
                            )}

                            <span style={{ flex: 1, fontSize: '0.92rem', fontWeight: '500' }}>
                                {toast.mensagem}
                            </span>

                            <button
                                type="button"
                                onClick={() => removerToast(toast.id)}
                                style={styles.closeBtn}
                                aria-label="Fechar notificação"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

const styles = {
    container: {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        zIndex: 9999,
        maxWidth: '360px',
        width: 'calc(100vw - 48px)',
        pointerEvents: 'none',
    },
    toast: {
        pointerEvents: 'auto',
        background: 'var(--bg-sidebar)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-color)',
        borderRadius: '10px',
        padding: '12px 14px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    closeBtn: {
        background: 'transparent',
        border: 'none',
        color: 'var(--text-secondary)',
        cursor: 'pointer',
        padding: '2px',
        display: 'flex',
        alignItems: 'center',
    },
};

export const useToast = () => useContext(ToastContext);