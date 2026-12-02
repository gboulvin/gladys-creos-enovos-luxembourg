import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { tariff } from '../src/devices/tariff.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ energy_price: 0.2, grid_price: 0.1, power_price: 6 });
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

test('estimate_cost returns exactly the declared outputs', async () => {
  const outputs = await SCENE_ACTIONS.estimate_cost(createFakeGladys(), {
    fields: { kwh: 10, power_kw: 5 },
    config,
  });
  assert.equal(outputs.total_cost, 33);
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'estimate_cost').outputs);
  assert.deepEqual(Object.keys(outputs).sort(), [...declared].sort());
});

test('estimate_cost fails on a negative amount', async () => {
  await assert.rejects(
    SCENE_ACTIONS.estimate_cost(createFakeGladys(), { fields: { kwh: -1 }, config }),
    /kwh/,
  );
});

test('tariff_updated data only carries keys the trigger declares', async () => {
  const gladys = createFakeGladys();
  await tariff.onConfigChange(gladys, normalizeConfig(), config);
  const trigger = manifest.scene_triggers.find((t) => t.key === 'tariff_updated');
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  const options = trigger.fields.find((f) => f.key === 'component').options.map((o) => o.value);
  assert.ok(gladys.fake.sceneEvents.length > 0);
  for (const { data } of gladys.fake.sceneEvents) {
    for (const [key, value] of Object.entries(data)) {
      assert.ok(declared.includes(key), `data.${key} is not declared`);
      assert.ok(value === null || typeof value !== 'object');
    }
    assert.ok(options.includes(data.component));
  }
});
