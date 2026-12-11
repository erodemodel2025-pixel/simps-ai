import React, { createContext, useContext } from 'react';
import type { MascotVisibility } from '../shared/types';

interface MascotContextValue {
  visibility: MascotVisibility;
  setVisibility: (v: MascotVisibility) => void;
}

const MascotVisibilityContext = createContext<MascotContextValue>({
  visibility: 'full',
  setVisibility: () => {},
});

export const MascotVisibilityProvider: React.FC<{
  visibility: MascotVisibility;
  onChangeVisibility: (v: MascotVisibility) => void;
  children: React.ReactNode;
}> = ({ visibility, onChangeVisibility, children }) => (
  <MascotVisibilityContext.Provider value={{ visibility, setVisibility: onChangeVisibility }}>
    {children}
  </MascotVisibilityContext.Provider>
);

export function useMascotVisibility() {
  return useContext(MascotVisibilityContext);
}
