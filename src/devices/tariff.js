// -----------------------------------------------------------------------------
// Device: the Luxembourg TARIFF. Two read-only sensors that expose the prices
// the user configured, so dashboards, charts and scenes can use them.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { energyPricePerKwh } from '../tariff.js';

const DEVICE_TYPE = 'tariff';
const logger = createLogger({ name: DEVICE_TYPE });

// One tariff per installation: the platform id is the fixed supplier/grid pair.
const PLATFORM_DEVICE_ID = 'enovos-creos-lu';

export const TARIFF_UPDATED_TRIGGER = 'tariff_updated';

const FEATURE = { ENERGY_PRICE: 'energy-price', POWER_PRICE: 'power-price' };

// Config key behind each trigger `component` option.
const COMPONENTS = { energy: 'energy_price', grid: 'grid_price', power: 'power_price' };

const priceFeature = (name, externalId, max) => ({
  name,
  external_id: externalId,
  category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
  type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
  unit: DEVICE_FEATURE_UNITS.EURO,
  min: 0,
  max,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

export const tariff = {
  key: DEVICE_TYPE,
  sceneTriggers: [TARIFF_UPDATED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  /** External id of a feature, for the widget tiles. */
  featureExternalId(gladys, key) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(key);
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Enovos + Creos tariff',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        priceFeature('Energy price (€/kWh, Enovos + Creos)', ids.feature(FEATURE.ENERGY_PRICE), 10),
        priceFeature('Power price (€/kW/month, Creos)', ids.feature(FEATURE.POWER_PRICE), 100),
      ],
    };
  },

  // Manifest action: show the prices in use under the button.
  actions: {
    async show_tariff(gladys, { config }) {
      const total = energyPricePerKwh(config);
      return {
        en: `Energy ${total} €/kWh (Enovos + Creos), power ${config.power_price} €/kW/month.`,
        fr: `Énergie ${total} €/kWh (Enovos + Creos), puissance ${config.power_price} €/kW/mois.`,
        de: `Energie ${total} €/kWh (Enovos + Creos), Leistung ${config.power_price} €/kW/Monat.`,
        es: `Energía ${total} €/kWh (Enovos + Creos), potencia ${config.power_price} €/kW/mes.`,
      };
    },
  },

  async onPoll(gladys, config) {
    logger.info('Publishing the configured prices');
    await publishPrices(gladys, config);
  },

  /**
   * The user changed the prices: publish them and fire ONE scene event per
   * component that changed (one event per transition, never per poll).
   */
  async onConfigChange(gladys, previous, next) {
    await publishPrices(gladys, next);
    for (const [component, key] of Object.entries(COMPONENTS)) {
      if (previous[key] !== next[key]) {
        await gladys.publishSceneEvent(TARIFF_UPDATED_TRIGGER, {
          device: this.deviceExternalId(gladys),
          component,
          total_price: energyPricePerKwh(next),
          power_price: next.power_price,
        });
      }
    }
  },
};

export async function publishPrices(gladys, config) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  await gladys.publishStates([
    {
      device_feature_external_id: ids.feature(FEATURE.ENERGY_PRICE),
      state: energyPricePerKwh(config),
    },
    { device_feature_external_id: ids.feature(FEATURE.POWER_PRICE), state: config.power_price },
  ]);
}
