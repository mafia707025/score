import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyStoreItem, isGameCurrency, isRetiredPhysicalItem } from './store';

test('classifies FC Mobile coins by name', () => {
  assert.deepEqual(classifyStoreItem('1000 كوينز فيفا موبايل'), {
    kind: 'fc-mobile',
    amount: '1,000 كوينز',
    gameLabel: 'فيفا موبايل',
  });
  assert.deepEqual(classifyStoreItem('10000 كوينز فيفا موبايل'), {
    kind: 'fc-mobile',
    amount: '10,000 كوينز',
    gameLabel: 'فيفا موبايل',
  });
});

test('classifies 8 Ball Pool cash by name', () => {
  assert.deepEqual(classifyStoreItem('5000 كاش بلياردو موبايل'), {
    kind: 'pool',
    amount: '5,000 كاش',
    gameLabel: 'بلياردو موبايل',
  });
});

test('classifies voucher and badge as MuRex digital products', () => {
  assert.deepEqual(classifyStoreItem('قسيمة دخول بطولة مجانية'), {
    kind: 'voucher',
    amount: null,
    gameLabel: null,
  });
  assert.deepEqual(classifyStoreItem('شارة مميزة للبروفايل'), {
    kind: 'badge',
    amount: null,
    gameLabel: null,
  });
});

test('unknown and empty names fall back to a generic digital product', () => {
  assert.equal(classifyStoreItem('منتج جديد').kind, 'voucher');
  assert.equal(classifyStoreItem(null).kind, 'voucher');
  assert.equal(classifyStoreItem('').amount, null);
});

test('isGameCurrency is true only for game-currency kinds', () => {
  assert.equal(isGameCurrency('fc-mobile'), true);
  assert.equal(isGameCurrency('pool'), true);
  assert.equal(isGameCurrency('voucher'), false);
  assert.equal(isGameCurrency('badge'), false);
});

test('retired physical products are hidden from the digital store', () => {
  assert.equal(isRetiredPhysicalItem('قفاز بلياردو'), true);
  assert.equal(isRetiredPhysicalItem('طباشير بلياردو'), true);
  assert.equal(isRetiredPhysicalItem('1000 كاش بلياردو موبايل'), false);
  assert.equal(isRetiredPhysicalItem('شارة مميزة للبروفايل'), false);
  assert.equal(isRetiredPhysicalItem(null), false);
});
