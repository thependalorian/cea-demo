/**
 * OnsenUI Provider Component
 * Provides Onsen UI initialization and context
 * Location: /components/ui/onsen-provider.tsx
 */

import React, { ReactNode, useEffect } from 'react';

interface OnsenProviderProps {
  children: ReactNode;
}

export const OnsenProvider: React.FC<OnsenProviderProps> = ({ children }) => {
  useEffect(() => {
    // Initialize Onsen UI when component mounts
    if (typeof window !== 'undefined') {
      // Onsen UI is already imported via CSS, so we just need to ensure it's ready
      console.log('Onsen UI initialized');
    }
  }, []);

  return <>{children}</>;
};

export default OnsenProvider;
