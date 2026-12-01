
import React from 'react';
import { AuthProvider } from './AuthProvider';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/react-query';
import { IntlProviderWrapper } from '@/components/IntlProvider';

interface AppProvidersProps {
  children: React.ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <IntlProviderWrapper>{children}</IntlProviderWrapper>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};
