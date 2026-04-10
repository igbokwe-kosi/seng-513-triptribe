"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import NavBar from '@/components/NavBar';
import BottomBar from '@/components/BottomBar';
import { TripBackgroundProvider, useTripBackground } from '@/lib/TripBackgroundContext';

const BACKGROUND_IMAGES: Record<string, string> = {
  city_escape: '/trips/trip-image--city.png',
  tropical_getaway: '/trips/trip-image--tropical.png',
  nature_adventure: '/trips/trip-image--nature.png',
};

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { background } = useTripBackground();
  const bgImage = background ? BACKGROUND_IMAGES[background] : null;

  const hideNav = pathname === "/landingpage";

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/login");
    }
  }, [pathname, router]);

  return (
    <div className='flex flex-col min-h-screen'>
        {!hideNav && <NavBar />}
      <main
        className='flex-1 p-10 bg-cover bg-center'
        style={
          bgImage
            ? { backgroundImage: `linear-gradient(to bottom right, rgba(239, 247, 254, 0.75), rgba(239, 252, 245, 0.75)), url(${bgImage})` }
            : { backgroundImage: 'linear-gradient(to bottom right, #eff7fe, #effcf5)' }
        }
      >
        {children}
      </main>
      <BottomBar />
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TripBackgroundProvider>
      <AppLayoutInner>{children}</AppLayoutInner>
    </TripBackgroundProvider>
  );
}
