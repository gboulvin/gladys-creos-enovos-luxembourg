# Creos / Enovos Luxembourg

Enovos energy and Creos grid tariffs with power component (2025), for Luxembourg.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Creos / Enovos Luxembourg** and click **Install**.
3. Wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the prices of your bill: Enovos energy (€/kWh), Creos grid (€/kWh) and Creos power component (€/kW of monthly peak, per month). The prices are **not fetched online** (the integration makes no network call): update them when your tariff changes. The defaults are only illustrative.

## Usage

The **Enovos + Creos tariff** device publishes two sensors: the total energy price (Enovos + Creos, €/kWh) and the power price. Add it to your dashboards and charts. The **Show the prices in use** button of the Configuration tab displays the values read. The integration also offers an energy contract template, _Enovos + Creos (power component)_: pick it in the contract wizard and Gladys prices your consumption with your prices. The power component is billed monthly on the peak; here each half-hour interval carries 1/1440th of its own peak, an approximation.

## Scenes and dashboards

- **Trigger** _Tariff updated_: fired when you change a price (filter by component: energy, grid, power). Variables: component, total price, power price.
- **Action** _Estimate an energy cost_: cost of N kWh at a peak power; outputs total, energy, grid and power costs.
- **Widget** _Luxembourg tariff_: prices in use and total per kWh.
