# Boutique en ligne — règles pour Claude et les agents

## Le projet
Maquette cliquable d'une boutique de mode / lingerie / accessoires en Côte d'Ivoire
(paiement Mobile Money via Jèko, livraison Abidjan + intérieur du pays).
Aujourd'hui : une seule page statique `index.html` (HTML + CSS + JS sans framework),
publiée sur GitHub Pages. Données d'exemple, paiement simulé.

## Commandes
- Installer : `npm ci` puis, hors conteneur Claude, `npx playwright install --with-deps chromium`
- Tester : `npm test` (Playwright, ordinateur + téléphone)
- Servir en local : `npm run serve` → http://localhost:4173

## Règles de code
- Toute la langue visible est en **français**.
- Toute donnée saisie (nom d'article, taille, nom de cliente, adresse…) passe par `esc()`
  avant d'être insérée dans du HTML. Jamais de `${variable}` brut dans un gabarit.
- Mobile d'abord : tester chaque écran à largeur téléphone.
- Couleurs via les variables CSS de `:root`, avec le thème sombre.
- Pas de nouvelle dépendance sans le justifier dans la PR.

## Workflow (à suivre pour toute nouvelle demande)
1. **architecte** : spécification et plan, validés par l'humain avant de coder.
2. **developpeur** : implémentation sur une branche `feat/...` ou `fix/...`.
3. **testeur** : tests Playwright pour chaque comportement nouveau ou corrigé.
4. **securite** : audit de la branche (XSS, données personnelles, paiement).
5. **relecteur** : revue finale, puis ouverture de la PR.
La skill `/livrer-fonctionnalite` enchaîne ces étapes.

## Interdits
- Jamais de push direct sur `main`, ni de fusion de PR sans accord humain.
- Jamais de secret (clé Jèko, token) dans le code : uniquement dans les secrets GitHub.
- Ne jamais désactiver ni supprimer un test pour faire passer la CI.
