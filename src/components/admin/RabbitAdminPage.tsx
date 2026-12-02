
import React, { useState } from 'react';
import { rabbitAdminApi as api } from '../../services/adminApi';

const validName = /^ep5\.[a-zA-Z0-9._-]{1,80}$/;

const buttonStyle: React.CSSProperties = {
  background: '#D85A30',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  padding: '10px 16px',
  cursor: 'pointer',
};

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #E7E5E4',
  borderRadius: '12px',
  padding: '20px',
  marginBottom: '16px',
};

const inputStyle: React.CSSProperties = {
  padding: '10px',
  border: '1px solid #D6D3D1',
  borderRadius: '8px',
  width: '100%',
  marginBottom: '10px',
};

export const RabbitAdminPage: React.FC = () => {
  const [queue, setQueue] = useState('ep5.cola.demo');
  const [exchange, setExchange] = useState('ep5.exchange.demo');
  const [type, setType] = useState<'direct' | 'topic' | 'fanout'>('direct');
  const [routingKey, setRoutingKey] = useState('demo.evento');
  const [propertiesKey, setPropertiesKey] = useState('demo.evento');
  const [durable, setDurable] = useState(true);
  const [autoDelete, setAutoDelete] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function run(
    action: () => Promise<unknown>,
    success: string
  ) {
    setLoading(true);
    setError('');
    setMessage('');
    setResult(null);

    try {
      const response = await action();
      setResult(response ?? { success: true });
      setMessage(success);
    } catch (err) {
      const e = err as { status?: number; message?: string };
      setError(
        `${e.status ? `HTTP ${e.status}: ` : ''}${e.message || 'Error inesperado'}`
      );
    } finally {
      setLoading(false);
    }
  }

  function checkNames(...names: string[]) {
    if (names.every(name => validName.test(name))) {
      return true;
    }
    setMessage('');
    setError('Solo se permiten modificaciones de recursos con prefijo ep5.');
    return false;
  }

  return (
    <section>
      <h1>Administración RabbitMQ</h1>
      <p style={{ marginBottom: '20px', color: '#78716C' }}>
        Gestión de colas, exchanges y bindings del clúster.
      </p>

      <fieldset disabled={loading} style={{ border: 0, padding: 0, margin: 0 }}>
        <div style={cardStyle}>
          <h2>Consultar infraestructura</h2>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button style={buttonStyle} onClick={() =>
              run(api.status, 'Estado consultado')}>
              Estado
            </button>

            <button style={buttonStyle} onClick={() =>
              run(api.listQueues, 'Colas consultadas')}>
              Listar colas
            </button>

            <button style={buttonStyle} onClick={() =>
              run(api.listExchanges, 'Exchanges consultados')}>
              Listar exchanges
            </button>

            <button style={buttonStyle} onClick={() =>
              run(api.listBindings, 'Bindings consultados')}>
              Listar bindings
            </button>
          </div>
        </div>

        <div style={cardStyle}>
          <h2>Configuración</h2>

          <label>
            <input type="checkbox" checked={durable}
              onChange={e => setDurable(e.target.checked)} />
            {' '}Durable
          </label>

          <label style={{ marginLeft: '20px' }}>
            <input type="checkbox" checked={autoDelete}
              onChange={e => setAutoDelete(e.target.checked)} />
            {' '}Auto delete
          </label>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
        }}>
          <div style={cardStyle}>
            <h2>Colas</h2>

            <label>Nombre de la cola</label>
            <input style={inputStyle} value={queue}
              onChange={e => setQueue(e.target.value)} />

            <button style={buttonStyle} onClick={() => {
              if (checkNames(queue)) {
                void run(
                  () => api.createQueue({
                    name: queue, durable, autoDelete,
                  }),
                  'Cola creada correctamente'
                );
              }
            }}>Crear cola</button>

            <button style={{
              ...buttonStyle, background: '#B91C1C', marginLeft: '8px',
            }} onClick={() => {
              if (checkNames(queue) && confirm(`¿Eliminar ${queue}?`)) {
                void run(() => api.deleteQueue(queue), 'Cola eliminada');
              }
            }}>Eliminar</button>
          </div>

          <div style={cardStyle}>
            <h2>Exchanges</h2>

            <label>Nombre del exchange</label>
            <input style={inputStyle} value={exchange}
              onChange={e => setExchange(e.target.value)} />

            <label>Tipo</label>
            <select style={inputStyle} value={type}
              onChange={e =>
                setType(e.target.value as 'direct' | 'topic' | 'fanout')
              }>
              <option value="direct">Direct</option>
              <option value="topic">Topic</option>
              <option value="fanout">Fanout</option>
            </select>

            <button style={buttonStyle} onClick={() => {
              if (checkNames(exchange)) {
                void run(
                  () => api.createExchange({
                    name: exchange, type, durable, autoDelete,
                  }),
                  'Exchange creado correctamente'
                );
              }
            }}>Crear exchange</button>

            <button style={{
              ...buttonStyle, background: '#B91C1C', marginLeft: '8px',
            }} onClick={() => {
              if (checkNames(exchange) && confirm(`¿Eliminar ${exchange}?`)) {
                void run(
                  () => api.deleteExchange(exchange),
                  'Exchange eliminado'
                );
              }
            }}>Eliminar</button>
          </div>
        </div>

        <div style={cardStyle}>
          <h2>Bindings</h2>

          <p style={{ marginBottom: '10px' }}>
            Exchange: {exchange} → Cola: {queue}
          </p>

          <label>Routing key</label>
          <input style={inputStyle} value={routingKey}
            onChange={e => setRoutingKey(e.target.value)} />

          <button style={buttonStyle} onClick={() => {
            if (checkNames(exchange, queue)) {
              void run(
                () => api.createBinding({ exchange, queue, routingKey }),
                'Binding creado correctamente'
              );
            }
          }}>Crear binding</button>

          <div style={{ marginTop: '16px' }}>
            <label>Properties key del binding existente</label>
            <input style={inputStyle} value={propertiesKey}
              onChange={e => setPropertiesKey(e.target.value)} />

            <button style={{ ...buttonStyle, background: '#B91C1C' }}
              onClick={() => {
                if (checkNames(exchange, queue) && confirm('¿Eliminar binding?')) {
                  void run(
                    () => api.deleteBinding(exchange, queue, propertiesKey),
                    'Binding eliminado'
                  );
                }
              }}>Eliminar binding</button>
          </div>
        </div>
      </fieldset>

      {loading && <p>Procesando solicitud...</p>}

      {message && (
        <p role="status" style={{ color: '#166534', margin: '12px 0' }}>
          {message}
        </p>
      )}

      {error && (
        <p role="alert" style={{ color: '#B91C1C', margin: '12px 0' }}>
          {error}
        </p>
      )}

      {result !== null && (
        <div style={cardStyle}>
          <h2>Respuesta del servidor</h2>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </section>
  );
};

export default RabbitAdminPage;
