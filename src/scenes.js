// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and keyed the same.
// Scene TRIGGERS are fired by the devices (see src/devices/tariff.js).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { estimateCost } from './tariff.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Cost of an amount of energy at a peak power, with the configured prices.
  // Returns the declared outputs; a scene author gates on them.
  async estimate_cost(gladys, { fields, config }) {
    logger.info(`Scene action estimate_cost <- ${fields.kwh} kWh, ${fields.power_kw ?? 0} kW`);
    const kwh = Number(fields.kwh);
    if (!Number.isFinite(kwh) || kwh < 0) {
      throw new Error('kwh must be a number >= 0');
    }
    const powerKw = Number(fields.power_kw ?? 0);
    return estimateCost(config, { kwh, powerKw: Number.isFinite(powerKw) ? powerKw : 0 });
  },
};
