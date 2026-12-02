# Creos / Enovos Luxembourg

Enovos-Energie- und Creos-Netztarife mit Leistungskomponente (2025) für Luxemburg.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Creos / Enovos Luxembourg** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie die Preise Ihrer Rechnung ein: Enovos-Energie (€/kWh), Creos-Netz (€/kWh) und Creos-Leistungskomponente (€/kW Monatsspitze pro Monat). Die Preise werden **nicht online abgerufen** (die Integration macht keine Netzwerkaufrufe): passen Sie sie bei Tarifänderungen an. Die Standardwerte sind nur Beispiele.

## Verwendung

Das Gerät **Enovos + Creos Tarif** veröffentlicht zwei Sensoren: den Gesamtenergiepreis (Enovos + Creos, €/kWh) und den Leistungspreis. Fügen Sie es Dashboards und Diagrammen hinzu. Die Schaltfläche **Verwendete Preise anzeigen** zeigt die gelesenen Werte. Die Integration bietet auch eine Energievertragsvorlage, _Enovos + Creos (Leistungskomponente)_: Wählen Sie sie im Vertragsassistenten, und Gladys bewertet Ihren Verbrauch mit Ihren Preisen. Die Leistungskomponente wird auf die Monatsspitze berechnet; hier trägt jedes Halbstundenintervall 1/1440 seiner eigenen Spitze, eine Näherung.

## Szenen und Dashboards

- **Auslöser** _Tarif aktualisiert_: wird ausgelöst, wenn Sie einen Preis ändern (Filter nach Komponente: Energie, Netz, Leistung). Variablen: Komponente, Gesamtpreis, Leistungspreis.
- **Aktion** _Energiekosten schätzen_: Kosten von N kWh bei einer Spitzenleistung; Ausgaben: Gesamt-, Energie-, Netz- und Leistungskosten.
- **Widget** _Tarif Luxemburg_: verwendete Preise und Summe pro kWh.
