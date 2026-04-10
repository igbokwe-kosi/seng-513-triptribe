import Image from 'next/image';
import Link from 'next/link';

const socialItems = [
  { href: 'https://www.instagram.com/triptribetravel/', label: 'Instagram', icon: '/logo-instagram.svg' },
  { href: 'https://www.linkedin.com/in/trip-tribe-90a710401/', label: 'LinkedIn', icon: '/logo-linkedin.svg' },
  { href: 'https://x.com/TripTribe_App', label: 'X', icon: '/logo-x.svg' },
];

export default function BottomBar() {
  return (
    <footer className='w-full  border-t border-slate-200 bg-[#F5FEFD] '>
      <div className='mx-auto flex min-h-38 w-full max-w-full items-center justify-between px-8 sm:px-10 lg:px-16'>
        <div className='flex items-center gap-8'>
          <Link href='/home' className='flex items-center gap-2.5'>
            <Image
              src='/logo-small-alt.svg'
              alt='TripTribe logo'
              width={36}
              height={36}
              className=''
            />
            <span className='text-xl font-semibold text-slate-900'>
              TripTribe
            </span>
          </Link>

          <div className='hidden items-center gap-8 sm:flex'>
            <Link
              href='/aboutus'
              className='text-md font-medium text-slate-500 transition hover:text-[#00c8b3]'
            >
              About Us
            </Link>
              <Link
                  href='/help'
                  className='text-md font-medium text-slate-500 transition hover:text-[#00c8b3]'
              >
                  Help
              </Link>
            <Link
              href='/contactus'
              className='text-md font-medium text-slate-500 transition hover:text-[#00c8b3]'
            >
              Support
            </Link>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          {socialItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              className='rounded-full p-1.5 opacity-65 transition hover:opacity-100'
            >
              <Image src={item.icon} alt={item.label} width={23} height={23} />
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
