
import '@testing-library/jest-dom';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

vi.mock('react-oidc-context', () => ({
  useAuth: () => ({
    isLoading: false,
    isAuthenticated: true,
    activeNavigator: undefined,
    error: undefined,
    user: {
      access_token: 'test-access-token',
      expired: false,
      profile: {
        email: 'admin@example.com',
        'cognito:groups': ['Admin'],
      },
    },
    signinRedirect: vi.fn(),
    signoutRedirect: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
});
