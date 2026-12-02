
import { apiFetch } from './api';

// ─── RABBITMQ ─────────────────────────────────────

const RABBIT = '/api/bff/admin/rabbitmq';

export const rabbitAdminApi = {
  status: () =>
    apiFetch<unknown>(`${RABBIT}/status`),

  listQueues: () =>
    apiFetch<unknown>(`${RABBIT}/queues`),

  listExchanges: () =>
    apiFetch<unknown>(`${RABBIT}/exchanges`),

  listBindings: () =>
    apiFetch<unknown>(`${RABBIT}/bindings`),

  createQueue: (data: {
    name: string;
    durable: boolean;
    autoDelete: boolean;
  }) =>
    apiFetch<unknown>(`${RABBIT}/queues`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createExchange: (data: {
    name: string;
    type: 'direct' | 'topic' | 'fanout';
    durable: boolean;
    autoDelete: boolean;
  }) =>
    apiFetch<unknown>(`${RABBIT}/exchanges`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createBinding: (data: {
    exchange: string;
    queue: string;
    routingKey: string;
  }) =>
    apiFetch<unknown>(`${RABBIT}/bindings`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteQueue: (name: string) =>
    apiFetch<void>(
      `${RABBIT}/queues/${encodeURIComponent(name)}`,
      { method: 'DELETE' }
    ),

  deleteExchange: (name: string) =>
    apiFetch<void>(
      `${RABBIT}/exchanges/${encodeURIComponent(name)}`,
      { method: 'DELETE' }
    ),

  deleteBinding: (
    exchange: string,
    queue: string,
    propertiesKey: string
  ) => {
    const params = new URLSearchParams({
      exchange,
      queue,
      propertiesKey,
    });

    return apiFetch<void>(
      `${RABBIT}/bindings?${params.toString()}`,
      { method: 'DELETE' }
    );
  },
};

// ─── KAFKA ────────────────────────────────────────

const KAFKA = '/api/bff/admin/kafka';

export const kafkaAdminApi = {
  listTopics: () =>
    apiFetch<unknown>(`${KAFKA}/topics`),

  describeTopic: (name: string) =>
    apiFetch<unknown>(
      `${KAFKA}/topics/${encodeURIComponent(name)}`
    ),

  listGroups: () =>
    apiFetch<unknown>(`${KAFKA}/groups`),

  describeGroup: (groupId: string) =>
    apiFetch<unknown>(
      `${KAFKA}/groups/${encodeURIComponent(groupId)}`
    ),

  createTopic: (data: {
    name: string;
    partitions: number;
    replicationFactor: number;
    retentionMs: number;
  }) =>
    apiFetch<unknown>(`${KAFKA}/topics`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updatePartitions: (
    name: string,
    partitions: number
  ) =>
    apiFetch<unknown>(
      `${KAFKA}/topics/${encodeURIComponent(name)}/partitions`,
      {
        method: 'PATCH',
        body: JSON.stringify({ partitions }),
      }
    ),

  updateConfig: (
    name: string,
    data: {
      retentionMs: number;
      cleanupPolicy?: string;
    }
  ) =>
    apiFetch<unknown>(
      `${KAFKA}/topics/${encodeURIComponent(name)}/config`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    ),

  deleteTopic: (name: string) =>
    apiFetch<void>(
      `${KAFKA}/topics/${encodeURIComponent(name)}`,
      { method: 'DELETE' }
    ),
};
