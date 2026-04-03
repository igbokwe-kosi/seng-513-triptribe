'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthForm from '@/components/AuthForm';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = async (data: Record<string, string>) => {
    try {
      const res = await fetch('http://localhost:8000/api/auth/login/', {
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

  return (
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
          <Link href='#' className='text-[10px] font-medium text-teal-600 hover:text-teal-700 transition-all'>
            Forgot password?
          </Link>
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
  );
}