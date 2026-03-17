import NavBar from '@/components/NavBar';
import BottomBar from '@/components/BottomBar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavBar />
      <main className='pageContent'>{children}</main>
      <BottomBar />
    </>
  );
}
