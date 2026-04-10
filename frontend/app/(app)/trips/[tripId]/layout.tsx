'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useTripBackground } from '@/lib/TripBackgroundContext';

export default function TripLayout({ children }: { children: React.ReactNode }) {
  const { tripId } = useParams<{ tripId: string }>();
  const { setBackground } = useTripBackground();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setBackground(data.background ?? null))
      .catch(() => {});

    return () => setBackground(null);
  }, [tripId, setBackground]);

  return <>{children}</>;
}
