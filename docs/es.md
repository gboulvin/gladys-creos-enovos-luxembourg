# Creos / Enovos Luxembourg

Tarifas Enovos y de red Creos con componente de potencia (2025), para Luxemburgo.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Creos / Enovos Luxembourg** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca los precios de su factura: energía Enovos (€/kWh), red Creos (€/kWh) y componente de potencia Creos (€/kW de punta mensual, por mes). Los precios **no se leen en línea** (la integración no hace llamadas de red): actualícelos cuando cambie su tarifa. Los valores por defecto son solo orientativos.

## Uso

El dispositivo **Tarifa Enovos + Creos** publica dos sensores: el precio total de la energía (Enovos + Creos, €/kWh) y el precio de la potencia. Añádalo a sus paneles y gráficos. El botón **Mostrar los precios en uso** muestra los valores leídos. La integración ofrece también una plantilla de contrato de energía, _Enovos + Creos (componente de potencia)_: elíjala en el asistente de contratos y Gladys valorará su consumo con sus precios. El componente de potencia se factura sobre la punta mensual; aquí cada intervalo de media hora lleva 1/1440 de su propia punta, una aproximación.

## Escenas y paneles

- **Disparador** _Tarifa actualizada_: se emite al cambiar un precio (filtro por componente: energía, red, potencia). Variables: componente, precio total, precio de potencia.
- **Acción** _Estimar un coste de energía_: coste de N kWh a una potencia punta; salidas: costes total, energía, red y potencia.
- **Widget** _Tarifa Luxemburgo_: precios en uso y total por kWh.
