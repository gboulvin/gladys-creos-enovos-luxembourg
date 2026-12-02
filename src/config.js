// -----------------------------------------------------------------------------
// Integration configuration: the tariff prices read on the user's bill.
//
// Defaults MUST stay consistent with the `default` values of the manifest
// `config_schema`. They are illustrative: the user edits them from the bill.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  energy_price: 0.18, // Enovos energy, €/kWh
  grid_price: 0.07, // Creos grid energy, €/kWh
  power_price: 4.5, // Creos power component, €/kW/month
  poll_frequency: 300,
};

const PRICE_KEYS = ['energy_price', 'grid_price', 'power_price'];

// A price is a finite number >= 0; anything else falls back to the default.
function toPrice(value, fallback) {
  const number = Number(value);
  return value !== undefined && value !== null && value !== '' && Number.isFinite(number)
    ? Math.max(0, number)
    : fallback;
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const config = { ...DEFAULT_CONFIG, ...raw };
  for (const key of PRICE_KEYS) {
    config[key] = toPrice(raw[key], DEFAULT_CONFIG[key]);
  }
  config.poll_frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return config;
}
