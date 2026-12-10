import { test } from 'node:test';
import assert from 'node:assert/strict';
import { StorageManager } from '../src/managers/StorageManager.js';
import { CrazyGamesSDK } from '../src/platform/CrazyGamesSDK.js';

function storage() {
  const contents = new Map();
  return { getItem: key => contents.get(key), setItem: (key, value) => contents.set(key, value) };
}

test('records, completed runs, settings, and resets survive reload', () => {
  const local = storage();
  let store = new StorageManager(local);
  assert.equal(store.recordHigh(250), true);
  assert.equal(store.recordHigh(200), false);
  store.finish({ score: { delivered: 2, errors: 1, bestCombo: 2 }, elapsed: 15, level: 2 });
  store.settings.muted = true;
  store.settings.music = 0.4;
  store.updateSettings();
  store = new StorageManager(local);
  assert.equal(store.stats.high, 250);
  assert.equal(store.stats.games, 1);
  assert.equal(store.stats.delivered, 2);
  assert.equal(store.stats.attempts, 3);
  assert.equal(store.settings.muted, true);
  assert.equal(store.settings.music, 0.4);
  store.resetStats();
  assert.equal(new StorageManager(local).stats.high, 0);
});

test('corrupt and blocked localStorage fall back safely', () => {
  const local = storage();
  local.setItem('parcel-panic/stats-v1', '{bad');
  local.setItem('parcel-panic/settings-v1', JSON.stringify({ music: 5, graphics: 'red' }));
  const store = new StorageManager(local);
  assert.equal(store.stats.high, 0);
  assert.equal(store.settings.music, 1);
  assert.equal(store.settings.graphics, 'high');
  const blocked = new StorageManager({ getItem() { throw Error(); }, setItem() { throw Error(); } });
  assert.equal(blocked.recordHigh(100), true);
  assert.equal(blocked.stats.high, 100);
});

test('ads default off and only a completed SDK callback yields success', async () => {
  let calls = 0;
  let callback = 'adError';
  const platform = { environment: 'crazygames', init() {}, ad: {
    requestAd(type, callbacks) {
      calls++;
      callbacks[callback]();
    },
  } };
  const bare = new CrazyGamesSDK(null, true);
  assert.equal(await bare.ad('rewarded'), false);
  const disabled = new CrazyGamesSDK(platform);
  await disabled.init();
  assert.equal(await disabled.ad('rewarded'), false);
  assert.equal(calls, 0);
  const enabled = new CrazyGamesSDK(platform, true);
  await enabled.init();
  assert.equal(await enabled.ad('rewarded'), false);
  callback = 'adFinished';
  assert.equal(await enabled.ad('rewarded'), true);
  assert.equal(calls, 2);
});
