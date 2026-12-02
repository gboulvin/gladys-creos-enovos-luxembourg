// -----------------------------------------------------------------------------
// Tariff maths: pure functions, no I/O, so they are tested without Gladys.
//
// A Luxembourg bill adds up three things, all taken from the user's own bill
// (the prices change every year, so none is hard-coded as a fact):
//   - the Enovos energy price, per kWh;
//   - the Creos grid price per kWh;
//   - the Creos power component, per kW of monthly peak and per month (the
//     2025 grid tariff charges the peak power, not only the energy).
// -----------------------------------------------------------------------------

// Half-hours in a 30-day month: the power component is billed monthly on the
// peak, Gladys prices half-hour intervals, so each one carries 1/1440th of it.
export const INTERVALS_PER_MONTH = 48 * 30;

const round = (value, digits = 4) => Number(value.toFixed(digits));

/** Price of one kWh, Enovos energy + Creos grid, in euros. */
export function energyPricePerKwh(config) {
  return round(config.energy_price + config.grid_price);
}

/**
 * Cost of an energy amount at a given peak power.
 * @param {object} config normalized config
 * @param {{ kwh: number, powerKw?: number, months?: number }} usage `powerKw` is
 *   the monthly peak, `months` the share of a month the power charge covers.
 */
export function estimateCost(config, { kwh, powerKw = 0, months = 1 }) {
  const energy = kwh * config.energy_price;
  const grid = kwh * config.grid_price;
  const power = powerKw * config.power_price * months;
  return {
    energy_cost: round(energy),
    grid_cost: round(grid),
    power_cost: round(power),
    total_cost: round(energy + grid + power),
  };
}

/**
 * Price the half-hour intervals of a delegated energy contract. The power
 * component is prorated per interval from its own peak: an approximation of the
 * monthly peak billing, documented in docs/en.md.
 */
export function priceIntervals(config, intervals) {
  return intervals.map(({ starts_at: startsAt, kwh, max_power_kw: maxPowerKw }) => ({
    starts_at: startsAt,
    cost: estimateCost(config, {
      kwh,
      powerKw: maxPowerKw ?? 0,
      months: 1 / INTERVALS_PER_MONTH,
    }).total_cost,
    label: 'Enovos + Creos',
  }));
}
