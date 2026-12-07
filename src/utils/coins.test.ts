import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CASHOUT_MIN_COINS,
  CASHOUT_RATE,
  RECHARGE_PACKAGES,
  cashoutEgp,
  formatCoins,
  isValidCashoutMinCoins,
  isValidCashoutRate,
} from './coins';

test('formatCoins uses Arabic coin forms', () => {
  assert.equal(formatCoins(0), '0 عملة');
  assert.equal(formatCoins(1), '1 عملة');
  assert.equal(formatCoins(2), 'عملتان');
  assert.equal(formatCoins(5), '5 عملات');
  assert.equal(formatCoins(10), '10 عملات');
  assert.equal(formatCoins(11), '11 عملة');
  assert.equal(formatCoins(100), '100 عملة');
  assert.equal(formatCoins(5000), '5,000 عملة');
  assert.equal(formatCoins(null), '0 عملة');
});

test('cash-out rate is below 1.0 so nobody can buy and sell at the same price', () => {
  assert.equal(CASHOUT_RATE, 0.8);
  assert.equal(isValidCashoutRate(CASHOUT_RATE), true);
  assert.equal(isValidCashoutRate(1), false);
  assert.equal(isValidCashoutRate(1.2), false);
  assert.equal(isValidCashoutRate(0), false);
  assert.equal(cashoutEgp(100), 80);
  assert.equal(cashoutEgp(5000), 4000);
});

test('recharge packages match the owner spec', () => {
  assert.deepEqual(RECHARGE_PACKAGES, [
    { coins: 100, bonus: 0, total: 100 },
    { coins: 250, bonus: 25, total: 275 },
    { coins: 500, bonus: 75, total: 575 },
    { coins: 1000, bonus: 200, total: 1200 },
  ]);
  assert.equal(CASHOUT_MIN_COINS, 100);
  assert.equal(isValidCashoutMinCoins(CASHOUT_MIN_COINS), true);
  assert.equal(isValidCashoutMinCoins(5), false);
});
