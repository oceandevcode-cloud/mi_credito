import assert from 'node:assert/strict';
import test from 'node:test';
import type { Promoter } from '../types/credit.ts';
import {
  buildPromoterSearch,
  EMPTY_PROMOTER_FILTERS,
  filterPromoters,
  getPromoterFilterOptions,
  parsePromoterFilters,
} from '../utils/promoters/promoterDirectory.ts';

function promoter(id: string, overrides: Partial<Promoter> = {}): Promoter {
  return {
    id,
    name: `Ejecutivo ${id}`,
    birthDate: '1990-03-14',
    curp: 'RUMA900314MVZZRN05',
    phone: '9231234567',
    street: 'Av. Juárez 120',
    neighborhood: 'Centro',
    municipality: 'Minatitlán',
    postalCode: '96700',
    ...overrides,
  };
}

const PROMOTERS = [
  promoter('PR-001', { name: 'Ana Ruiz', municipality: 'Minatitlán', curp: 'RUMA900314MVZZRN05' }),
  promoter('PR-002', { name: 'Luis Vega', municipality: 'Agua Dulce', phone: '9232345678', curp: 'VEGL850622HVZGRS09' }),
  promoter('PR-003', { name: 'Mariana Solís', municipality: 'Coatzacoalcos', phone: '9223456789' }),
];

test('promoter filters round-trip through the URL query and drop unknown keys', () => {
  const filters = { query: 'Ana', municipality: 'Minatitlán' };
  const search = buildPromoterSearch(filters);
  const params = new URLSearchParams(search);

  assert.deepEqual(parsePromoterFilters(params), filters);
  assert.equal(buildPromoterSearch(EMPTY_PROMOTER_FILTERS), '');
  assert.deepEqual(parsePromoterFilters(new URLSearchParams('?otro=1')), EMPTY_PROMOTER_FILTERS);
});

test('promoter filter options list unique sorted municipalities', () => {
  assert.deepEqual(getPromoterFilterOptions(PROMOTERS).municipalities, ['Agua Dulce', 'Coatzacoalcos', 'Minatitlán']);
  assert.deepEqual(getPromoterFilterOptions([]).municipalities, []);
});

test('filtering matches name, folio, CURP or phone and applies the municipality filter', () => {
  assert.deepEqual(filterPromoters(PROMOTERS, EMPTY_PROMOTER_FILTERS).map(item => item.id), ['PR-001', 'PR-002', 'PR-003']);
  assert.deepEqual(filterPromoters(PROMOTERS, { query: 'luis', municipality: '' }).map(item => item.id), ['PR-002']);
  assert.deepEqual(filterPromoters(PROMOTERS, { query: 'PR-003', municipality: '' }).map(item => item.id), ['PR-003']);
  assert.deepEqual(filterPromoters(PROMOTERS, { query: 'vegl', municipality: '' }).map(item => item.id), ['PR-002']);
  assert.deepEqual(filterPromoters(PROMOTERS, { query: '9223', municipality: '' }).map(item => item.id), ['PR-003']);
  assert.deepEqual(filterPromoters(PROMOTERS, { query: 'minatitlán', municipality: '' }).map(item => item.id), ['PR-001']);
  assert.deepEqual(filterPromoters(PROMOTERS, { query: '', municipality: 'Agua Dulce' }).map(item => item.id), ['PR-002']);
  assert.deepEqual(filterPromoters(PROMOTERS, { query: 'ana', municipality: 'Agua Dulce' }), []);
});
