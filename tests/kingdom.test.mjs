import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

function loadScripts(globals, files) {
  const context = vm.createContext(globals);
  for (const name of files) {
    const source = readFileSync(new URL('../dist/' + name + '.js', import.meta.url), 'utf8');
    vm.runInContext(source, context, { filename: name + '.js' });
  }
  return expression => vm.runInContext(expression, context);
}

test('market checks the current purse and inventory on every trade', () => {
  const buttons = new Map();
  const status = {};
  const state = { trails: { crowns: 0 }, bag: { wood: 9, arrows: 0 } };
  const run = loadScripts({
    state, itemWords: { wood: 'wood', arrows: 'arrows', stone: 'stone' },
    menu: () => ({ append() {} }), bagElement: () => ({}),
    menuButton: (body, label, callback) => buttons.set(label, callback),
    $: () => status, save() {}, hud() {}
  }, ['crownreach']);

  run('marketMenu(marketMerchants[1])');
  const buy = buttons.get('Buy 8 arrows · 5 crowns');
  const sell = buttons.get('Sell 3 wood · 2 crowns');
  buy();
  assert.equal(state.bag.arrows, 0);
  for (let n = 0; n < 4; n++) sell();
  assert.equal(state.bag.wood, 0);
  assert.equal(state.trails.crowns, 6);
  buy();
  buy();
  assert.equal(state.trails.crowns, 1);
  assert.equal(state.bag.arrows, 8);
});

test('the western and eastern temple seals open the only path to the relic', () => {
  const run = loadScripts({ Art: { hash: () => 0 } }, ['vault-trials', 'underways', 'tide-temple', 'dungeons']);
  run('const state={expeditions:{}};activeDungeon=tideTemple;');
  function reachableTiles() {
    const pending = [[10, 12]];
    const seen = new Set();
    const reached = new Set();
    while (pending.length) {
      const [x, y] = pending.pop();
      const key = [x, y].join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      if (!run('dungeonCanStand(' + (x * 20 + 10) + ',' + (y * 20 + 10) + ')')) continue;
      reached.add(key);
      pending.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
    }
    return reached;
  }
  const initial = reachableTiles();
  assert(initial.has('3,6') && initial.has('17,6'));
  assert(!initial.has('10,2'));
  run('progressFor(tideTemple).stones[0]=true;');
  assert(!reachableTiles().has('10,2'));
  run('progressFor(tideTemple).stones[1]=true;');
  assert(reachableTiles().has('10,2'));
});
