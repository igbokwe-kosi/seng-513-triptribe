import Image from 'next/image';

type Props = {
  children: React.ReactNode;
};

export default function AuthLayout({ children }: Props) {
  return (
    <main className='min-h-screen bg-[#F5FEFD] '>
      <div className='grid min-h-screen w-full overflow-hidden lg:grid-cols-2'>
        <section className='flex items-center justify-center px-6 py-10 sm:px-12'>
          {children}
        </section>

        <section className='relative hidden lg:block'>
          <Image
            src='/login-bg.png'
            alt='TripTribe auth background'
            fill
            priority
            className='object-cover object-center'
          />
        </section>
      </div>
    </main>
  );
}
