'use client';

import { createContext, useContext, useState } from 'react';

type BackgroundContextType = {
  background: string | null;
  setBackground: (bg: string | null) => void;
};

const TripBackgroundContext = createContext<BackgroundContextType>({
  background: null,
  setBackground: () => {},
});

export function TripBackgroundProvider({ children }: { children: React.ReactNode }) {
  const [background, setBackground] = useState<string | null>(null);
  return (
    <TripBackgroundContext.Provider value={{ background, setBackground }}>
      {children}
    </TripBackgroundContext.Provider>
  );
}

export function useTripBackground() {
  return useContext(TripBackgroundContext);
}
