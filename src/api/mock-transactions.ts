/**
 * Implementação em memória da Transactions API, usada pelo playground
 * enquanto a API real não está publicada (sem VITE_API_BASE_URL).
 *
 * Segue o mesmo contrato do backend (claude/intregration.md): headers
 * obrigatórios, idempotência, validação com `details`, isolamento por
 * x-user-id, paginação e rate limit. Expõe uma função com a assinatura
 * do `fetch`, então o client HTTP é exatamente o mesmo nos dois modos.
 */
import type {
  ApiErrorBody,
  ApiErrorCode,
  Transaction,
  TransactionType,
} from '../types/transactions';

const STORAGE_KEY = 'mock-transactions-api';
const RATE_LIMIT = 60;
const RATE_WINDOW_MS = 60_000;
const TRANSACTION_TYPES: TransactionType[] = [
  'DEPOSIT',
  'WITHDRAWAL',
  'TRANSFER',
];
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface IdempotencyRecord {
  body: string;
  status: number;
  response: unknown;
}

interface MockState {
  transactions: Transaction[];
  idempotency: Record<string, IdempotencyRecord>;
}

let requestLog: number[] = [];

function loadState(): MockState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as MockState;
  } catch {
    // storage indisponível ou corrompido: começa vazio
  }
  return { transactions: [], idempotency: {} };
}

function saveState(state: MockState): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // sem storage o mock continua funcionando só em memória
  }
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function error(
  status: number,
  code: ApiErrorCode,
  message: string,
  extra: Partial<ApiErrorBody> = {},
): Response {
  return json(status, { error: code, message, ...extra });
}

const delay = () =>
  new Promise((resolve) => setTimeout(resolve, 120 + Math.random() * 280));

function validateCreate(payload: unknown) {
  const details: Record<string, string[]> = {};
  const add = (field: string, message: string) => {
    (details[field] ??= []).push(message);
  };

  if (
    typeof payload !== 'object' ||
    payload === null ||
    Array.isArray(payload)
  ) {
    add('body', 'o corpo deve ser um objeto JSON');
    return { details };
  }

  const p = payload as Record<string, unknown>;

  if (!TRANSACTION_TYPES.includes(p.type as TransactionType)) {
    add('type', `type deve ser um de: ${TRANSACTION_TYPES.join(', ')}`);
  }
  if (
    typeof p.amount !== 'number' ||
    !Number.isFinite(p.amount) ||
    p.amount <= 0
  ) {
    add('amount', 'amount deve ser maior que zero');
  }
  if (typeof p.currency !== 'string' || !/^[a-z]{3}$/i.test(p.currency)) {
    add('currency', 'currency deve seguir o padrão ISO 4217 (ex: BRL, USD)');
  }
  if (
    p.description !== undefined &&
    (typeof p.description !== 'string' || p.description.length > 255)
  ) {
    add('description', 'description deve ter no máximo 255 caracteres');
  }
  if (
    p.metadata !== undefined &&
    (typeof p.metadata !== 'object' ||
      p.metadata === null ||
      Array.isArray(p.metadata))
  ) {
    add('metadata', 'metadata deve ser um objeto');
  }

  return { details, payload: p };
}

function handleCreate(
  state: MockState,
  userId: string,
  headers: Headers,
  rawBody: string,
): Response {
  const key = headers.get('Idempotency-Key');
  if (!key) {
    return error(
      400,
      'MISSING_IDEMPOTENCY_KEY',
      'Header Idempotency-Key é obrigatório.',
    );
  }

  const scopedKey = `${userId}:${key}`;
  const previous = state.idempotency[scopedKey];
  if (previous) {
    if (previous.body !== rawBody) {
      return error(
        422,
        'IDEMPOTENCY_KEY_REUSED',
        'Idempotency-Key já utilizada com um corpo diferente.',
      );
    }
    return json(previous.status, previous.response);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    parsed = null;
  }

  const { details, payload } = validateCreate(parsed);
  let status: number;
  let response: unknown;

  if (!payload || Object.keys(details).length > 0) {
    status = 400;
    response = {
      error: 'VALIDATION_ERROR',
      message: 'Payload inválido.',
      details,
    };
  } else {
    const transaction: Transaction = {
      id: crypto.randomUUID(),
      user_id: userId,
      idempotency_key: key,
      type: payload.type as TransactionType,
      amount: Math.round((payload.amount as number) * 100) / 100,
      currency: (payload.currency as string).toUpperCase(),
      description: (payload.description as string | undefined) ?? null,
      status: 'COMPLETED',
      metadata:
        (payload.metadata as Record<string, unknown> | undefined) ?? null,
      created_at: new Date().toISOString(),
    };
    state.transactions.push(transaction);
    status = 201;
    response = { data: transaction };
  }

  state.idempotency[scopedKey] = { body: rawBody, status, response };
  saveState(state);
  return json(status, response);
}

function handleList(state: MockState, userId: string, url: URL): Response {
  const page = Math.max(
    1,
    Math.trunc(Number(url.searchParams.get('page') ?? 1)) || 1,
  );
  const pageSize = Math.min(
    100,
    Math.max(
      1,
      Math.trunc(Number(url.searchParams.get('pageSize') ?? 20)) || 20,
    ),
  );

  const own = state.transactions
    .filter((tx) => tx.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  return json(200, {
    items: own.slice((page - 1) * pageSize, page * pageSize),
    pagination: {
      page,
      pageSize,
      total: own.length,
      totalPages: Math.max(1, Math.ceil(own.length / pageSize)),
    },
  });
}

function handleGet(state: MockState, userId: string, id: string): Response {
  const transaction = UUID_PATTERN.test(id)
    ? state.transactions.find((tx) => tx.id === id && tx.user_id === userId)
    : undefined;

  return transaction
    ? json(200, { data: transaction })
    : error(404, 'TRANSACTION_NOT_FOUND', 'Transação não encontrada.');
}

export const mockFetch: typeof fetch = async (input, init = {}) => {
  await delay();

  const url = new URL(String(input), 'https://demo.local');
  const method = (init.method ?? 'GET').toUpperCase();
  const headers = new Headers(init.headers);

  // mesma ordem de validação do backend
  if (!headers.get('x-api-key')) {
    return error(401, 'UNAUTHORIZED', 'API key ausente ou inválida.');
  }

  const userId = headers.get('x-user-id')?.toLowerCase() ?? '';
  if (!UUID_PATTERN.test(userId)) {
    return error(
      400,
      'INVALID_USER_ID',
      'Header x-user-id deve ser um UUID válido.',
    );
  }

  const now = Date.now();
  requestLog = requestLog.filter((time) => now - time < RATE_WINDOW_MS);
  if (requestLog.length >= RATE_LIMIT) {
    const retryAfter = Math.ceil(
      (RATE_WINDOW_MS - (now - requestLog[0])) / 1000,
    );
    return error(
      429,
      'RATE_LIMIT_EXCEEDED',
      'Limite de requisições excedido.',
      {
        retryAfter,
      },
    );
  }
  requestLog.push(now);

  const state = loadState();
  const path = url.pathname.replace(/\/+$/, '');
  const match = path.match(/\/transactions(?:\/([^/]+))?$/);

  if (match && !match[1] && method === 'POST') {
    return handleCreate(state, userId, headers, String(init.body ?? ''));
  }
  if (match && !match[1] && method === 'GET') {
    return handleList(state, userId, url);
  }
  if (match && match[1] && method === 'GET') {
    return handleGet(state, userId, decodeURIComponent(match[1]));
  }

  return error(404, 'NOT_FOUND', 'Rota não encontrada.');
};
