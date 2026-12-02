import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import {
  estimateCost,
  energyPricePerKwh,
  priceIntervals,
  INTERVALS_PER_MONTH,
} from '../src/tariff.js';

const config = normalizeConfig({ energy_price: 0.2, grid_price: 0.1, power_price: 6 });

test('normalizeConfig returns the defaults, coerces strings and rejects bad prices', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
  assert.equal(normalizeConfig({ energy_price: '0.25' }).energy_price, 0.25);
  assert.equal(normalizeConfig({ grid_price: 'abc' }).grid_price, DEFAULT_CONFIG.grid_price);
  assert.equal(normalizeConfig({ power_price: -3 }).power_price, 0);
  assert.equal(normalizeConfig({ poll_frequency: '600' }).poll_frequency, 600);
});

test('energyPricePerKwh adds the energy and the grid price', () => {
  assert.equal(energyPricePerKwh(config), 0.3);
});

test('estimateCost splits energy, grid and power', () => {
  assert.deepEqual(estimateCost(config, { kwh: 10, powerKw: 5 }), {
    energy_cost: 2,
    grid_cost: 1,
    power_cost: 30,
    total_cost: 33,
  });
});

test('priceIntervals prices every interval once, with a share of the power component', () => {
  const intervals = [
    { starts_at: '2026-01-01T00:00:00Z', kwh: 1, max_power_kw: 2 },
    { starts_at: '2026-01-01T00:30:00Z', kwh: 0, max_power_kw: 0 },
  ];
  const priced = priceIntervals(config, intervals);
  assert.equal(priced.length, 2);
  assert.equal(priced[0].starts_at, intervals[0].starts_at);
  assert.equal(priced[0].cost, Number((0.3 + (2 * 6) / INTERVALS_PER_MONTH).toFixed(4)));
  assert.equal(priced[1].cost, 0);
  // Deterministic: a retry gives the same answer.
  assert.deepEqual(priceIntervals(config, intervals), priced);
});
