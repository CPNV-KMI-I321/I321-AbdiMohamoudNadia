# Exercice 2 — Types d’architecture et architecture N-tiers

**Durée :** 45 minutes · **Organisation :** en binômes · **Travail :** sans coder

L’objectif est de :

- distinguer une architecture monolithique d’une architecture en microservices ;
- distinguer le modèle client-serveur du modèle pair-à-pair (Peer-to-Peer ou P2P) ;
- répartir les responsabilités entre présentation, logique métier et données ;
- distinguer les couches logiques des tiers de déploiement et expliquer une architecture à trois tiers.

## Contexte

Le Foodtruck de l’exercice 1 souhaite proposer un site permettant aux clients de consulter les pizzas et de passer commande. Le pizzaïolo doit pouvoir modifier la carte et suivre les commandes.

Vous devez analyser plusieurs organisations possibles du système, puis proposer une architecture adaptée. Aucun code n’est demandé. Vous pouvez consulter les ressources en fin d’énoncé.

Pour cet exercice :

- **monolithe / microservices** décrit le découpage et le déploiement de l’application métier ;
- **client-serveur / pair-à-pair** décrit les rôles des participants dans les échanges étudiés ;
- une **couche** regroupe des responsabilités logiques ; un **tiers** correspond à leur déploiement sur une infrastructure séparée ;
- plusieurs couches peuvent partager un même tiers ; plusieurs machines qui exécutent le même rôle peuvent appartenir au même tiers ;
- les situations de la partie 1 sont indépendantes ; les parties 2 et 3 concernent le Foodtruck.

## 1. Reconnaître les architectures — 10 minutes

### 1.1. Monolithe ou microservices ?

Pour chaque situation, identifiez l’architecture de l’application métier et justifiez votre réponse par un indice précis de l’énoncé.

| N° | Situation | Monolithe ou microservices ? | Justification                        |
| --- | --- | --- |--------------------------------------|
| 1 | Le catalogue, les commandes et les paiements sont des modules d’une seule application. Ils sont livrés ensemble dans un même programme serveur. | Microservices| Séparés en modules.                  |
| 2 | Le catalogue, les commandes et les paiements sont des services autonomes. Chaque service est déployable séparément, communique par une API et gère ses propres données. | Microservices| Déployable séparément.               |
| 3 | Pour accueillir davantage de clients, on lance quatre copies identiques du programme de la situation 1 derrière un répartiteur de charge. Chaque copie contient tous les modules. | Monolithe| C'est une copie du programme entier. |

### 1.2. Client-serveur ou pair-à-pair ?

Identifiez le modèle des échanges décrits. Précisez qui demande et qui fournit les données. Si plusieurs modèles coexistent, indiquez lesquels et pour quels échanges.

| N° | Situation | Modèle des échanges           | Rôles des participants                                                                                                                                        |
| --- | --- |-------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 4 | Les tablettes des clients demandent la carte au serveur du Foodtruck. Elles ne fournissent aucune donnée aux autres tablettes. | Client-serveur.               | La tablette est un client qui demande la carte au serveur qui traite la demande et forunit la réponse.                                                        |
| 5 | Des ordinateurs s’échangent directement des morceaux d’un fichier. Chacun peut télécharger des morceaux et transmettre ceux qu’il possède déjà. | Pair-à-pair                   | Les pairs d'ordinateurs demandent et fournissent des ressouces à d'autres pairs.                                                                              |
| 6 | Un serveur central fournit une liste d’ordinateurs possédant un fichier. Les ordinateurs utilisent ensuite cette liste pour échanger directement les morceaux entre eux. | Client-serveur ou pair-à-pair | Les clients sont les ordinateurs qui demandent la liste au serveur mais en même temps ils sont des pairs car ils reçoient et partagent cette liste entre eux. |

## 2. Concevoir une architecture à trois tiers — 15 minutes

Le Foodtruck retient le déploiement suivant :

- **A :** le navigateur du client, qui affiche l’interface et exécute le code de présentation ;
- **B :** une machine virtuelle qui exécute une API regroupant tout le traitement métier dans une seule application déployable ;
- **C :** une autre machine virtuelle qui exécute le système de gestion de base de données.

Le navigateur communique uniquement avec l’API, en HTTPS. L’API envoie des requêtes SQL à la base par le protocole réseau du système de gestion de base de données choisi. Le navigateur n’accède jamais directement à la base de données. On ne représente pas le téléchargement initial des fichiers de l’interface.

### 2.1. Répartir les responsabilités

#### a. Associer les couches à leur emplacement

Associez chaque couche à son emplacement (**A**, **B** ou **C**) dans le déploiement décrit ci-dessus.

| Couche | Emplacement |
| --- |-------------|
| Présentation | A           |
| Logique métier | B           |
| Données | C           |

#### b. Associer les responsabilités aux couches

Pour chaque responsabilité, indiquez uniquement la couche concernée : **présentation**, **logique métier** ou **données**.

La vérification du prix relève des règles métier, même si la présentation propose aussi une validation de formulaire.

| N° | Responsabilité | Couche |
| --- | --- |--------|
| 1 | Afficher la carte des pizzas et le formulaire de commande. | A      |
| 2 | Afficher le message de confirmation reçu après une commande. | A      |
| 3 | Vérifier qu’un prix de pizza n’est pas négatif selon les règles métier. | B      |
| 4 | Calculer le total d’une commande à partir des prix de référence. | B      |
| 5 | Vérifier que l’utilisateur a le droit de modifier la carte. | B      |
| 6 | Stocker durablement les pizzas et les commandes. | C      |
| 7 | Exécuter une requête SQL pour retrouver une commande. | B      |

#### c. Ajouter une couche au système

La couche métier contient actuellement les règles de commande et le code qui prépare les requêtes SQL. Vous souhaitez isoler ce code pour pouvoir changer de système de base de données en limitant les modifications des règles métier.

1. Proposez un nom pour cette nouvelle couche.
2. Donnez deux responsabilités de cette couche et une responsabilité qui doit rester dans la couche métier.
3. Dessinez un schéma des **quatre couches**, avec des flèches indiquant le sens des appels.

**Réponse :**

Cela serait la couche d'accès aux données qui s'occuperaient d'exécuter les requêtes SQL et gérer la connexion avec la BD. Tout ce qui attrait à l'applciaiton des règles de gestion (ex. valider une commande) resterait dans la couche métier.

```text
+---------------------------------------+

|         Couche Présentation           |  (Interface utilisateur)
+---------------------------------------+
                    |
                    v  Appelle
+---------------------------------------+

|            Couche Métier              |  (Règles de commande)
+---------------------------------------+
                    |
                    v  Appelle
+---------------------------------------+

|     Couche d'Accès aux Données        |  (Requêtes SQL, connexions)
+---------------------------------------+
                    |
                    v  Interroge
+---------------------------------------+

|       Couche Base de Données          |  (Stockage physique / SGBD)
+---------------------------------------+
```
Cette variante concerne uniquement la question c. La suite reprend l’architecture initiale à trois couches.

### 2.2. Représenter les échanges

Dessinez le schéma des trois tiers en Mermaid ou dans un bloc de texte Markdown. Indiquez :

1. le nom de chaque tiers et son emplacement ;
2. les liens autorisés, avec les protocoles ;
3. les flèches des demandes et des réponses.

Décrivez ensuite en **quatre à six étapes** le parcours d’une commande, depuis le clic sur « Commander » jusqu’à l’affichage de la confirmation. Le serveur doit valider la commande et calculer son total avant de l’enregistrer.

**Schéma et étapes :**

### Schéma de l'architecture trois tiers

```text
+-----------------------------------+       1. Demande (HTTPS)       +-----------------------------------+

| TIERS 1 : PRÉSENTATION            | -----------------------------> | TIERS 2 : LOGIQUE MÉTIER          |
| Emplacement : Poste client        |                                | Emplacement : Serveur d'app.      |
| (Navigateur / App mobile)         | <----------------------------- | (API / Backend)                   |
+-----------------------------------+       4. Réponse (HTTPS)       +-----------------------------------+
                                                                                     |   ^
                                                                    2. Requête       |   | 3. Réponse
                                                                    (SQL / TCP)      |   | (SQL / TCP)
                                                                                     v   |
                                                                     +-----------------------------------+

                                                                     | TIERS 3 : DONNÉES                 |
                                                                     | Emplacement : Serveur de BDD      |
                                                                     | (SGBD relationnel ou NoSQL)       |
                                                                     +-----------------------------------+
```

### Parcours d'une commande

1. **Envoi de la demande :** L'utilisateur clique sur « Commander », et le poste client transmet les détails du panier au serveur d'application via une requête **HTTPS**.
2. **Validation et calcul :** Le serveur d'application vérifie les règles métier (disponibilité des stocks, validité du panier) et calcule le montant total de la commande.
3. **Demande d'enregistrement :** Le serveur d'application envoie une requête **SQL** (sur TCP) au serveur de base de données pour sauvegarder la commande.
4. **Confirmation de l'écriture :** Le serveur de base de données enregistre la commande et renvoie un accusé de réception (avec le numéro de commande) au serveur d'application.
5. **Affichage final :** Le serveur d'application renvoie une réponse **HTTPS** de confirmation au client, qui affiche le récapitulatif à l'utilisateur.

### 2.3. Distinguer couches et tiers

On considère une application qui conserve les mêmes trois couches logiques : présentation, logique métier et données. Pour chaque déploiement ci-dessous, indiquez le nombre de tiers selon les conventions de l’exercice.

| Déploiement | Nombre de tiers | Justification                                           |
| --- |-----------------|---------------------------------------------------------|
| Une application locale affiche l’interface, effectue les calculs et utilise une base embarquée sur le même poste, sans autre machine. | 2               | La logique métier et données sont sur une même machine. |
| Une application de bureau affiche l’interface et exécute la logique métier sur le poste utilisateur. Elle accède directement à une base sur un serveur distant. | 2               | La présentation et logique métier sur une même machine. |
| Le navigateur assure la présentation, une machine virtuelle exécute l’API métier et une autre machine virtuelle héberge la base, comme dans le Foodtruck. | 3               | Les 3 couches logiques sur une machine différente.      |

## 3. Justifier un choix d’architecture — 10 minutes

Répondez en deux ou trois phrases par question en vous appuyant sur les contraintes données.

### 3.1. Démarrer avec une petite équipe

Deux développeurs réalisent le site du Foodtruck. Le trafic est faible, les fonctionnalités sont simples et les mises à jour peuvent être livrées ensemble. L’équipe dispose de peu de temps pour gérer l’infrastructure.

Choisiriez-vous un monolithe ou des microservices pour l’API métier ? Donnez un avantage et une limite de votre choix.

**Réponse :**

Monolithe organisé en modules car c'est une petite équipe avec des  fonctionnalités simples et livraisons
communes.

### 3.2. Faire évoluer la plateforme

Le Foodtruck devient une plateforme pour 200 restaurants. Trois équipes gèrent respectivement le catalogue, les commandes et les paiements. Elles doivent publier leurs évolutions séparément. Les paiements nécessitent davantage de capacité à certaines heures. L’organisation dispose désormais d’une équipe d’exploitation.

Quel découpage proposeriez-vous ? Donnez un bénéfice lié aux contraintes et une difficulté supplémentaire à gérer.

**Réponse :**

Microservices car c'est des équipes autonomes, livraisons indépendantes et
besoins de capacité différents. C'est plusieurs équipes donc il faudra bien se coordonner mais ils ont les moyens.

### 3.3. Combiner les notions

Dans le déploiement de la partie 2, l’API métier est-elle monolithique ou composée de microservices ? Quel est le modèle des échanges entre le navigateur et l’API ? Combien de tiers sont représentés ? Expliquez pourquoi ces réponses sont compatibles.

**Réponse :**

L'APi métier est monolithique car tous les éléments de la logique métier est regroupé dans un seul bloc.

## 4. Vrai ou faux : vérifier une architecture — 10 minutes

Indiquez **Vrai** ou **Faux**. Corrigez chaque proposition fausse.

| N° | Proposition | Vrai ou faux ? | Correction si faux |
| --- | --- |----------------| --- |
| 1 | Une application qui possède trois couches logiques est forcément déployée sur trois tiers. | FAUX           | Le découpage du code (couches logiques) est indépendant du matériel (tiers physiques).|
| 2 | Une API métier monolithique peut participer à une architecture à trois tiers. | VRAI           | Une API monolithique constitue parfaitement le deuxième tiers (serveur d'application) placé entre le client et la base de données.|
| 3 | Exécuter plusieurs copies identiques d’un monolithe transforme automatiquement l’application en microservices. | FAUX           |Dupliquer un monolithe sert à absorber plus de trafic, alors que les microservices découpent l'application en plusieurs programmes aux rôles distincts. |
| 4 | Dans un échange pair-à-pair, un même participant peut demander des données et en fournir. | VRAI           | Dans un réseau pair-à-pair, chaque machine joue à la fois le rôle de client (elle demande) et de serveur (elle fournit).|
| 5 | Si un serveur aide les participants à se découvrir, les transferts de fichiers entre eux ne peuvent pas être pair-à-pair. | FAUX           | Un serveur central peut servir d'annuaire pour mettre les participants en relation sans empêcher le transfert direct des fichiers de pair à pair.|
| 6 | Dans l’architecture du Foodtruck de la partie 2, le navigateur peut contourner l’API et modifier directement la base. | FAUX           |Par sécurité, le navigateur (tiers 1) doit obligatoirement passer par l'API (tiers 2) et n'a jamais d'accès direct à la base de données (tiers 3). |
| 7 | Les microservices suppriment les problèmes de panne réseau entre les composants. | FAUX           | Les microservices multiplient les communications réseau entre les services, ce qui augmente les risques de panne plutôt que de les supprimer.|
| 8 | Une architecture N-tiers comporte obligatoirement exactement trois tiers. | FAUX           | : Le « N » désigne un nombre variable de niveaux physiques (souvent supérieur à trois avec l'ajout de serveurs de cache ou de sécurité).|

## Livrable

Placez le fichier `exercice-2.md` dans un dossier `exercice/` à la racine de votre dépôt.

## Ressources

- [AWS — Monolithe et microservices](https://aws.amazon.com/compare/the-difference-between-monolithic-and-microservices-architecture/)
- [Microsoft Learn — Architecture en microservices](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices)
- [MDN — La relation client-serveur](https://developer.mozilla.org/fr/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview)
- [RFC 5694 — Architectures pair-à-pair, sections 2 et 3 (anglais)](https://www.rfc-editor.org/rfc/rfc5694)
- [IBM — Architecture à trois tiers (anglais)](https://www.ibm.com/think/topics/three-tier-architecture)
- [Microsoft Learn — Architecture N-tiers (anglais)](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/n-tier)
