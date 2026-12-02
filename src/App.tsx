
import React, { useState } from 'react';
import { useAuth } from 'react-oidc-context';
import { logout } from './authConfig';

import { Sidebar } from './components/organisms/Sidebar';
import { DashboardPage } from './components/pages/DashboardPage';
import { EnviosPage } from './components/pages/EnviosPage';
import { NecesidadesPage } from './components/pages/NecesidadesPage';
import { ReportarPage } from './components/pages/ReportarPage';
import { DonacionesPage } from './components/pages';

import { RabbitAdminPage } from './components/admin/RabbitAdminPage';
import { KafkaAdminPage } from './components/admin/KafkaAdminPage';

type ViewKey =
  | 'dashboard'
  | 'envios'
  | 'necesidades'
  | 'reportar'
  | 'acopios'
  | 'donaciones'
  | 'rabbitmq'
  | 'kafka';

export const App: React.FC = () => {
  const auth = useAuth();
  const [view, setView] = useState<ViewKey>('dashboard');

  const claim = auth.user?.profile['cognito:groups'];

  const groups = Array.isArray(claim)
    ? claim
    : typeof claim === 'string'
      ? [claim]
      : [];

  const isAdmin = groups.includes('Admin');

  if (auth.isLoading || auth.activeNavigator) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        Cargando sesión...
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F5F4F0',
        }}
      >
        <div
          style={{
            background: '#fff',
            padding: '3rem',
            borderRadius: '16px',
            textAlign: 'center',
            boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
          }}
        >
          <h1>🤝 Donatón</h1>
          <p>Plataforma de gestión de donaciones</p>

          {auth.error && (
            <p style={{ color: '#D32F2F' }}>
              {auth.error.message}
            </p>
          )}

          <button
            onClick={() => void auth.signinRedirect()}
            style={{
              background: '#D85A30',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 24px',
              cursor: 'pointer',
              marginTop: '1rem',
            }}
          >
            Iniciar sesión
          </button>

          <p style={{ fontSize: '12px', color: '#777' }}>
            Autenticación segura mediante Amazon Cognito
          </p>
        </div>
      </div>
    );
  }

  const renderView = () => {
    if (
      ['necesidades', 'reportar', 'rabbitmq', 'kafka'].includes(view) &&
      !isAdmin
    ) {
      return <p>No tienes permisos de administrador.</p>;
    }

    switch (view) {
      case 'rabbitmq':
        return <RabbitAdminPage />;

      case 'kafka':
        return <KafkaAdminPage />;

      case 'envios':
        return <EnviosPage />;

      case 'necesidades':
        return <NecesidadesPage />;

      case 'reportar':
        return <ReportarPage />;

      case 'donaciones':
        return <DonacionesPage />;

      case 'acopios':
        return <p>Centros de acopio</p>;

      default:
        return (
          <DashboardPage
            onNavigate={(key: string) =>
              setView(key as ViewKey)
            }
          />
        );
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: '#F5F4F0',
      }}
    >
      <Sidebar
        activeKey={view}
        onNavigate={(key: string) =>
          setView(key as ViewKey)
        }
      />

      <main
        style={{
          marginLeft: '220px',
          padding: '2rem',
          flex: 1,
          minWidth: 0,
          minHeight: '100vh',
        }}
        aria-label="Contenido principal"
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '1.5rem',
          }}
        >
          <span>
            {auth.user?.profile.email}
          </span>

          <span
            style={{
              background: '#FAECE7',
              color: '#993C1D',
              padding: '5px 12px',
              borderRadius: '8px',
            }}
          >
            {isAdmin ? 'Admin' : 'User'}
          </span>

          <button
            onClick={() => void logout()}
            style={{
              background: '#D85A30',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 15px',
              cursor: 'pointer',
            }}
          >
            Cerrar sesión
          </button>
        </div>

        {renderView()}
      </main>
    </div>
  );
};

export default App;
