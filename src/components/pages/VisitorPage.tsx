import React, { useState } from 'react';

interface VisitorPageProps {
  onLogin: () => void;
  error?: string;
}

const sections = [
  { key: 'dashboard', label: 'Dashboard', icon: '⊞', description: 'Conoce nuestra plataforma de gestión de donaciones.' },
  { key: 'envios', label: 'Envíos', icon: '🚛', description: 'Consulta y gestiona el transporte de las donaciones.' },
  { key: 'acopios', label: 'Centros de Acopio', icon: '🏪', description: 'Conoce nuestra red de centros de acopio.' },
  { key: 'reportar', label: 'Solicitar Ayuda', icon: '➕', description: 'Accede a las funcionalidades de solicitud de ayuda según tus permisos.' },
  { key: 'donaciones', label: 'Donación', icon: '🤝', description: 'Participa en las iniciativas solidarias de Donatón.' }
];

export const VisitorPage: React.FC<VisitorPageProps> = ({ onLogin, error }) => {
  const [view, setView] = useState('dashboard');

  const current = sections.find(item => item.key === view) ?? sections[0];

  const buttonStyle: React.CSSProperties = {
    background: '#D85A30',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 20px',
    cursor: 'pointer',
    fontFamily: 'inherit'
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F5F4F0' }}>
      <nav aria-label="Navegación pública" style={{
        width: '220px',
        flexShrink: 0,
        background: '#fff',
        borderRight: '1px solid #eee',
        padding: '1rem'
      }}>
        <h2>🤝 Dona<span style={{ color: '#D85A30' }}>ton</span></h2>

        <p style={{ fontSize: '11px', color: '#888' }}>NAVEGACIÓN</p>

        {sections.map(item => (
          <button
            key={item.key}
            onClick={() => setView(item.key)}
            aria-current={view === item.key ? 'page' : undefined}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: '12px',
              marginBottom: '4px',
              border: 'none',
              borderRadius: '8px',
              background: view === item.key ? '#FAECE7' : 'transparent',
              color: view === item.key ? '#993C1D' : '#5F5E5A',
              cursor: 'pointer'
            }}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </nav>

      <main aria-label="Contenido principal" style={{
        flex: 1,
        minWidth: 0,
        padding: '2rem'
      }}>
        <header style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '2rem'
        }}>
          <span style={{ color: '#993C1D', background: '#FAECE7', padding: '8px 12px', borderRadius: '8px' }}>
            Visitante
          </span>

          <button onClick={onLogin} style={buttonStyle}>
            Iniciar sesión
          </button>
        </header>

        <h1>{view === 'dashboard' ? 'Bienvenido a Donatón' : current.label}</h1>
        <p style={{ color: '#666' }}>{current.description}</p>

        <div style={{
          background: '#FAECE7',
          color: '#993C1D',
          padding: '1rem',
          borderRadius: '10px',
          margin: '1.5rem 0'
        }}>
          Estás navegando como visitante. Inicia sesión para acceder a los datos reales y realizar operaciones autorizadas.
        </div>

        {error && <p role="alert" style={{ color: '#D32F2F' }}>{error}</p>}

        {view === 'dashboard' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem'
          }}>
            {['Envíos en preparación', 'Envíos en ruta', 'Entregados', 'Necesidades pendientes'].map(label => (
              <div key={label} style={{
                background: '#fff',
                borderRadius: '12px',
                padding: '1.5rem'
              }}>
                <p style={{ color: '#777', fontSize: '13px' }}>{label}</p>
                <h2>—</h2>
                <small>Requiere autenticación</small>
              </div>
            ))}
          </div>
        )}

        <section style={{
          background: '#fff',
          padding: '2rem',
          borderRadius: '12px'
        }}>
          <h2>{view === 'dashboard' ? 'Gestión de donaciones' : current.label}</h2>
          <p>Inicia sesión para acceder a las funcionalidades disponibles para tu cuenta.</p>

          <button onClick={onLogin} style={buttonStyle}>
            Acceder a Donatón
          </button>

          <p style={{ fontSize: '12px', color: '#777' }}>
            Autenticación segura mediante Amazon Cognito
          </p>
        </section>
      </main>
    </div>
  );
};

export default VisitorPage;