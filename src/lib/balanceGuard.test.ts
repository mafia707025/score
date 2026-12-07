import test from 'node:test';
import assert from 'node:assert/strict';
import { isBalanceKnown, knownBalance, balanceText, canAfford } from './balanceGuard';
import type { MyProfile } from './playerApi';

function profileWith(balance: number | null): MyProfile {
  return {
    userId: 'u1',
    code: 'M-1001',
    fullName: 'لاعب',
    email: null,
    phone: null,
    gameHandle: null,
    role: 'player',
    balance,
  };
}

test('an unknown balance is never treated as zero or as affordable', () => {
  assert.equal(isBalanceKnown(null), false);
  assert.equal(isBalanceKnown(profileWith(null)), false);
  assert.equal(knownBalance(profileWith(null)), null);
  assert.equal(balanceText(profileWith(null)), '—');
  assert.equal(canAfford(profileWith(null), 100), false);
});

test('a known balance is shown and checked normally', () => {
  assert.equal(isBalanceKnown(profileWith(450)), true);
  assert.equal(knownBalance(profileWith(450)), 450);
  assert.equal(balanceText(profileWith(450)), '450 عملة');
  assert.equal(canAfford(profileWith(450), 100), true);
  assert.equal(canAfford(profileWith(40), 100), false);
  assert.equal(canAfford(profileWith(100), 100), true);
});

test('a zero balance is known and simply not enough', () => {
  assert.equal(isBalanceKnown(profileWith(0)), true);
  assert.equal(balanceText(profileWith(0)), '0 عملة');
  assert.equal(canAfford(profileWith(0), 100), false);
});
