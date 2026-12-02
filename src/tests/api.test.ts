
import {
  describe,
  test,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest';

import {
  apiFetch,
  logisticaApi,
  necesidadesApi,
  donacionesApi,
} from '../services/api';

import { userManager } from '../authConfig';

vi.mock('../authConfig', () => ({
  userManager: {
    getUser: vi.fn(),
  },
  logout: vi.fn(),
}));

const API_BASE = (
  import.meta.env.VITE_API_GATEWAY_URL ||
  'https://ocgu833ylc.execute-api.us-east-1.amazonaws.com'
).replace(/\/+$/, '');

const fetchMock = vi.fn();

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });

describe('Servicio API con Cognito', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.stubGlobal('fetch', fetchMock);

    vi.mocked(userManager.getUser).mockResolvedValue({
      access_token: 'test-access-token',
      expired: false,
    } as Awaited<ReturnType<typeof userManager.getUser>>);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('getEnvios devuelve datos correctamente', async () => {
    const data = [
      {
        id: 1,
        trackingNumber: 'TRK-123',
        estado: 'EN_RUTA',
      },
    ];

    fetchMock.mockResolvedValueOnce(jsonResponse(data));

    expect(await logisticaApi.getEnvios()).toEqual(data);

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE}/api/bff/logistica/envios`,
      expect.any(Object)
    );
  });

  test('crearEnvio realiza POST correctamente', async () => {
    const data = {
      donacionId: 1,
      centroAcopioOrigen: 'Centro A',
      destino: 'Comunidad B',
      tipoTransporte: 'TERRESTRE',
      descripcionCarga: 'Víveres',
    } as Parameters<typeof logisticaApi.crearEnvio>[0];

    fetchMock.mockResolvedValueOnce(
      jsonResponse({ id: 99, ...data }, 201)
    );

    const result = await logisticaApi.crearEnvio(data);

    expect(result.id).toBe(99);

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE}/api/bff/logistica/envios`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(data),
      })
    );
  });

  test('crearNecesidad devuelve estado pendiente', async () => {
    const data = {
      recursoNecesitado: 'Medicamentos',
      cantidad: 50,
      unidad: 'unidades',
      ubicacionGeografica: 'Sector Central',
    } as Parameters<typeof necesidadesApi.crearNecesidad>[0];

    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        id: 5,
        ...data,
        estado: 'PENDIENTE',
      }, 201)
    );

    const result =
      await necesidadesApi.crearNecesidad(data);

    expect(result.estado).toBe('PENDIENTE');
  });

  test('procesa errores devueltos por el backend', async () => {
    const error = {
      timestamp: '2026-06-21T12:00:00Z',
      status: 400,
      error: 'Bad Request',
      message: 'La cantidad solicitada no puede ser negativa.',
      path: '/api/bff/necesidades',
    };

    fetchMock.mockResolvedValueOnce(
      jsonResponse(error, 400)
    );

    await expect(
      necesidadesApi.getNecesidades()
    ).rejects.toEqual(error);
  });

  test('procesa errores sin cuerpo JSON', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response('Gateway Timeout', {
        status: 504,
        statusText: 'Gateway Timeout',
      })
    );

    await expect(
      donacionesApi.listarDonaciones()
    ).rejects.toMatchObject({
      status: 504,
      error: 'Gateway Timeout',
      message: 'Error inesperado. Intenta nuevamente.',
    });
  });

  test('envía el access token como Bearer', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse([]));

    await donacionesApi.listarDonaciones();

    const options = fetchMock.mock.calls[0][1];
    const headers = new Headers(options.headers);

    expect(headers.get('Authorization')).toBe(
      'Bearer test-access-token'
    );
  });

  test('rechaza solicitudes sin sesión', async () => {
    vi.mocked(userManager.getUser).mockResolvedValueOnce(null);

    await expect(
      donacionesApi.listarDonaciones()
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('rechaza tokens expirados', async () => {
    vi.mocked(userManager.getUser).mockResolvedValueOnce({
      access_token: 'expired-token',
      expired: true,
    } as Awaited<ReturnType<typeof userManager.getUser>>);

    await expect(
      donacionesApi.listarDonaciones()
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('procesa respuestas 204 sin contenido', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(null, { status: 204 })
    );

    await expect(
      apiFetch<void>('/api/bff/admin/kafka/topics/ep5.test', {
        method: 'DELETE',
      })
    ).resolves.toBeUndefined();
  });

  test('procesa respuestas 201 con cuerpo vacío', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(null, { status: 201 })
    );

    await expect(
      apiFetch<void>('/api/bff/admin/rabbitmq/queues', {
        method: 'POST',
        body: JSON.stringify({
          name: 'ep5.test',
          durable: true,
          autoDelete: false,
        }),
      })
    ).resolves.toBeUndefined();
  });
});
