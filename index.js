// -----------------------------------------------------------------------------
// Entry point: wires the SDK to the tariff device, scene actions, widgets and
// the delegated energy contract. Handlers are registered BEFORE connect().
// The SDK reads GLADYS_HOST_API_URL / GLADYS_INTEGRATION_TOKEN by itself.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices, createPoller } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';
import { energyPricePerKwh, priceIntervals } from './src/tariff.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
});

// Gladys polls once a minute at most; the poller applies the user's interval.
const pollDevice = createPoller();
gladys.onPoll(async (device) => {
  await pollDevice(gladys, device, config);
});

// Manifest actions: buttons of the Configuration screen.
for (const blueprint of DEVICE_BLUEPRINTS) {
  for (const [actionKey, handler] of Object.entries(blueprint.actions ?? {})) {
    gladys.onAction(actionKey, (fields) => handler(gladys, { fields, config }));
  }
}

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
}

// Energy contract (pricing_mode "delegated"): Gladys sends half-hour intervals,
// we price them with the configured tariff. Deterministic: a retry gives the
// same answer.
gladys.onEnergyPrice(({ intervals }) => priceIntervals(config, intervals));
gladys.onEnergyCurrent(() => ({ price: energyPricePerKwh(config), label: 'Enovos + Creos' }));

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  const previous = config;
  config = normalizeConfig(newConfig);
  for (const blueprint of DEVICE_BLUEPRINTS) {
    await blueprint.onConfigChange?.(gladys, previous, config);
  }
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, siehe Logs der Integration.',
        es: 'Falló la inicialización, consulte los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Creos / Enovos Luxembourg integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
