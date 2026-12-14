import React, { createContext, useCallback, useContext, useState } from 'react';

const LoaderContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useLoader = () => {
  const context = useContext(LoaderContext);
  if (!context) {
    throw new Error('useLoader must be used within LoaderProvider');
  }
  return context;
};

export const LoaderProvider = ({ children }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  // Stable identity so usePreloader does not restart when the provider re-renders
  const markAsLoaded = useCallback(() => setIsLoaded(true), []);

  return (
    <LoaderContext.Provider value={{ isLoaded, markAsLoaded }}>
      {children}
    </LoaderContext.Provider>
  );
};
