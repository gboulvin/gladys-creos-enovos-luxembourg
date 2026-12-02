// -----------------------------------------------------------------------------
// Dashboard widget: the prices in use. Declarative content rendered by the core.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { tariff } from './devices/tariff.js';
import { energyPricePerKwh } from './tariff.js';

const logger = createLogger({ name: 'widgets' });

export const TARIFF_STATUS_WIDGET = 'tariff_status';

export const WIDGETS = {
  [TARIFF_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${TARIFF_STATUS_WIDGET}`);
      return {
        // The computed rows only change with the config; index.js nudges the
        // widget then. The TTL is a safety net.
        ttl_seconds: 300,
        components: [
          {
            // Live tile bound to the published price feature.
            type: 'value',
            label: {
              en: 'Energy price',
              fr: 'Prix de l’énergie',
              de: 'Energiepreis',
              es: 'Precio de la energía',
            },
            icon: 'zap',
            device_feature: tariff.featureExternalId(gladys, 'energy-price'),
          },
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Enovos energy',
                  fr: 'Énergie Enovos',
                  de: 'Enovos-Energie',
                  es: 'Energía Enovos',
                },
                icon: 'zap',
                value: `${config.energy_price} €/kWh`,
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: { en: 'Creos grid', fr: 'Réseau Creos', de: 'Creos-Netz', es: 'Red Creos' },
                icon: 'activity',
                value: `${config.grid_price} €/kWh`,
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: {
                  en: 'Creos power',
                  fr: 'Puissance Creos',
                  de: 'Creos-Leistung',
                  es: 'Potencia Creos',
                },
                icon: 'gauge',
                value: `${config.power_price} €/kW`,
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: {
                  en: 'Total per kWh',
                  fr: 'Total par kWh',
                  de: 'Gesamt pro kWh',
                  es: 'Total por kWh',
                },
                icon: 'euro',
                value: `${energyPricePerKwh(config)} €/kWh`,
                color: WIDGET_COLORS.INFO,
              },
            ],
          },
        ],
      };
    },
  },
};

/** Ask the core to re-pull every widget now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
