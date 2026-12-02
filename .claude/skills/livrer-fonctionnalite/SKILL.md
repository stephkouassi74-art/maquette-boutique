---
name: livrer-fonctionnalite
description: Enchaîne tout le workflow d'une demande (conception, code, tests, sécurité, revue, PR) avec les agents du projet. Usage : /livrer-fonctionnalite <description de la demande ou n° d'issue>
---
# Livrer une fonctionnalité de bout en bout

Demande : $ARGUMENTS

1. **Conception** : lance l'agent `architecte`. Présente son plan à l'humain et **attends sa validation**
   (sauf pour un correctif de bug évident et limité).
2. **Branche** : `git checkout -b feat/<nom-court>` (ou `fix/...`) depuis `main` à jour.
3. **Code** : lance l'agent `developpeur` avec le plan validé.
4. **Tests** : lance l'agent `testeur` avec les critères d'acceptation. Tant que `npm test` échoue,
   renvoie le problème au `developpeur` (3 allers-retours maximum, sinon arrête et explique).
5. **Sécurité** : lance l'agent `securite` sur la branche. Tout point critique ou haut doit être corrigé
   et couvert par un test avant de continuer.
6. **Revue** : lance l'agent `relecteur`. Corrige les points bloquants.
7. **PR** : commit, push de la branche, ouverture de la PR avec : résumé, critères d'acceptation,
   tests ajoutés, résultat de l'audit sécurité. **Ne fusionne pas** : la fusion revient à l'humain.
8. Rapport final court : lien de la PR, ce qui a été fait, ce qui reste à décider.
