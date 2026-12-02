// @ts-check
// Tests de bout en bout de la maquette. Chaque test part d'une page neuve
// (l'état de la boutique vit uniquement en mémoire).
const { test, expect } = require('@playwright/test');

/** Collecte les erreurs JavaScript de la page pour les vérifier en fin de test. */
function surveillerErreurs(page) {
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  return erreurs;
}

async function entrer(page) {
  await page.goto('./');
  await page.getByRole('button', { name: "Oui, j'ai 18 ans ou plus" }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText("L'arrivage");
}

async function ajouterAuPanier(page, nom) {
  await page.getByRole('button', { name: new RegExp(nom) }).first().click();
  await page.getByRole('button', { name: 'Ajouter au panier' }).click();
  await expect(page.getByRole('heading', { name: 'Panier' })).toBeVisible();
}

async function remplirLivraison(page) {
  await page.getByLabel('Nom et prénom').fill('Cliente Test');
  await page.getByLabel('Téléphone').fill('07 12 34 56 78');
  await page.getByLabel('Commune ou ville').selectOption('0') // Cocody;
  await page.getByLabel('Quartier et rue').fill('Riviera 2');
  await page.locator('#f-accept').check();
}

test('la vérification d’âge bloque les mineures', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#cart-btn')).toBeHidden();
  await page.getByRole('button', { name: 'Non' }).click();
  await expect(page.getByText('réservé aux personnes majeures')).toBeVisible();
});

test('parcours d’achat complet, puis commande visible côté propriétaire', async ({ page }) => {
  const erreurs = surveillerErreurs(page);
  await entrer(page);
  await ajouterAuPanier(page, 'Créoles dorées');
  await expect(page.locator('#cart-n')).toHaveText('1');
  await page.getByRole('button', { name: 'Commander' }).click();

  await remplirLivraison(page);
  // Total = 6 500 (article) + 1 500 (Cocody)
  const valider = page.getByRole('button', { name: /Valider et payer/ });
  await expect(valider).toContainText('8 000 FCFA');
  await valider.click();

  await expect(page.locator('#timer')).toHaveText(/^1[45]:\d\d$/);
  await page.getByRole('button', { name: 'Wave' }).click();
  await page.getByRole('button', { name: 'Simuler : paiement réussi' }).click();
  await expect(page.getByRole('heading', { name: /Merci/ })).toBeVisible();
  await expect(page.locator('#cart-n')).toHaveText('0');

  await page.locator('#mode-admin').click();
  await page.getByRole('button', { name: 'Commandes', exact: true }).click();
  await expect(page.locator('.ord', { hasText: 'Cliente Test' })).toContainText('Payée');
  expect(erreurs).toEqual([]);
});

test('le formulaire de livraison signale les champs manquants', async ({ page }) => {
  await entrer(page);
  await ajouterAuPanier(page, 'Créoles dorées');
  await page.getByRole('button', { name: 'Commander' }).click();
  await page.getByRole('button', { name: /Valider et payer/ }).click();
  await expect(page.getByRole('alert')).toContainText('Il manque : nom, téléphone');
});

test('une réservation expirée remet l’article en vente', async ({ page }) => {
  await entrer(page);
  await ajouterAuPanier(page, 'Robe portefeuille en wax');
  await page.getByRole('button', { name: 'Commander' }).click();
  await remplirLivraison(page);
  await page.getByRole('button', { name: /Valider et payer/ }).click();
  await page.getByRole('button', { name: 'Faire expirer la réservation' }).click();
  await expect(page.getByRole('alert')).toContainText('a expiré');

  await page.getByRole('button', { name: /Continuer mes achats/ }).click();
  await expect(page.locator('.card', { hasText: 'Robe portefeuille en wax' })).toContainText('Pièce unique');
});

test('une pièce achetée par une autre cliente passe à « Vendu »', async ({ page }) => {
  await entrer(page);
  await page.getByRole('button', { name: /Robe portefeuille en wax/ }).click();
  await page.getByRole('button', { name: /simuler une autre cliente/ }).click();
  await expect(page.getByRole('button', { name: 'Vendu', exact: true })).toBeDisabled();
});

test('sécurité : un nom d’article piégé n’exécute pas de code (XSS)', async ({ page }) => {
  const piege = '<img src=x onerror="window.__xss=1">Robe piégée';
  await page.goto('./');
  await page.getByRole('button', { name: "Oui, j'ai 18 ans ou plus" }).click();

  // La propriétaire publie un article dont le nom contient du HTML
  await page.locator('#mode-admin').click();
  await page.getByRole('button', { name: 'Ajouter un article' }).click();
  await page.getByLabel("Nom de l'article").fill(piege);
  await page.getByLabel('Prix (FCFA)').fill('10000');
  await page.getByLabel('Tailles et quantités').fill('M=1');
  await page.getByRole('button', { name: "Publier l'article" }).click();

  // Une cliente le met au panier…
  await page.locator('#mode-client').click();
  await page.getByRole('button', { name: /Robe piégée/ }).first().click();
  await page.getByRole('button', { name: 'Ajouter au panier' }).click();

  // …puis la propriétaire le retire du stock : le panier affiche un avertissement avec le nom
  await page.locator('#mode-admin').click();
  await page.getByRole('button', { name: 'Catalogue' }).click();
  await page.locator('.cat-row', { hasText: 'Robe piégée' }).getByRole('button', { name: 'Retirer une pièce M' }).click();
  await page.locator('#mode-client').click();
  await page.locator('#cart-btn').click();
  await expect(page.locator('.warnbox')).toContainText(piege);

  expect(await page.evaluate(() => /** @type {any} */ (window).__xss)).toBeUndefined();
});
