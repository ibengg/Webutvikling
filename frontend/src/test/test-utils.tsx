/* eslint-disable @typescript-eslint/no-explicit-any */
// frontend/src/test/test-utils.tsx
/* eslint-disable react-refresh/only-export-components */
import React, { type ReactElement } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { MockLink} from '@apollo/client/testing';
import { InMemoryCache } from '@apollo/client';
import { MockedProvider } from '@apollo/client/testing/react';

// Create a test Apollo Client
export const createTestClient = () => {
  return {
    cache: new InMemoryCache(),
    defaultOptions: {
      watchQuery: {
        errorPolicy: 'all' as const,
      },
      query: {
        errorPolicy: 'all' as const,
      },
    },
  };
};

interface AllProvidersProps {
  children: React.ReactNode;
  mocks?: readonly MockLink.MockedResponse<any, any>[];
}

// All providers wrapper
export function AllProviders({ 
  children, 
  mocks = []
}: AllProvidersProps) {
  return (
    <BrowserRouter>
      <MockedProvider mocks={mocks} >
        {children}
      </MockedProvider>
    </BrowserRouter>
  );
}

// Custom render function
export function customRender(
  ui: ReactElement,
  {
    mocks = [],
    ...renderOptions
  }: Omit<RenderOptions, 'wrapper'> & {
    mocks?: readonly MockLink.MockedResponse<any, any>[];
  } = {}
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <AllProviders mocks={mocks}>
        {children}
      </AllProviders>
    ),
    ...renderOptions,
  });
}

// Re-export everything from Testing Library
export * from '@testing-library/react';
export { customRender as render };

// Wait utilities
export const waitForLoadingToFinish = () => 
  new Promise(resolve => setTimeout(resolve, 0));