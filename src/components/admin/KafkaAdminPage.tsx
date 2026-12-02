
import React, { useState } from 'react';
import { kafkaAdminApi as api } from '../../services/adminApi';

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

export const KafkaAdminPage: React.FC = () => {
  const [name, setName] = useState('ep5.demo.final');
  const [topicQuery, setTopicQuery] = useState('donaciones.eventos.stream');
  const [group, setGroup] = useState('donaton-ms-donaciones');
  const [partitions, setPartitions] = useState(3);
  const [replicationFactor, setReplicationFactor] = useState(3);
  const [retentionMs, setRetentionMs] = useState(3600000);
  const [cleanupPolicy, setCleanupPolicy] = useState('delete');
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

  function reject(reason: string) {
    setMessage('');
    setError(reason);
    return false;
  }

  function checkName() {
    return validName.test(name) ||
      reject('Solo se pueden modificar tópicos con prefijo ep5.');
  }

  function checkPartitions() {
    return (
      Number.isInteger(partitions) &&
      partitions >= 1 &&
      partitions <= 12
    ) || reject('Las particiones deben ser un entero entre 1 y 12.');
  }

  function checkRetention() {
    return (
      Number.isInteger(retentionMs) &&
      retentionMs >= 60000 &&
      retentionMs <= 2592000000
    ) || reject('Retención permitida: 60000 a 2592000000 ms.');
  }

  function checkReplication() {
    return (
      Number.isInteger(replicationFactor) &&
      replicationFactor >= 1 &&
      replicationFactor <= 3
    ) || reject('El factor de replicación debe estar entre 1 y 3.');
  }

  return (
    <section>
      <h1>Administración Kafka</h1>
      <p style={{ marginBottom: '20px', color: '#78716C' }}>
        Gestión de tópicos, particiones, retención y grupos consumidores.
      </p>

      <fieldset disabled={loading} style={{ border: 0, padding: 0, margin: 0 }}>
        <div style={cardStyle}>
          <h2>Consultar infraestructura</h2>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button style={buttonStyle} onClick={() =>
              run(api.listTopics, 'Tópicos consultados')}>
              Listar tópicos
            </button>

            <button style={buttonStyle} onClick={() =>
              run(api.listGroups, 'Consumer groups consultados')}>
              Consumer groups
            </button>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
        }}>
          <div style={cardStyle}>
            <h2>Detalle de tópico</h2>

            <input style={inputStyle} value={topicQuery}
              aria-label="Tópico a consultar"
              onChange={e => setTopicQuery(e.target.value)} />

            <button style={buttonStyle} onClick={() =>
              run(
                () => api.describeTopic(topicQuery.trim()),
                'Detalle del tópico consultado'
              )
            }>Consultar particiones y réplicas</button>
          </div>

          <div style={cardStyle}>
            <h2>Detalle de consumidor</h2>

            <input style={inputStyle} value={group}
              aria-label="Grupo consumidor"
              onChange={e => setGroup(e.target.value)} />

            <button style={buttonStyle} onClick={() =>
              run(
                () => api.describeGroup(group.trim()),
                'Consumer group consultado'
              )
            }>Consultar offsets y lag</button>
          </div>
        </div>

        <div style={cardStyle}>
          <h2>Administrar tópico de prueba</h2>

          <label>Nombre del tópico</label>
          <input style={inputStyle} value={name}
            onChange={e => setName(e.target.value)} />

          <label>Número de particiones</label>
          <input style={inputStyle} type="number" min={1} max={12}
            value={partitions}
            onChange={e => setPartitions(Number(e.target.value))} />

          <label>Factor de replicación</label>
          <input style={inputStyle} type="number" min={1} max={3}
            value={replicationFactor}
            onChange={e => setReplicationFactor(Number(e.target.value))} />

          <label>Retención en milisegundos</label>
          <input style={inputStyle} type="number" min={60000} max={2592000000}
            value={retentionMs}
            onChange={e => setRetentionMs(Number(e.target.value))} />

          <label>Cleanup policy</label>
          <select style={inputStyle} value={cleanupPolicy}
            onChange={e => setCleanupPolicy(e.target.value)}>
            <option value="delete">Delete</option>
            <option value="compact">Compact</option>
            <option value="compact,delete">Compact + Delete</option>
          </select>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button style={buttonStyle} onClick={() => {
              if (checkName() && checkPartitions() &&
                  checkReplication() && checkRetention()) {
                void run(
                  () => api.createTopic({
                    name, partitions, replicationFactor, retentionMs,
                  }),
                  'Tópico creado correctamente'
                );
              }
            }}>Crear tópico</button>

            <button style={buttonStyle} onClick={() => {
              if (checkName() && checkPartitions()) {
                void run(
                  () => api.updatePartitions(name, partitions),
                  'Particiones actualizadas'
                );
              }
            }}>Aumentar particiones</button>

            <button style={buttonStyle} onClick={() => {
              if (checkName() && checkRetention()) {
                void run(
                  () => api.updateConfig(name, { retentionMs, cleanupPolicy }),
                  'Configuración actualizada'
                );
              }
            }}>Actualizar configuración</button>

            <button style={{ ...buttonStyle, background: '#B91C1C' }}
              onClick={() => {
                if (checkName() && confirm(`¿Eliminar ${name}?`)) {
                  void run(
                    () => api.deleteTopic(name),
                    'Tópico eliminado'
                  );
                }
              }}>Eliminar tópico</button>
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

export default KafkaAdminPage;
