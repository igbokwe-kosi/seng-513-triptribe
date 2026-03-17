import type { Metadata } from 'next';
import Link from 'next/link';
import AuthForm from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Login | TripTribe',
};

export default function LoginPage() {
  return (
    <AuthForm
      title='Welcome back!'
      subtitle='Enter your credentials to access your account.'
      buttonText='Login'
      footer={
        <p>
          Don&apos;t have an account?{' '}
          <Link
            href='/signup'
            className='font-semibold text-teal-600 hover:text-teal-700'
          >
            Sign up
          </Link>
        </p>
      }
    >
      <div>
        <label
          htmlFor='email'
          className='mb-1.5 block text-sm font-medium text-slate-700'
        >
          Email address
        </label>
        <input
          id='email'
          name='email'
          type='email'
          autoComplete='email'
          required
          placeholder='you@example.com'
          className='w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>

      <div>
        <div className='mb-1.5 flex items-center justify-between'>
          <label
            htmlFor='password'
            className='block text-sm font-medium text-slate-700'
          >
            Password
          </label>
          <Link
            href='#'
            className='text-xs font-medium text-teal-600 hover:text-teal-700'
          >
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
          className='w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>
    </AuthForm>
  );
}
