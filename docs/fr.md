# Creos / Enovos Luxembourg

Tarifs Enovos et réseau Creos avec composante de puissance (2025), pour le Luxembourg.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Creos / Enovos Luxembourg** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez les prix de votre facture : énergie Enovos (€/kWh), réseau Creos (€/kWh) et composante de puissance Creos (€/kW de pointe mensuelle, par mois). Les prix ne sont **pas lus en ligne** (l'intégration n'appelle aucun réseau) : mettez-les à jour quand votre tarif change. Les valeurs par défaut sont indicatives.

## Utilisation

L'appareil **Tarif Enovos + Creos** publie deux capteurs : le prix total de l'énergie (Enovos + Creos, €/kWh) et le prix de la puissance. Ajoutez-le à vos tableaux de bord et graphiques. Le bouton **Afficher les prix utilisés** de l'onglet Configuration montre les valeurs lues. L'intégration propose aussi un modèle de contrat d'énergie, _Enovos + Creos (composante de puissance)_ : choisissez-le dans l'assistant de contrat et Gladys valorise votre consommation avec vos prix. La composante de puissance est facturée sur la pointe mensuelle ; ici chaque intervalle d'une demi-heure porte 1/1440 de sa propre pointe, une approximation.

## Scènes et tableaux de bord

- **Déclencheur** _Tarif mis à jour_ : émis quand vous modifiez un prix (filtre par composante : énergie, réseau, puissance). Variables : composante, prix total, prix puissance.
- **Action** _Estimer un coût d'énergie_ : coût de N kWh à une puissance de pointe ; sorties : coûts total, énergie, réseau et puissance.
- **Widget** _Tarif Luxembourg_ : prix utilisés et total par kWh.
