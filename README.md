# Sondages en direct — TP noté 2 (socket.io)

Dépôt Git : https://github.com/massinissabencherif/tp2-webtempsreel

Outil de sondages en direct pour un salon de conférences : chaque salle a son animateur, les participants votent depuis leur téléphone et les résultats se mettent à jour sans rechargement.

## Lancement

Seul Docker est nécessaire.

```bash
docker compose up --build -d
```

- Page participant : http://localhost:3000
- Page animateur : http://localhost:3000/admin
- Serveur socket.io : http://localhost:3001

**Token animateur de test : `animateur-test`**

Le token est lu dans la variable d'environnement `ADMIN_TOKEN`. Sans fichier `.env`, la valeur de test ci-dessus est utilisée. Pour la changer, copier `.env.example` en `.env` et modifier la valeur.

## Structure

- `server/` : Node.js, Express 5, TypeScript, socket.io (port 3001). Données en mémoire.
  - `src/types.ts` : les types `Participant`, `Poll`, `Vote` et le typage des événements
  - `src/state.ts` : état en mémoire et règles métier (validation des sondages et des votes)
  - `src/participants.ts` : namespace `/` (pseudo, salles, votes)
  - `src/admin.ts` : namespace `/admin` (token, ouverture et clôture, messages)
- `client/` : serveur Express qui sert les pages en JavaScript simple (port 3000).
  - `public/index.html` + `participant.js` : page participant
  - `public/admin.html` + `admin.js` : page animateur

## Événements socket.io

Toutes les réponses directes passent par un accusé de réception (ack) au format `{ ok: true }` ou `{ ok: false, error: string }`.

### Namespace `/` (participants)

Connexion : `io(URL, { auth: { pseudo } })`. Un middleware refuse la connexion si le pseudo est absent, vide ou déjà pris par un participant connecté ; le client reçoit la raison dans `connect_error` (`err.message`).

| Événement | Sens | Données | Rôle |
|---|---|---|---|
| `rooms` | serveur → client | `string[]` | Liste des salles, envoyée à la connexion |
| `room:join` | client → serveur | `room: string`, ack | Rejoindre une salle (quitte la précédente) |
| `room:leave` | client → serveur | ack | Quitter la salle courante |
| `room:members` | serveur → salle | `string[]` | Pseudos présents, à chaque arrivée, départ ou déconnexion |
| `poll` | serveur → salle / client | `{ poll: Poll, results: Record<string, number> } \| null`, `voted?: string \| null` | Sondage de la salle : à l'ouverture, à la clôture (résultats finaux) et à l'arrivée dans la salle (avec le vote déjà fait) |
| `vote` | client → serveur | `{ pollId: number, choice: string }`, ack | Voter. Refus : sondage clos, choix inconnu, hors de la salle, vote déjà fait |
| `poll:results` | serveur → salle | `{ pollId: number, results: Record<string, number> }` | Résultats en direct après chaque vote accepté |
| `message` | serveur → un participant | `{ text: string }` | Message privé de l'animateur (B4) |

### Namespace `/admin` (animateur)

Connexion : `io(URL + "/admin", { auth: { token } })`. Un middleware compare le token à `ADMIN_TOKEN` ; en cas de refus, le client reçoit `connect_error` avec la raison.

| Événement | Sens | Données | Rôle |
|---|---|---|---|
| `admin:overview` | serveur → animateurs | `{ room, members: string[], voters: number, poll: Poll \| null, results: Record<string, number> \| null }[]` | État de chaque salle : présents, votants, sondage et résultats en direct. Envoyé à la connexion et à chaque changement |
| `poll:open` | client → serveur | `{ room: string, question: string, choices: string[] }`, ack | Ouvrir un sondage (2 à 4 choix, un seul ouvert par salle) |
| `poll:close` | client → serveur | `room: string`, ack | Clore le sondage ouvert de la salle |
| `message:send` | client → serveur | `{ pseudo: string, text: string }`, ack | Envoyer un message à un seul participant (B4) |

## Exigences

| | Statut |
|---|---|
| F1 Pseudo contrôlé à la connexion | Fait |
| F2 Au moins 3 salles, une seule à la fois | Fait |
| F3 Liste des présents à jour | Fait |
| F4 Espace animateur protégé par token | Fait |
| F5 Ouverture d'un sondage avec confirmation ou refus | Fait |
| F6 Clôture et résultats finaux | Fait |
| F7 Sondage reçu à l'ouverture et à l'arrivée | Fait |
| F8 Vote validé avec réponse directe | Fait |
| F9 Résultats en direct pour la salle et l'animateur seulement | Fait |
| F10 Un vote par pseudo, même après reconnexion | Fait |
| B1 Retour automatique après coupure réseau | Non fait : le client rejoint sa salle après une reconnexion de socket.io, mais une vraie coupure réseau n'est pas gérée (le pseudo reste pris tant que le serveur n'a pas détecté la déconnexion) |
| B2 Durée du sondage et clôture automatique | Non fait |
| B3 Présents et votants par salle chez l'animateur | Fait |
| B4 Message privé à un participant | Fait |
