'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NavBar() {
  const router = useRouter();

  const navItems = [
    { href: '/trips', label: 'Trips' },
    { href: '/friends', label: 'My Friends' },
    { href: '/search', label: 'Research' },
    { href: '/home', label: 'Dashboard' },
    { href: '/settings', label: 'Profile' },
  ];

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    window.location.href = "/login";
  }

  return (
    <header className='sticky top-0 z-50 w-full border-b border-slate-200 bg-[#F5FEFD] '>
      <nav className='mx-auto flex h-28 w-full max-w-400 items-center justify-between px-6 sm:px-8 lg:px-10'>
        <Link href='/home' className='flex items-center gap-3'>
          <Image
            src='/logo-small.svg'
            alt='TripTribe logo'
            width={52}
            height={52}
            className='rounded-full'
          />
          <span className='text-3xl font-[Ibarra_Real_Nova,serif] font-semibold leading-none tracking-tight text-slate-900'>
            TripTribe
          </span>
        </Link>

        <div className='flex items-center gap-6 sm:gap-9'>
          <ul className='hidden items-center gap-5 lg:flex'>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className='text-sm font-medium text-slate-900 transition hover:text-[#00c8b3]'
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        
          <Link
            href='/login'
            onClick={(e) => {
              e.preventDefault();
              logout();
            }}
            className='rounded-full bg-[#00c8b3] px-4 py-2  text-sm font-medium text-slate-900  hover:bg-[#33d3c2] transition hover:translate-y-[-4px] hover:shadow-md active:translate-0 shadow-none'
          >
            Sign out
          </Link>
        </div>
      </nav>
    </header>
  );
}
