'use client';

import { useState } from 'react';
import React from 'react';
import { useRouter } from 'next/navigation';

type Props = {
  title: string;
  subtitle?: string;
  buttonText: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onSubmit: (data: Record<string, string>) => Promise<{ error?: string }>;
};

export default function AuthForm({
  title,
  subtitle,
  buttonText,
  children,
  footer,
  onSubmit,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Collect all named inputs from the form into a plain object
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries()) as Record<string, string>;

    const result = await onSubmit(data);
    if (result?.error) {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className='w-full max-w-md space-y-6'>
      <header className='space-y-2'>
        <h1 className='text-3xl font-semibold tracking-tight text-slate-900'>
          {title}
        </h1>
        {subtitle ? <p className='text-md text-slate-900'>{subtitle}</p> : null}
      </header>

      <div className='space-y-4'>{children}</div>

      {error ? (
        <p className='text-sm text-red-500'>{error}</p>
      ) : null}

      <button
        type='submit'
        disabled={loading}
        className='w-full rounded-xl bg-[#00C8B3] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 disabled:opacity-50'
      >
        {loading ? 'Please wait...' : buttonText}
      </button>

      {footer ? (
        <div className='pt-2 text-center text-sm text-slate-700'>{footer}</div>
      ) : null}
    </form>
  );
}