import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import {
  buildCurl,
  buildPath,
  endpoints,
  initialForms,
  parseCreateForm,
  parseGetForm,
  parseListForm,
} from './endpoints';

// devolve a própria chave, então o teste vê qual mensagem foi escolhida
const t = ((key: string) => key) as unknown as TFunction;
const createForm = initialForms.create;

describe('parseCreateForm', () => {
  it('aceita o formulário inicial', () => {
    const { value, errors } = parseCreateForm(createForm, t);
    expect(errors).toEqual({});
    expect(value).toEqual({ type: 'DEPOSIT', amount: 250.5, currency: 'BRL' });
  });

  it('aceita vírgula decimal e moeda minúscula', () => {
    const { value, errors } = parseCreateForm(
      { ...createForm, amount: '10,25', currency: ' usd ' },
      t,
    );
    expect(errors).toEqual({});
    expect(value).toMatchObject({ amount: 10.25, currency: 'USD' });
  });

  it('marca cada campo inválido', () => {
    const { errors } = parseCreateForm(
      {
        ...createForm,
        amount: '0',
        currency: 'REAL',
        description: 'x'.repeat(256),
        metadata: '[1]',
      },
      t,
    );
    expect(Object.keys(errors).sort()).toEqual([
      'amount',
      'currency',
      'description',
      'metadata',
    ]);
  });

  it('rejeita metadata que não é JSON', () => {
    const { errors } = parseCreateForm({ ...createForm, metadata: '{' }, t);
    expect(errors.metadata).toBe('portfolio.playground.validation.metadata');
  });
});

describe('parseListForm', () => {
  it('rejeita página vazia e pageSize acima de 100', () => {
    const { errors } = parseListForm({ page: '', pageSize: '101' }, t);
    expect(Object.keys(errors).sort()).toEqual(['page', 'pageSize']);
  });

  it('aceita valores válidos', () => {
    expect(parseListForm({ page: '2', pageSize: '50' }, t)).toEqual({
      value: { page: 2, pageSize: 50 },
      errors: {},
    });
  });
});

describe('parseGetForm', () => {
  it('exige UUID', () => {
    expect(parseGetForm({ id: 'abc' }, t).errors.id).toBeDefined();
    const id = '11111111-1111-4111-8111-111111111111';
    expect(parseGetForm({ id: ` ${id} ` }, t)).toEqual({
      value: id,
      errors: {},
    });
  });
});

describe('buildPath / buildCurl', () => {
  it('usa padrões quando a lista está vazia', () => {
    const forms = { ...initialForms, list: { page: '', pageSize: '' } };
    expect(buildPath('list', forms)).toBe('/transactions?page=1&pageSize=20');
  });

  it('mostra :id enquanto o id está vazio', () => {
    expect(buildPath('get', initialForms)).toBe('/transactions/:id');
  });

  it('escapa aspas simples no corpo do cURL', () => {
    const forms = {
      ...initialForms,
      create: { ...createForm, description: "it's" },
    };
    const curl = buildCurl(endpoints[0], forms, t);
    expect(curl).toContain(`"description":"it'\\''s"`);
    expect(curl).not.toContain('demo-key');
  });
});
