
import { useState } from 'react';
import { useAuth } from 'react-oidc-context';

export function useAdminAuth() {
  const auth = useAuth();
  const [error, setError] = useState<string | null>(null);

  const authenticateAdmin = async (): Promise<boolean> => {
    setError(null);

    if (!auth.isAuthenticated) {
      await auth.signinRedirect();
      return false;
    }

    const claim = auth.user?.profile['cognito:groups'];

    const groups = Array.isArray(claim)
      ? claim
      : typeof claim === 'string'
        ? [claim]
        : [];

    if (!groups.includes('Admin')) {
      setError('No tienes permisos de administrador.');
      return false;
    }

    return true;
  };

  return {
    authenticateAdmin,
    loading: auth.isLoading,
    error,
  };
}
