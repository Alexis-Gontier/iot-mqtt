# TP01 : MQTT entre deux PC

- `broker/` : configuration de Mosquitto
- `emetteur/` : application Python qui publie les mesures
- `afficheur/` : application JavaScript qui les affiche

## Schémas

### Déploiement

```mermaid
flowchart LR
    subgraph PC1["PC d'Alexis"]
        E["Émetteur (Python)"]
        B["Broker Mosquitto (port 1883)"]
    end
    subgraph PC2["PC de Cyril"]
        A["Afficheur (JavaScript)"]
    end
    E -->|MQTT| B
    A -->|MQTT par Wi-Fi| B
```

### Séquence

```mermaid
sequenceDiagram
    participant E as Émetteur
    participant B as Broker
    participant A as Afficheur
    E->>B: connexion
    E->>B: publie les mesures (retain)
    A->>B: connexion
    A->>B: s'abonne à salle/alexis-cyril/climat/+
    B->>A: dernières mesures connues
    loop Toutes les 2 secondes
        E->>B: publie 3 mesures
        B->>A: transmet 3 mesures
    end
```

## Lancer

Il faut Docker Desktop, lancé sur les deux PC, et le même réseau. Docker installe toutes les dépendances. Les commandes se lancent depuis ce dossier.

Sur le PC qui héberge le broker :

```powershell
docker compose up --build broker emetteur
```

Sur l'autre PC, créer le fichier de configuration :

```powershell
Copy-Item .env.example .env
```

Y mettre l'IP du premier PC (donnée par `ipconfig`) dans `BROKER`, puis lancer :

```powershell
docker compose up --build afficheur
```

Ctrl+C pour arrêter.

Le port et le préfixe des topics se changent avec `PORT` et `PREFIXE`, dans le `.env` des deux PC.

Si l'afficheur indique "injoignable", ouvrir le port sur le PC du broker, dans un PowerShell administrateur :

```powershell
New-NetFirewallRule -DisplayName "MQTT TP01" -Direction Inbound -Protocol TCP -LocalPort 1883 -RemoteAddress LocalSubnet -Action Allow
```

## Configuration ajoutée au broker

```
listener 1883 0.0.0.0
allow_anonymous true
```

La première ligne ouvre le broker au réseau. La seconde accepte les clients sans mot de passe.

## Réponses aux questions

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