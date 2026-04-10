'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthForm from '@/components/AuthForm';

export default function SignupPage() {
  const router = useRouter();

  const handleSignup = async (data: Record<string, string>) => {
    const name = data.name?.trim();
    if (!name || name.length < 2) {
      return { error: 'Full name must be at least 2 characters.' };
    }
    if (!/^[a-zA-Z\s'-]+$/.test(name)) {
      return { error: 'Full name can only contain letters, spaces, hyphens, and apostrophes.' };
    }

    if (data.password !== data.confirmPassword) {
      return { error: 'Passwords do not match.' };
    }

    try {
      const res = await fetch('${process.env.NEXT_PUBLIC_API_URL}/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          username: data.username,
          email: data.email,
          password: data.password,
          confirm_password: data.confirmPassword,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        return { error: json.error || 'Registration failed.' };
      }

      // Store tokens just like login — user is automatically logged in after signup
      localStorage.setItem('access_token', json.access);
      localStorage.setItem('refresh_token', json.refresh);
      localStorage.setItem('user_id', String(json.id));
      localStorage.setItem('username', json.username);

      router.push('/home');
      return {};
    } catch {
      return { error: 'Could not connect to server.' };
    }
  };

  return (
    <AuthForm
      title='Get started now'
      subtitle='Create your TripTribe account and start planning with friends.'
      buttonText='Sign up'
      onSubmit={handleSignup}
      footer={
        <p>
          Already have an account?{' '}
          <Link href='/login' className='font-semibold text-teal-600 hover:text-teal-700'>
            Sign in
          </Link>
        </p>
      }
    >
      <div>
        <label htmlFor='name' className='block text-sm font-medium text-slate-700'>
          Full name
        </label>
        <input
          id='name'
          name='name'
          type='text'
          autoComplete='name'
          required
          placeholder='Enter your full name'
          className='w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200'
        />
      </div>

      <div>
        <label htmlFor='username' className='block text-sm font-medium text-slate-700'>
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
        <label htmlFor='email' className='block text-sm font-medium text-slate-700'>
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
        <label htmlFor='password' className='block text-sm font-medium text-slate-700'>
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
        <label htmlFor='confirmPassword' className='block text-sm font-medium text-slate-700'>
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