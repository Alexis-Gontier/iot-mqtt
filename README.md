# Station météo : ESP32, MQTT, base et page web (TP01 à TP12)

- `broker/` : configuration de Mosquitto, comptes et droits
- `certificats/` : autorité et certificat du broker, créés au lancement, jamais dans git
- `collecteur/` : enregistre les mesures dans SQLite et les rend en HTTP
- `publisher/` : émetteur Python du TP01, remplacé par la carte depuis le TP07 et plus lancé
- `subscriber/` : application JavaScript qui les affiche
- `web/` : application React en TypeScript (Vite, Tailwind et shadcn) qui les affiche dans un navigateur

## Schémas

### Déploiement

```mermaid
flowchart LR
    C["ESP32 + DHT22"]
    subgraph PC1["PC d'Alexis (Docker)"]
        B["Broker Mosquitto"]
        D["Collecteur + SQLite"]
        W["nginx (port 8443)"]
    end
    subgraph PC2["PC de Cyril ou téléphone"]
        A["Afficheur (JavaScript)"]
        N["Navigateur (page web)"]
    end
    C -->|MQTT en TLS, port 8883| B
    A -->|MQTT en TLS, port 8883| B
    N -->|HTTPS et WSS, port 8443| W
    W -->|/mqtt| B
    W -->|/mesures, /presence| D
    D -->|MQTT, réseau Docker| B
```

### Séquence

```mermaid
sequenceDiagram
    participant C as Carte
    participant B as Broker
    participant D as Collecteur
    participant N as Page web
    C->>B: connexion TLS, « en ligne » (retain)
    loop À chaque intervalle
        C->>B: température et humidité (retain)
        B->>D: enregistrées avec l'heure de la mesure
        B->>N: valeurs actuelles
    end
    N->>D: GET /mesures?depuis=1h
    D->>N: points de la courbe
    N->>B: intervalle/ordre
    B->>C: intervalle/ordre
    C->>B: intervalle/etat (retain)
    B->>N: intervalle appliqué
```

## Lancer

Il faut Docker Desktop, lancé sur les deux PC, et le même réseau. Docker installe toutes les dépendances. Les commandes se lancent depuis ce dossier.

Sur le PC qui héberge le broker, créer ces fichiers s'ils n'existent pas :

```powershell
Copy-Item .env.example .env
```

```powershell
Copy-Item broker/comptes.example.txt broker/comptes.txt
```

```powershell
Copy-Item collecteur/.env.example collecteur/.env
```

- `.env` : l'IP de ce PC (donnée par `ipconfig`) dans `BROKER`. Le certificat est fait pour elle.
- `broker/comptes.txt` : changer les mots de passe.
- `collecteur/.env` : le mot de passe du compte `collecteur-alexis-cyril`.

Puis lancer :

```powershell
docker compose up --build --remove-orphans
```

Ctrl+C pour arrêter. Les mesures restent dans le volume Docker `mesures`.

Si l'IP du PC change : arrêter, corriger `BROKER` dans `.env`, relancer, puis corriger `MQTT_HOTE` dans le `secrets.h` de la carte et la flasher. `ca.crt` ne change pas.

Le préfixe des topics se change avec `PREFIXE`, dans le `.env`. Un autre préfixe doit aussi être autorisé dans `broker/droits.acl`.

Si un autre appareil ne joint pas le broker, ouvrir les ports sur le PC du broker, dans un PowerShell administrateur :

```powershell
New-NetFirewallRule -DisplayName "Station meteo" -Direction Inbound -Protocol TCP -LocalPort 8883,8443 -RemoteAddress LocalSubnet -Action Allow
```

### L'afficheur, sur l'autre PC

1. Créer `.env` comme ci-dessus, avec l'IP du PC du broker.
2. Copier `certificats/ca.crt` depuis le PC du broker, au même endroit. Ne jamais copier `ca.key`.
3. Copier `subscriber/.env.example` en `subscriber/.env`, avec le mot de passe de `console-alexis-cyril`.

```powershell
docker compose up --build subscriber
```

### La page web

Ouvrir `https://localhost:8443` sur le PC du broker, `https://IP_DU_BROKER:8443` ailleurs. Le navigateur prévient que le certificat est inconnu : c'est notre autorité, il ne la connaît pas. Pour ne plus voir l'avertissement, importer `certificats/ca.crt` dans les autorités de confiance de l'appareil.

Dans « Réglages », entrer `page-alexis-cyril` et son mot de passe.

Pour développer la page avec rechargement automatique, garder `docker compose up` lancé, puis ouvrir l'adresse affichée par :

```powershell
pnpm --dir web install
```

```powershell
$env:NODE_EXTRA_CA_CERTS = "$PWD/certificats/ca.crt"
```

```powershell
pnpm --dir web dev
```

## Configuration du broker

- `allow_anonymous false` : tout client a un compte.
- `password_file` et `acl_file` : comptes et droits, copiés depuis `broker/` au démarrage.
- `log_type debug` écrit les publications refusées dans le journal.
- Port 8883 : MQTT en TLS, le seul port du broker ouvert sur la salle.
- Ports 1883 et 9001 : sans chiffrement, accessibles seulement dans le réseau de Docker (collecteur et nginx).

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

## TP07 : l'ESP32 remplace l'émetteur Python

Firmware : `../arduino/tp07/`. La carte seule suffit, alimentée par l'USB. Pour la flasher, suivre « Flasher la carte » plus bas avec `tp07.ino`. Le firmware du TP07bis reprend celui-ci et ajoute la LED.

| Topic | Contenu | Qui écrit |
|---|---|---|
| `salle/alexis-cyril/climat/+` | mesures, même JSON que l'émetteur Python, avec retain | la carte |
| `salle/alexis-cyril/presence` | `en ligne` ou `hors ligne`, avec retain | la carte, ou le broker si elle disparaît |
| `salle/alexis-cyril/intervalle/ordre` | nombre entier de secondes, de 2 à 3600 (1 à 3600 avant le TP12) | la console, la page |

La présence n'est pas sous `climat/` : l'afficheur et la page y sont abonnés et la prendraient pour une mesure illisible.

Suivre la présence, puis débrancher la carte (`hors ligne` arrive après une vingtaine de secondes) :

```powershell
docker compose exec broker mosquitto_sub -u console-alexis-cyril -P MOT_DE_PASSE -t salle/alexis-cyril/presence
```

Publier toutes les 5 secondes :

```powershell
docker compose exec broker mosquitto_pub -u console-alexis-cyril -P MOT_DE_PASSE -t salle/alexis-cyril/intervalle/ordre -m 5
```

L'intervalle revient à 2 secondes quand la carte redémarre.

## TP07bis : la LED pilotée par MQTT

- Firmware : `../arduino/tp07bis/`
- Montage : `../schemas/tp07bis.html` (GPIO13, résistance 220 Ω, LED, GND)

### Topic et format

```
salle/alexis-cyril/led/ordre    <-  allumer | eteindre | clignoter
```

Texte brut, sans retain : une carte qui redémarre ne rejoue pas un vieil ordre. Tout autre message est ignoré et noté dans le moniteur série.

### Droits

| Compte | Climat, présence | Intervalle appliqué | Ordres (LED, intervalle) |
|---|---|---|---|
| `carte-alexis-cyril` | écrit | écrit | lit |
| `console-alexis-cyril` | lit | lit | écrit |
| `page-alexis-cyril` | lit | lit | écrit |
| `collecteur-alexis-cyril` | lit | rien | rien |
| `voisin` | rien | rien | rien |
| sans compte | refusé | refusé | refusé |

### Flasher la carte

1. Copier `secrets.example.h` en `secrets.h` s'il n'existe pas. Y mettre le Wi-Fi, l'IP du PC du broker et le mot de passe de la carte.
2. Dans l'IDE Arduino, installer la bibliothèque PubSubClient et téléverser `tp07bis.ino`.
3. Ouvrir le moniteur série à 115200 bauds.

Les firmwares du TP07 et du TP07bis parlent sans TLS : le broker du TP12 ne leur est plus ouvert.

### Envoyer un ordre depuis la console

```powershell
docker compose exec broker mosquitto_pub -u console-alexis-cyril -P MOT_DE_PASSE -t salle/alexis-cyril/led/ordre -m allumer
```

Pour un message vide, remplacer `-m allumer` par `-n`.

### Envoyer un ordre depuis la page

Dans « Réglages », entrer `page-alexis-cyril` et son mot de passe. Ils restent dans l'onglet et ne sont ni dans l'adresse ni dans le code de la page. Les boutons sont désactivés sans compte ou sans connexion.

### Prouver que le voisin échoue

Lui donner le mot de passe du compte `voisin`, puis chercher les refus dans le journal :

```powershell
docker compose logs broker | Select-String "Denied PUBLISH"
```

`mosquitto_pub` n'affiche pas d'erreur chez le voisin : le refus se voit seulement dans le journal.

## TP12 : la station météo

- Capteur seul : `../arduino/tp11/`. Firmware complet : `../arduino/tp12/`, qui reprend le TP07bis.
- Montage : [`schemas/tp12.html`](schemas/tp12.html), schéma 3D à télécharger puis ouvrir dans un navigateur (DHT22 sur GPIO4). La LED du TP07bis, sur GPIO13, est facultative.

### Flasher

1. Dans l'IDE Arduino, installer « DHT sensor library » (Adafruit, avec ses dépendances) et PubSubClient.
2. Flasher `tp11.ino`, moniteur série à 115200 bauds : les valeurs sont plausibles, l'humidité monte quand on souffle.
3. Copier `secrets.example.h` en `secrets.h` s'il n'existe pas. Y mettre le Wi-Fi, l'IP du broker, le mot de passe de la carte et le contenu de `certificats/ca.crt`.
4. Flasher `tp12.ino`.

La carte attend l'heure d'Internet (NTP) avant de se connecter : sans elle, les mesures seraient mal datées.

### Choix

- **Lecture ratée** : rien n'est publié, la courbe montre un trou.
- **Pression** : retirée de la carte, de l'émetteur et de la page.
- **Intervalle** : la carte annonce la valeur appliquée sur `intervalle/etat`, la page n'affiche que celle-là. Il revient à 2 secondes quand la carte redémarre.
- **Trous** : chaque mesure porte son intervalle. Le collecteur coupe la courbe quand l'écart le dépasse nettement.
- **Courbes** : `GET /mesures?depuis=15m`, `1h`, `7j`... rend environ 300 points par mesure, en moyenne par tranche de temps. Cette adresse se lit sans compte.

Tester le collecteur, avec Node 24 ou plus :

```powershell
node --test collecteur/base.test.js
```

### Démonstration

1. Cliquer sur « Humidité », souffler sur le capteur : la courbe monte, puis redescend.
2. Débrancher la carte : « Hors ligne » après une vingtaine de secondes.
3. La rebrancher : elle revient seule, le trou reste sur la courbe.
4. Changer l'intervalle dans la carte « Station » : le rythme change.
5. Publier une fausse mesure avec le compte `voisin` : rien ne s'affiche, le refus est dans le journal.

```powershell
docker compose exec broker mosquitto_pub -h broker -p 8883 --cafile /certificats/ca.crt -u voisin -P MOT_DE_PASSE -t salle/alexis-cyril/climat/humidite -m 99
```

```powershell
docker compose logs broker | Select-String "Denied PUBLISH"
```
