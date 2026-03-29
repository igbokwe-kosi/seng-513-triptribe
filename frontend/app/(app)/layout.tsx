import NavBar from '@/components/NavBar';
import BottomBar from '@/components/BottomBar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavBar />
      <main className='bg-linear-to-br from-[#eff7fe] to-[#effcf5] p-10'>
        {children}
      </main>
      <BottomBar />
    </>
  );
}
