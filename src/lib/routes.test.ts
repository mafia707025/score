import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES, isRouteId, parseRoute, routeHref } from './routes';

test('parseRoute: empty or bare hash opens tournaments', () => {
  assert.equal(parseRoute(''), 'tournaments');
  assert.equal(parseRoute('#'), 'tournaments');
  assert.equal(parseRoute('#/'), 'tournaments');
});

test('parseRoute: new hash routes', () => {
  assert.equal(parseRoute('#/tournaments'), 'tournaments');
  assert.equal(parseRoute('#/booking'), 'booking');
  assert.equal(parseRoute('#/balance'), 'balance');
  assert.equal(parseRoute('#/store'), 'store');
  assert.equal(parseRoute('#/exchange'), 'exchange');
  assert.equal(parseRoute('#/profile'), 'profile');
  assert.equal(parseRoute('#/progress'), 'progress');
});

test('parseRoute: legacy plain anchors still work', () => {
  assert.equal(parseRoute('#tournaments'), 'tournaments');
  assert.equal(parseRoute('#booking'), 'booking');
  assert.equal(parseRoute('#exchange'), 'exchange');
});

test('parseRoute: unknown hash falls back to tournaments', () => {
  assert.equal(parseRoute('#/unknown'), 'tournaments');
  assert.equal(parseRoute('#/store/extra'), 'store');
  assert.equal(parseRoute('#/profile?tab=1'), 'profile');
});

test('routeHref builds deep links', () => {
  assert.equal(routeHref('tournaments'), '#/tournaments');
  assert.equal(routeHref('exchange'), '#/exchange');
  assert.equal(routeHref('progress'), '#/progress');
});

test('ROUTES covers every nav page once', () => {
  assert.equal(ROUTES.length, 7);
  for (const route of ROUTES) {
    assert.ok(isRouteId(route.id));
  }
  assert.deepEqual(
    ROUTES.map((r) => r.id),
    ['tournaments', 'booking', 'balance', 'store', 'exchange', 'profile', 'progress'],
  );
});
