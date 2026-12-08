# TP01 et TP02 : MQTT entre deux PC et page web

- `broker/` : configuration de Mosquitto
- `publisher/` : application Python qui publie les mesures
- `subscriber/` : application JavaScript qui les affiche
- `web/` : application React en TypeScript (Vite, Tailwind et shadcn) qui les affiche dans un navigateur

## Schémas

### Déploiement

```mermaid
flowchart LR
    subgraph PC1["PC d'Alexis"]
        E["Émetteur (Python)"]
        B["Broker Mosquitto (ports 1883 et 9001)"]
        W["Serveur web (port 8080)"]
    end
    subgraph PC2["PC de Cyril"]
        A["Afficheur (JavaScript)"]
        N["Navigateur (page web)"]
    end
    E -->|MQTT, port 1883| B
    A -->|MQTT, port 1883| B
    N -->|MQTT sur WebSocket, port 9001| B
    N -->|HTTP, port 8080| W
```

### Séquence

```mermaid
sequenceDiagram
    participant E as Émetteur
    participant B as Broker
    participant A as Afficheur
    participant N as Page web
    E->>B: connexion
    E->>B: publie les mesures (retain)
    A->>B: connexion
    A->>B: s'abonne à salle/alexis-cyril/climat/+
    B->>A: dernières mesures connues
    N->>B: connexion en WebSocket
    N->>B: s'abonne à salle/alexis-cyril/climat/+
    B->>N: dernières mesures connues
    loop Toutes les 2 secondes
        E->>B: publie 3 mesures
        B->>A: transmet 3 mesures
        B->>N: transmet 3 mesures
    end
```

## Lancer

Il faut Docker Desktop, lancé sur les deux PC, et le même réseau. Docker installe toutes les dépendances. Les commandes se lancent depuis ce dossier.

Sur le PC qui héberge le broker :

```powershell
docker compose up --build broker publisher web
```

Sur l'autre PC, créer le fichier de configuration :

```powershell
Copy-Item .env.example .env
```

Y mettre l'IP du premier PC (donnée par `ipconfig`) dans `BROKER`, puis lancer :

```powershell
docker compose up --build subscriber
```

Ctrl+C pour arrêter.

Le port et le préfixe des topics se changent avec `PORT` et `PREFIXE`, dans le `.env` des deux PC.

Si l'afficheur indique "injoignable", ouvrir les ports sur le PC du broker, dans un PowerShell administrateur :

```powershell
New-NetFirewallRule -DisplayName "MQTT TP01" -Direction Inbound -Protocol TCP -LocalPort 1883,9001,8080 -RemoteAddress LocalSubnet -Action Allow
```

### La page web

Sur le PC du broker, ouvrir http://localhost:8080. Sur l'autre PC, ouvrir `http://IP_DU_BROKER:8080`.

L'adresse du broker, le port et le préfixe se changent avec le bouton « Réglages », ou dans l'adresse de la page :

```
http://localhost:8080/?broker=localhost&port=9001&prefixe=salle/alexis-cyril/climat
```

Pour développer la page avec rechargement automatique, garder le broker et l'émetteur lancés, puis ouvrir l'adresse affichée par :

```powershell
pnpm --dir web install
```

```powershell
pnpm --dir web dev
```

## Configuration ajoutée au broker

```
allow_anonymous true

listener 1883 0.0.0.0

listener 9001 0.0.0.0
protocol websockets
```

- `allow_anonymous true` accepte les clients sans mot de passe.
- Le port 1883 sert à l'émetteur et à l'afficheur.
- Le port 9001 sert aux navigateurs, en WebSocket.

## Réponses du TP01

**Sur quel port écoute le broker ? Comment l'a-t-on vérifié ?**

Le port 1883. On le vérifie depuis l'autre PC avec `Test-NetConnection IP_DU_BROKER -Port 1883`.

**1. Les topics. Un topic par mesure, ou un seul topic qui porte les trois ?**

Un topic par mesure.

**2. Le format du message. Du texte brut, du JSON, autre chose ? Où mettez-vous l'unité ? Et l'heure de la mesure ?**

Format JSON, on met l'unité et l'heure de la mesure dans le JSON.

**3. Le dernier message connu. Quand l'afficheur démarre après l'émetteur, doit-il attendre la prochaine mesure ou afficher tout de suite la dernière ?**

Si l'afficheur démarre après l'émetteur, il affiche la dernière pour toujours avoir quelque chose à afficher.

**4. L'accès au broker. Ouvert à tous sur le réseau de la salle, ou protégé ? Qu'acceptez-vous comme risque pour cet exercice ?**

L'accès au broker est ouvert à tous sur le réseau de la salle. On accepte que tous ceux qui ont accès au réseau puissent voir les messages, étant donné que rien d'important ne sera affiché.

## Réponses du TP02

**1. La bibliothèque. Laquelle, et comment la chargez-vous ? Que se passe-t-il le jour où la salle n'a plus Internet ?**

MQTT.js, installée dans le projet avec pnpm. Vite l'intègre à la page, donc tout marche sans Internet une fois le projet construit.

**2. L'abonnement. Un seul abonnement avec un joker, ou un par mesure ? Comment la page sait-elle à quelle mesure correspond un message reçu ?**

Un seul abonnement avec le joker `+`. La fin du topic donne la mesure, par exemple `temperature`.

**3. Le premier affichage. Que voit l'utilisateur pendant ce temps ? Le message retenu vous aide-t-il ?**

Il voit tout de suite la dernière mesure, car elle est retenue par le broker. S'il n'y en a pas encore, la page affiche "En attente".

**4. L'identifiant de client. Comment donnez-vous des identifiants différents aux onglets ?**

Chaque onglet tire un identifiant au hasard quand la page s'ouvre.

**5. L'exposition. Qui peut entrer par la nouvelle porte ? Est-ce le même niveau de protection que la première ?**

Tous ceux qui sont sur le réseau de la salle, comme pour la première. Le niveau de protection est le même : pas de mot de passe ni de chiffrement.
