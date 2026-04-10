'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import AuthForm from '@/components/AuthForm';

export default function LoginPage() {
  const router = useRouter();
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState<'input' | 'confirm' | 'done'>('input');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);


  const handleLogin = async (data: Record<string, string>) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: data.email, //Note this accepts username or email
          password: data.password,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        return { error: json.error || 'Login failed.' };
      }

      localStorage.setItem('access_token', json.access);
      localStorage.setItem('refresh_token', json.refresh);
      localStorage.setItem('user_id', json.id);
      localStorage.setItem('username', json.username);

      router.push('/home');
      return {};
    } catch {
      return { error: 'Could not connect to server.' };
    }
  };

  
  const isValidEmail = (email: string) => {
    const atIndex = email.indexOf('@');
    return atIndex > 0 && email.indexOf('.', atIndex) > atIndex + 1;
  };


  const handleForgotSubmit = async () => {
    setForgotError('');
    setForgotLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/forgot-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });

      const json = await res.json();
      if (!res.ok) {
        setForgotError(json.error || 'Something went wrong.');
        setForgotLoading(false);
        return;
      }

      setForgotStep('done');
    } catch {
      setForgotError('Could not connect to server.');
    }

    setForgotLoading(false);
  };

  
  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotEmail('');
    setForgotStep('input');
    setForgotError('');
  };


  return (
    <>
    <AuthForm
      title='Welcome back!'
      subtitle='Enter your credentials to access your account.'
      buttonText='Login'
      onSubmit={handleLogin}
      footer={
        <p>
          Don't have an account?{' '}
          <Link href='/signup' className='font-semibold text-teal-600 hover:text-teal-700'>
            Sign up
          </Link>
        </p>
      }
    >
      <div>
        <label htmlFor='email' className='block text-sm font-medium text-slate-700'>
          Username or email
        </label>
        <input
          id='email'
          name='email'
          type='text'
          autoComplete='email'
          required
          placeholder='Enter your username or email'
          className='w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>

      <div>
        <div className='mb-0.5 flex items-center justify-between'>
          <label htmlFor='password' className='block text-sm font-medium text-slate-700'>
            Password
          </label>
            <button
              type='button'
              onClick={() => setShowForgotModal(true)}
              className='text-[10px] font-medium text-teal-600 hover:text-teal-700 transition-all'
            >
              Forgot password?
            </button>
        </div>
        <input
          id='password'
          name='password'
          type='password'
          autoComplete='current-password'
          required
          placeholder='Enter your password'
          className='w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>
    </AuthForm>


    {showForgotModal && (
      <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4'>
        <div className='bg-white rounded-2xl p-8 w-full max-w-md shadow-xl'>

          {forgotStep === 'input' && (
            <>
              <h2 className='text-xl font-semibold text-slate-900 mb-2'>Reset your password</h2>
              <p className='text-sm text-slate-500 mb-6'>
                Enter your email address and we'll send you a temporary password.
              </p>

              <input
                type='text'
                placeholder='Enter your email address'
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className='w-full rounded-xl border border-slate-300 px-3 py-2 text-sm mb-4 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
              />

              {forgotError && <p className='text-red-500 text-sm mb-4'>{forgotError}</p>}

              <div className='flex gap-3'>
                <button
                  type='button'
                  onClick={() => {
                    if (!isValidEmail(forgotEmail)) {
                      setForgotError('Please enter a valid email address.');
                      return;
                    }
                    setForgotError('');
                    setForgotStep('confirm');
                  }}
                  className='rounded-xl bg-[#00c8b3] px-5 py-2 text-sm font-semibold text-white hover:bg-teal-600 transition'
                >
                  Next
                </button>
                <button
                  type='button'
                  onClick={closeForgotModal}
                  className='rounded-xl bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-300 transition'
                >
                  Cancel
                </button>
              </div>
            </>
          )}

          {forgotStep === 'confirm' && (
            <>
              <h2 className='text-xl font-semibold text-slate-900 mb-2'>Are you sure?</h2>
              <p className='text-sm text-slate-500 mb-6'>
                We'll reset the password for <strong>{forgotEmail}</strong> and send a temporary password to that email address.
              </p>

              {forgotError && <p className='text-red-500 text-sm mb-4'>{forgotError}</p>}

              <div className='flex gap-3'>
                <button
                  type='button'
                  onClick={handleForgotSubmit}
                  disabled={forgotLoading}
                  className='rounded-xl bg-[#00c8b3] px-5 py-2 text-sm font-semibold text-white hover:bg-teal-600 transition disabled:opacity-50'
                >
                  {forgotLoading ? 'Sending...' : 'Yes, reset my password'}
                </button>
                <button
                  type='button'
                  onClick={() => setForgotStep('input')}
                  className='rounded-xl bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-300 transition'
                >
                  Back
                </button>
              </div>
            </>
          )}

          {forgotStep === 'done' && (
            <>
              <h2 className='text-xl font-semibold text-slate-900 mb-2'>Check your email</h2>
              <p className='text-sm text-slate-500 mb-6'>
                If an account exists for <strong>{forgotEmail}</strong>, a temporary password has been sent. Check your inbox and use it to log in, then change your password from your profile page.
              </p>
              <button
                type='button'
                onClick={closeForgotModal}
                className='rounded-xl bg-[#00c8b3] px-5 py-2 text-sm font-semibold text-white hover:bg-teal-600 transition'
              >
                Back to login
              </button>
            </>
          )}

        </div>
      </div>
    )}
  </>
);
}