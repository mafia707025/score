import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CASHOUT_MIN_COINS,
  CASHOUT_RATE,
  PAYPAL_COINS_PER_USD,
  PAYPAL_MIN_COINS,
  PAYPAL_MIN_USD,
  RECHARGE_PACKAGES,
  buildRechargeMessage,
  cashoutEgp,
  formatCoins,
  isValidCashoutMinCoins,
  isValidCashoutRate,
  paypalUsd,
  rechargeWhatsappUrl,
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

test('PayPal rate: 60 coins = $1, min $3 = 180 coins', () => {
  assert.equal(PAYPAL_COINS_PER_USD, 60);
  assert.equal(PAYPAL_MIN_USD, 3);
  assert.equal(PAYPAL_MIN_COINS, 180);
  assert.equal(paypalUsd(60), 1);
  assert.equal(paypalUsd(180), 3);
  assert.equal(paypalUsd(300), 5);
  assert.equal(paypalUsd(90), 1.5);
  assert.equal(paypalUsd(0), 0);
});

test('recharge WhatsApp message uses the real package and user code', () => {
  assert.equal(
    buildRechargeMessage(250, 25, 'M-1002'),
    'عايز أشحن باقة 250 عملة (+25 هدية) — 250 جنيه — كودي M-1002',
  );
  assert.equal(
    buildRechargeMessage(100, 0, 'M-1002'),
    'عايز أشحن باقة 100 عملة — 100 جنيه — كودي M-1002',
  );
  assert.equal(
    buildRechargeMessage(1000, 200, null),
    'عايز أشحن باقة 1000 عملة (+200 هدية) — 1000 جنيه',
  );
  const url = rechargeWhatsappUrl(buildRechargeMessage(250, 25, 'M-1002'));
  assert.ok(url.startsWith('https://wa.me/201060291032?text='));
  assert.ok(url.includes(encodeURIComponent('باقة 250 عملة')));
});

// من غير كود مفيش أي بديل في الرسالة — رقم الحساب الداخلي (uuid) ممنوع
// يظهر أو يتبعت، والرسالة بتتبعت من غير كود خالص لحد ما اللاعب يكمّل بياناته.
test('recharge message with no code never includes an account id', () => {
  const msg = buildRechargeMessage(100, 0, null);
  assert.ok(!msg.includes('كودي'));
  assert.ok(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(msg));
  assert.equal(msg, 'عايز أشحن باقة 100 عملة — 100 جنيه');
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
