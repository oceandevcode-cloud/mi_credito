import assert from 'node:assert/strict';
import { activateCredit, calculateInstallment, creditsForRole, isBusinessDay, nextPaymentDate } from './app/demo.mjs';

assert.equal(calculateInstallment(3500, 50), 175);
assert.equal(calculateInstallment(3000, 50) * 28, 4200);
assert.equal(calculateInstallment(1000.10, 50), 50.01);

assert.equal(isBusinessDay('2026-12-25', ['2026-12-25']), false);
assert.equal(isBusinessDay('2026-12-26', []), false);
assert.equal(isBusinessDay('2026-12-28', []), true);
assert.equal(nextPaymentDate('2026-12-18', 7, ['2026-12-25']), '2026-12-28');
assert.equal(nextPaymentDate('2026-12-18', 14, ['2027-01-01']), '2027-01-04');
assert.equal(nextPaymentDate('2026-12-24', 1, ['2026-12-25']), '2026-12-28');

const request = { id: 'MC-1', promoter: 'Ana Ruiz', pending: true, startDate: '2026-12-17' };
const otherCredit = { id: 'MC-2', promoter: 'Luis Vega' };
assert.deepEqual(creditsForRole([request, otherCredit], 'Ana Ruiz'), { active: [], requests: [request] });
assert.deepEqual(creditsForRole([request, otherCredit]), { active: [otherCredit], requests: [request] });
assert.equal(activateCredit(request, 'Ana Ruiz', '2026-12-18', 7, []), request);
const activeCredit = activateCredit(request, undefined, '2026-12-18', 7, ['2026-12-25']);
assert.equal(activeCredit.dueDate, '2026-12-28');
assert.deepEqual(creditsForRole([activeCredit, otherCredit], 'Ana Ruiz'), { active: [activeCredit], requests: [] });
