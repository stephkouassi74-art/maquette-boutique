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

## Workflow (plugin atelier, activé via .claude/settings.json)
- Nouvelle fonctionnalité : `/livrer-fonctionnalite <demande ou n° d'issue>`
- Bug : `/corriger-bug <description>`
- Avant une mise en production : `/audit`, puis `/preparer-deploiement`
- Incident : `/incident <symptôme>`
- Sur GitHub : revue automatique des PR, `@claude` dans les issues et les PR, audit de sécurité chaque lundi,
  surveillance quotidienne du site en ligne.

## Interdits
- Jamais de push direct ni de force-push sur `main`, ni de fusion de PR sans accord humain.
- Jamais de secret (clé Jèko, token) dans le code : uniquement dans les secrets GitHub.
- Ne jamais désactiver ni supprimer un test pour faire passer la CI.
