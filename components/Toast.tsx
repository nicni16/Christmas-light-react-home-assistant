// Fix: Implementing a Toast notification system with a reusable hook.
import React, { useState, useCallback, useEffect } from 'react';
import ReactDOM from 'react-dom';

type ToastType = 'success' | 'error' | 'info';

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

const ToastComponent: React.FC<ToastMessage & { onDismiss: (id: number) => void }> = ({ id, message, type, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  const baseClasses = 'mt-4 mr-4 p-4 rounded-lg shadow-lg text-white animate-fade-in w-full max-w-xs sm:max-w-sm';
  const typeClasses = {
    success: 'bg-christmas-green',
    error: 'bg-christmas-red',
    info: 'bg-slate-600',
  };

  return (
    <div className={`${baseClasses} ${typeClasses[type]}`}>
      {message}
    </div>
  );
};

let toastId = 0;

const useToast = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    setToasts(currentToasts => [...currentToasts, { id: toastId++, message, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(currentToasts => currentToasts.filter(toast => toast.id !== id));
  }, []);

  const ToastContainer: React.FC = () => {
      const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

      useEffect(() => {
          let root = document.getElementById('toast-portal');
          if (!root) {
              root = document.createElement('div');
              root.id = 'toast-portal';
              document.body.appendChild(root);
          }
          setPortalRoot(root);
      }, []);

      if (!portalRoot) return null;

      return ReactDOM.createPortal(
          <div className="fixed top-0 right-0 z-[100] flex flex-col items-end">
              {toasts.map(toast => (
                  <ToastComponent key={toast.id} {...toast} onDismiss={removeToast} />
              ))}
          </div>,
          portalRoot
      );
  };

  return { Toast: ToastContainer, showToast };
};

export default useToast;
