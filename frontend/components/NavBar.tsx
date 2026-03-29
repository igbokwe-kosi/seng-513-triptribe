import Image from 'next/image';
import Link from 'next/link';

const navItems = [
    { href: '/home', label: 'Home' },
    { href: '/trips', label: 'All Trips' },
    { href: '/friends', label: 'Friends' },
    { href: '/emergencies', label: 'Emergencies' },
    { href: '/search', label: 'Search' },
    { href: '/settings', label: 'Settings' },
];

export default function NavBar() {
    return (
        <header className='sticky top-0 z-50 w-full border-b border-slate-200 bg-[#F5FEFD]'>
            <nav className='mx-auto flex h-28 w-full max-w-400 items-center justify-between px-6 sm:px-8 lg:px-10'>
                <Link href='/home' className='flex items-center gap-3'>
                    <Image
                        src='/triptribelogo.png'
                        alt='TripTribe Logo'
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

                </div>
            </nav>
        </header>
    );
}