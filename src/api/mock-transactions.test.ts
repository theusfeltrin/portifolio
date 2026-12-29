import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockFetch } from './mock-transactions';

const USER_A = '11111111-1111-4111-8111-111111111111';
const USER_B = '22222222-2222-4222-8222-222222222222';
const body = JSON.stringify({ type: 'DEPOSIT', amount: 10, currency: 'brl' });

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
    clear: () => data.clear(),
    key: (i) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

// o mock espera 120–400 ms por resposta; o relógio falso pula essa espera
async function call(path: string, init: RequestInit = {}, userId = USER_A) {
  const headers = new Headers(init.headers);
  if (!headers.has('x-api-key')) headers.set('x-api-key', 'demo-key');
  if (!headers.has('x-user-id')) headers.set('x-user-id', userId);
  const pending = mockFetch(path, { ...init, headers });
  await vi.advanceTimersByTimeAsync(500);
  const res = await pending;
  return { status: res.status, json: await res.json() };
}

const create = (key: string, payload = body, userId = USER_A) =>
  call(
    '/transactions',
    { method: 'POST', headers: { 'Idempotency-Key': key }, body: payload },
    userId,
  );

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('sessionStorage', memoryStorage());
});

afterEach(async () => {
  // esvazia a janela de rate limit, que é global ao módulo
  await vi.advanceTimersByTimeAsync(61_000);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('mockFetch', () => {
  it('valida headers na mesma ordem do backend', async () => {
    const noKey = await call('/transactions', {
      headers: { 'x-api-key': '' },
    });
    expect(noKey.status).toBe(401);

    const badUser = await call('/transactions', {}, 'nao-e-uuid');
    expect(badUser).toMatchObject({
      status: 400,
      json: { error: 'INVALID_USER_ID' },
    });
  });

  it('cria transação e normaliza a moeda', async () => {
    const res = await create('k1');
    expect(res.status).toBe(201);
    expect(res.json.data).toMatchObject({
      user_id: USER_A,
      currency: 'BRL',
      status: 'COMPLETED',
    });
  });

  it('exige Idempotency-Key', async () => {
    const res = await call('/transactions', { method: 'POST', body });
    expect(res.json.error).toBe('MISSING_IDEMPOTENCY_KEY');
  });

  it('repete a mesma resposta para a mesma chave e corpo', async () => {
    const first = await create('k1');
    const replay = await create('k1');
    expect(replay).toEqual(first);

    const list = await call('/transactions');
    expect(list.json.pagination.total).toBe(1);
  });

  it('devolve 422 ao reusar a chave com outro corpo', async () => {
    await create('k1');
    const res = await create(
      'k1',
      JSON.stringify({ type: 'DEPOSIT', amount: 99, currency: 'BRL' }),
    );
    expect(res).toMatchObject({
      status: 422,
      json: { error: 'IDEMPOTENCY_KEY_REUSED' },
    });
  });

  it('valida o corpo com details por campo', async () => {
    const res = await create(
      'k1',
      JSON.stringify({ type: 'X', amount: 0, currency: 'reais' }),
    );
    expect(res.status).toBe(400);
    expect(Object.keys(res.json.details).sort()).toEqual([
      'amount',
      'currency',
      'type',
    ]);
  });

  it('isola transações por x-user-id', async () => {
    const { json } = await create('k1');
    const other = await call(`/transactions/${json.data.id}`, {}, USER_B);
    expect(other.status).toBe(404);

    const own = await call(`/transactions/${json.data.id}`);
    expect(own.json.data.id).toBe(json.data.id);

    const otherList = await call('/transactions', {}, USER_B);
    expect(otherList.json.items).toEqual([]);
  });

  it('pagina e limita pageSize a 100', async () => {
    for (let i = 0; i < 3; i++) await create(`k${i}`);

    const page2 = await call('/transactions?page=2&pageSize=2');
    expect(page2.json.items).toHaveLength(1);
    expect(page2.json.pagination).toEqual({
      page: 2,
      pageSize: 2,
      total: 3,
      totalPages: 2,
    });

    const big = await call('/transactions?pageSize=500');
    expect(big.json.pagination.pageSize).toBe(100);
  });

  it('aplica rate limit de 60 requisições por minuto', async () => {
    for (let i = 0; i < 60; i++) await call('/transactions');
    const res = await call('/transactions');
    expect(res.status).toBe(429);
    expect(res.json.retryAfter).toBeGreaterThan(0);
  });
});
