import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { TARIFF_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const gladys = createFakeGladys();
const config = normalizeConfig();
const getContent = () =>
  WIDGETS[TARIFF_STATUS_WIDGET].get(gladys, {
    settings: {},
    language: 'en',
    units: 'metric',
    config,
  });

test('the tariff_status content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the live tile references a feature the integration publishes', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature));
  }
});

test('the status rows show the configured prices', async () => {
  const status = (await getContent()).components.find((c) => c.type === 'status');
  assert.ok(status.items.some((item) => item.value === '0.25 €/kWh'));
});

test('refreshWidgets nudges every widget without throwing', () => {
  refreshWidgets(createFakeGladys());
});
