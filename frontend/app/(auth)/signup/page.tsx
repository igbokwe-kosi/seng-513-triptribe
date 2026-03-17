import type { Metadata } from 'next';
import Link from 'next/link';
import AuthForm from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Join Us | TripTribe',
};

export default function SignupPage() {
  return (
    <AuthForm
      title='Get started now'
      subtitle='Create your TripTribe account and start planning with friends.'
      buttonText='Sign up'
      footer={
        <p>
          Already have an account?{' '}
          <Link
            href='/login'
            className='font-semibold text-teal-600 hover:text-teal-700'
          >
            Sign in
          </Link>
        </p>
      }
    >
      <div>
        <label
          htmlFor='username'
          className=' block text-sm font-medium text-slate-700'
        >
          Username
        </label>
        <input
          id='username'
          name='username'
          type='text'
          autoComplete='username'
          required
          placeholder='Enter a username'
          className='w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>

      <div>
        <label
          htmlFor='email'
          className=' block text-sm font-medium text-slate-700'
        >
          Email address
        </label>
        <input
          id='email'
          name='email'
          type='email'
          autoComplete='email'
          required
          placeholder='Enter your email'
          className='w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>

      <div>
        <label
          htmlFor='password'
          className='mb-1.5 block text-sm font-medium text-slate-700'
        >
          Password
        </label>
        <input
          id='password'
          name='password'
          type='password'
          autoComplete='new-password'
          required
          placeholder='Create a password'
          className='w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>

      <div>
        <label
          htmlFor='confirmPassword'
          className='mb-1.5 block text-sm font-medium text-slate-700'
        >
          Confirm password
        </label>
        <input
          id='confirmPassword'
          name='confirmPassword'
          type='password'
          autoComplete='new-password'
          required
          placeholder='Retype your password'
          className='w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>
    </AuthForm>
  );
}
