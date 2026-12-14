# 0002 - Rafraichissement des reservations par le client

Date : 2026-12-14 Statut : acceptée

## Contexte

La page « Mes réservations » charge les réservations depuis l'API lorsqu'elle
s'ouvre. Si un hôtelier change ensuite le statut d'une réservation, la page
déjà ouverte ne reçoit pas cette mise à jour : le navigateur ne relit pas les
données automatiquement.

Le test d'acceptation peut néanmoins réussir si le voyageur revient sur la
page, car celle-ci effectue alors une nouvelle requête et récupère le statut
enregistré par l'API. Ce test ne vérifie donc pas, à lui seul, l'actualisation
d'une page restée ouverte.

## Décision

La page « Mes réservations » interrogera périodiquement l'API depuis le client
pour récupérer l'état courant des réservations. Le rafraîchissement aura lieu
toutes les 15 secondes tant que la page est visible. La requête initiale à
l'ouverture et le rafraîchissement après une action du voyageur sont conservés.

Le mécanisme périodique sera arrêté lorsque la page est masquée ou démontée,
afin d'éviter les requêtes inutiles. Les erreurs de chargement resteront
signalées dans l'interface.

## Alternatives écartées

- Ajouter un bouton « Actualiser » : cette solution est simple, mais oblige le
  voyageur à vérifier lui-même si le statut a changé.
- Actualiser uniquement à l'ouverture de la page ou au retour sur l'onglet :
  cela ne met pas à jour la page tant que le voyageur la consulte sans changer
  d'onglet.
- Utiliser des événements envoyés par le serveur (SSE) ou des WebSockets :
  ces solutions permettent une mise à jour plus immédiate, mais ajoutent de la
  complexité à l'API et à la gestion des connexions pour un besoin couvert par
  une interrogation périodique.

## Conséquences

- Un changement de statut devrait apparaître en moins de 15 secondes, hors
  délai de réponse de l'API.
- L'API reçoit des requêtes périodiques même si les réservations n'ont pas
  changé ; le rafraîchissement est donc limité à la page visible.
- Le test d'acceptation doit laisser « Mes réservations » ouverte pendant que
  l'hôtelier modifie le statut, puis vérifier que le nouveau statut apparaît
  sans navigation ni rechargement manuel.
