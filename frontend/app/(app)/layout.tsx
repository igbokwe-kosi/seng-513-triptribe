import NavBar from '@/components/NavBar';
import BottomBar from '@/components/BottomBar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavBar />
      <main className='bg-[#eff8fd] p-10'>{children}</main>
      <BottomBar />
    </>
  );
}
