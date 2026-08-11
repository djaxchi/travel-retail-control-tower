# Travel Retail Control Tower

Maquette interactive haute-fidélité d'une plateforme d'analyse des audits mystère
réalisés en boutiques duty-free aéroportuaires.

**Démo en ligne :** https://djaxchi.github.io/travel-retail-control-tower/

## Périmètre

Prototype front-end destiné à illustrer le produit cible lors d'une présentation
client. Il n'y a ni backend, ni base de données, ni traitement réel de fichiers :
toutes les données sont simulées en mémoire.

## Écrans

| Écran | Contenu |
| --- | --- |
| Tableau de bord | KPI consolidés, évolution de la conformité, performance par région, aéroports à impact, anomalies récurrentes, alertes |
| Réseau | Navigation Région → Pays → Aéroport → Magasin |
| Audits | Filtrage avancé sur 128 audits, vues enregistrées, tri, pagination, export |
| Détail d'audit | Score global, critères par catégorie, photos justificatives, historique des visites |
| Médias | Galerie des preuves photographiques |
| Import & Exports | Dépôt de fichiers simulé, erreurs de validation, historique, modèles |
| Paramètres | Utilisateurs et rôles, référentiel, notifications, sécurité |

## Lancement en local

Aucune installation, aucune étape de build :

```
open index.html
```

## Choix techniques

- HTML, CSS et JavaScript natifs, sans dépendance externe ni CDN, afin que la
  maquette reste fonctionnelle hors ligne pendant une présentation.
- Graphiques dessinés en SVG et icônes regroupées dans un sprite intégré.
- Photos générées en SVG de façon déterministe, pour éviter toute image distante.
- Système de design piloté par variables CSS.

Conçu pour 1440 × 900. Points de rupture à 1240 px et 980 px.
