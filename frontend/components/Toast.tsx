'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircleIcon,
  XCircleIcon,
  XMarkIcon,
} from '@heroicons/react/20/solid';

export type ToastVariant = 'success' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastItemProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    const enterTimer = setTimeout(() => setVisible(true), 10);
    // Auto-dismiss after 4s
    const exitTimer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onDismiss(toast.id), 300);
    }, 4000);
    return () => {
      clearTimeout(enterTimer);
      clearTimeout(exitTimer);
    };
  }, [toast.id, onDismiss]);

  const isSuccess = toast.variant === 'success';

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all duration-300 max-w-sm w-full ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      } ${
        isSuccess
          ? 'bg-[#F5FEFD] border-[#00c8b3]'
          : 'bg-[#ebd4d6] border-[#d7bcbc]'
      }`}
    >
      <span
        className={`mt-0.5 shrink-0 ${isSuccess ? 'text-[#00c8b3]' : 'text-rose-500'}`}
      >
        {isSuccess ? (
          <CheckCircleIcon className='h-5 w-5' />
        ) : (
          <XCircleIcon className='h-5 w-5' />
        )}
      </span>
      <p
        className={`flex-1 text-sm font-medium ${isSuccess ? 'text-slate-800' : 'text-slate-800'}`}
      >
        {toast.message}
      </p>
      <button
        type='button'
        onClick={() => {
          setVisible(false);
          setTimeout(() => onDismiss(toast.id), 300);
        }}
        className='shrink-0 mt-0.5 text-slate-400 hover:text-slate-600 transition'
      >
        <XMarkIcon className='h-4 w-4' />
      </button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;
  return (
    <div className='fixed top-6 right-6 z-9999 flex flex-col gap-2 items-end'>
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
