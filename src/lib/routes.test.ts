import test from 'node:test';
import assert from 'node:assert/strict';
import { MORE_NAV_IDS, PRIMARY_NAV_IDS, ROUTES, isRouteId, parseRoute, routeHref, routeLabel } from './routes';

test('parseRoute: empty or bare hash opens home', () => {
  assert.equal(parseRoute(''), 'home');
  assert.equal(parseRoute('#'), 'home');
  assert.equal(parseRoute('#/'), 'home');
});

test('parseRoute: new hash routes', () => {
  assert.equal(parseRoute('#/home'), 'home');
  assert.equal(parseRoute('#/community'), 'community');
  assert.equal(parseRoute('#/explore'), 'explore');
  assert.equal(parseRoute('#/ideas'), 'ideas');
  assert.equal(parseRoute('#/projects'), 'projects');
  assert.equal(parseRoute('#/partner'), 'partner');
  assert.equal(parseRoute('#/challenges'), 'challenges');
  assert.equal(parseRoute('#/events'), 'events');
  assert.equal(parseRoute('#/messages'), 'messages');
  assert.equal(parseRoute('#/profile'), 'profile');
});

test('parseRoute: legacy plain anchors still work', () => {
  assert.equal(parseRoute('#home'), 'home');
  assert.equal(parseRoute('#ideas'), 'ideas');
  assert.equal(parseRoute('#messages'), 'messages');
});

test('parseRoute: unknown hash falls back to home', () => {
  assert.equal(parseRoute('#/unknown'), 'home');
  assert.equal(parseRoute('#/ideas/extra'), 'ideas');
  assert.equal(parseRoute('#/profile?tab=1'), 'profile');
});

test('parseRoute: frozen old routes fall back to home', () => {
  assert.equal(parseRoute('#/tournaments'), 'home');
  assert.equal(parseRoute('#/booking'), 'home');
  assert.equal(parseRoute('#/balance'), 'home');
  assert.equal(parseRoute('#/store'), 'home');
  assert.equal(parseRoute('#/exchange'), 'home');
  assert.equal(parseRoute('#/progress'), 'home');
});

test('routeHref builds deep links', () => {
  assert.equal(routeHref('home'), '#/home');
  assert.equal(routeHref('ideas'), '#/ideas');
  assert.equal(routeHref('messages'), '#/messages');
});

test('ROUTES covers every nav page once', () => {
  assert.equal(ROUTES.length, 9);
  for (const route of ROUTES) {
    assert.ok(isRouteId(route.id));
  }
  assert.deepEqual(
    ROUTES.map((r) => r.id),
    ['home', 'community', 'explore', 'ideas', 'projects', 'partner', 'challenges', 'events', 'messages'],
  );
});

test('primary + more nav split covers all nav routes exactly once', () => {
  assert.deepEqual([...PRIMARY_NAV_IDS, ...MORE_NAV_IDS].sort(), ROUTES.map((r) => r.id).sort());
  assert.equal(new Set([...PRIMARY_NAV_IDS, ...MORE_NAV_IDS]).size, ROUTES.length);
});

test('routeLabel returns Arabic labels', () => {
  assert.equal(routeLabel('home'), 'الرئيسية');
  assert.equal(routeLabel('partner'), 'ابحث عن شريك');
  assert.equal(routeLabel('profile'), 'بروفايلي');
});
