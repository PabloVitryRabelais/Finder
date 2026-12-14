# Recette client — Sprint 1

Les tests automatisés TA-001 à TA-010 se lancent depuis `api` avec `npm test`.
Ils utilisent MySQL, les routes Express et les données de démonstration. La base
doit être migrée et seedée. TA-005, TA-008, TA-009 et TA-010 créent des données
temporaires puis les suppriment pendant le test. Les autres tests ne modifient
pas les données, sauf certains cas complémentaires qui renvoient aux mêmes
valeurs déjà enregistrées. Le seed efface les données Finder de la base configurée : ne
le lancer que sur une base de test ou une base dont les données peuvent être
remplacées.

| ID     | Action                                                                                                 | Résultat attendu                                                                                                                               | Résultat obtenu le 2026-10-07                                                              | Exécutant |
| ------ | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------- |
| TA-001 | Ouvrir `GET /health`.                                                                                  | HTTP 200 et `{"statut":"ok"}`.                                                                                                                 | Réussi — HTTP 200 et statut `ok`.                                                          |
| TA-002 | Ouvrir `GET /hotels`.                                                                                  | HTTP 200 et une liste de 3 hôtels.                                                                                                             | Réussi — HTTP 200, 3 hôtels.                                                               |
| TA-003 | Ouvrir `GET /hotels/1`, puis `GET /hotels/999`.                                                        | La fiche répond 200 ; l'hôtel absent répond 404 avec une erreur JSON.                                                                          | Réussi — réponses 200 et 404 attendues.                                                    |
| TA-004 | Rechercher les chambres du `2026-10-10` au `2026-10-12`, puis du `2026-10-11` au `2026-10-13`.         | La chambre 4 est absente pendant le chevauchement avec la réservation confirmée (31 chambres), puis revient après la libération (32 chambres). | Réussi — 31 chambres sans l'id 4, puis 32 chambres avec l'id 4.                            |
| TA-005 | Créer un compte avec `POST /auth/register`.                                                            | HTTP 201 ; les informations publiques sont renvoyées sans mot de passe.                                                                        | Réussi — HTTP 201, compte temporaire nettoyé.                                              |
| TA-006 | Se connecter avec `POST /auth/login`, puis ouvrir `GET /me` avec le jeton.                             | HTTP 200 ; le jeton permet d'obtenir le profil du voyageur.                                                                                    | Réussi — connexion et profil HTTP 200.                                                     |
| TA-007 | Appeler `POST /reservations` avec le jeton d'un hôtelier.                                              | HTTP 403 : seul un voyageur peut créer une réservation.                                                                                        | Réussi — HTTP 403.                                                                         |
| TA-008 | Créer, modifier et supprimer une chambre avec un compte hôtelier.                                      | Les trois opérations réussissent.                                                                                                              | Réussi — création, modification et suppression HTTP 201/200 ; chambre temporaire nettoyée. |
| TA-009 | Créer une réservation, puis la chercher avec `GET /reservations/mine`.                                 | HTTP 201 ; la réservation appartient au voyageur et commence en `en_attente`.                                                                  | Réussi — réservation retrouvée, puis nettoyée.                                             |
| TA-010 | Un autre voyageur tente d'annuler la réservation ; l'hôtelier la confirme ; son propriétaire l'annule. | L'autre voyageur reçoit 403 ; confirmation et annulation par les rôles autorisés réussissent.                                                  | Réussi — 403 à l'autre voyageur, confirmation et annulation réussies.                      |

Les tests ont été exécutés avec `npm test` depuis `api` : **51 tests réussis,
0 échec**. TA-001 à TA-010 sont exécutés dans `api/tests/api.test.js`. Les autres
tests du fichier vérifient des cas complémentaires.

Pour rejouer les tests qui utilisent les données de démonstration, préparer
MySQL comme décrit dans [INSTALLATION.txt](../INSTALLATION.txt), puis exécuter
`npx prisma migrate deploy` et `npm run db:seed` depuis `api`. Le seed remplace
les données de la base Finder configurée : ne pas l'exécuter sur une base à
conserver.

## Recette frontend — Sprint 2

Ces scénarios manuels vérifient l'interface dans un navigateur. Démarrer l'API
et MySQL comme indiqué ci-dessus, puis lancer `npm run dev` depuis `front`.
Utiliser des comptes de test voyageur et hôtelier. Les résultats restent « À
exécuter » tant que le parcours n'a pas été vérifié dans le navigateur ; la
compilation TypeScript et le build ne remplacent pas cette recette.

| ID        | Action                                                                                               | Résultat attendu                                                                                                  | Résultat obtenu | Exécutant |
| --------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------- | --------- |
| TA-FE-001 | Ouvrir la recherche, filtrer les chambres par dates, prix, catégorie, hôtel et capacité.             | La liste correspond aux filtres ; chaque chambre permet d'afficher ses détails et ceux de son hôtel.              | Non conforme au code actuel : les résultats et la fiche chambre n'affichent pas systématiquement l'hôtel associé. | À renseigner |
| TA-FE-002 | Rechercher sans résultat, puis provoquer une erreur de chargement de l'API.                           | Un état vide est affiché sans résultat ; une erreur est signalée clairement si l'API échoue.                      | À exécuter      | À renseigner |
| TA-FE-003 | Créer un compte voyageur, se connecter, ouvrir une page protégée, puis se déconnecter.                | L'inscription et la connexion aboutissent ; l'accès protégé sans session redirige vers la connexion ; la déconnexion ferme la session. | À exécuter | À renseigner |
| TA-FE-004 | Depuis une chambre, créer une réservation avec des dates et un nombre de voyageurs valides.            | La réservation est créée et apparaît dans « Mes réservations » avec le statut « En attente ».                     | À exécuter      | À renseigner |
| TA-FE-005 | Annuler une réservation en attente, puis une réservation confirmée ; consulter les statuts refusé et annulé. | L'annulation est proposée seulement pour les statuts en attente et confirmé ; après annulation, la liste reflète le nouveau statut. | À exécuter | À renseigner |
| TA-FE-006 | Laisser « Mes réservations » ouverte et faire modifier le statut par l'hôtelier depuis une autre session. | Sans navigation ni actualisation manuelle, le nouveau statut apparaît dans les 15 secondes, conformément à la décision 0002. | Non conforme au code actuel : aucun rafraîchissement périodique n'est implémenté. | À renseigner |
| TA-FE-007 | Avec un compte hôtelier, gérer les chambres et répondre aux réservations reçues.                     | L'hôtelier peut gérer les chambres de son hôtel et traiter ses demandes de réservation.                            | Bloqué : interface hôtelière absente du frontend. | À renseigner |
| TA-FE-008 | Rejouer les parcours recherche, connexion, réservation et consultation sur ordinateur et mobile.        | Les parcours restent utilisables et les états de chargement, vide et erreur restent lisibles sur les deux formats. | À exécuter | À renseigner |

TA-FE-006 correspond à la stratégie retenue dans
[la décision 0002](decisions/0002-rafraichissement-par-le-client.md), mais le
code actuel ne satisfait pas encore ce scénario. TA-FE-007 reprend le critère
« E5 Espace hôtelier » de [SPEC.md](SPEC.md) ; il est bloqué tant que cette
interface n'est pas développée.
