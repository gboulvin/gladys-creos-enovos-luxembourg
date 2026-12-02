import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { TARIFF_UPDATED_TRIGGER, tariff } from '../src/devices/tariff.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig();

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(feature[column], undefined, `${feature.external_id}: ${column}`);
        assert.notEqual(feature[column], null, `${feature.external_id}: ${column}`);
      }
      assert.ok(feature.min <= feature.max);
    }
  }
});

test('findBlueprintByDevice routes by external_id', () => {
  const gladys = createFakeGladys();
  assert.equal(
    findBlueprintByDevice(gladys, { external_id: tariff.deviceExternalId(gladys) }),
    tariff,
  );
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('the poller publishes the prices, then skips until the interval elapsed', async () => {
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: tariff.deviceExternalId(gladys) };
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(gladys.fake.states.length, 2);
  assert.equal(await poll(gladys, device, config), false);
  assert.equal(await poll(gladys, { external_id: 'nope' }, config), false);
});

test('show_tariff answers in the four languages', async () => {
  const message = await tariff.actions.show_tariff(createFakeGladys(), { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /0\.25/);
  }
});

test('a price change fires one tariff_updated event per changed component', async () => {
  const gladys = createFakeGladys();
  const next = normalizeConfig({ energy_price: 0.3, power_price: 5 });
  await tariff.onConfigChange(gladys, config, next);
  const events = gladys.fake.sceneEvents;
  assert.deepEqual(
    events.map((e) => e.data.component),
    ['energy', 'power'],
  );
  assert.ok(events.every((e) => e.key === TARIFF_UPDATED_TRIGGER));
  assert.equal(events[0].data.device, tariff.deviceExternalId(gladys));
  // An unchanged config fires nothing.
  const quiet = createFakeGladys();
  await tariff.onConfigChange(quiet, config, config);
  assert.equal(quiet.fake.sceneEvents.length, 0);
});
