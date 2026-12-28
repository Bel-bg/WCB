# WCB — Word Chain Battle
## Document de conception du jeu

**Version :** 1.0  
**Statut :** Concept de référence  
**Plateforme :** Web — ordinateur et mobile  
**Langue de jeu :** Anglais  
**Technologie cible :** Next.js, TypeScript et Socket.IO

---

## 1. Présentation

**WCB (Word Chain Battle)** est un jeu multijoueur compétitif de lettres, jouable directement depuis un navigateur. Les joueurs s'affrontent dans une partie en temps réel où chacun doit trouver un mot anglais commençant par la dernière lettre du mot précédemment validé.

Le principe est volontairement simple : réfléchir vite, choisir intelligemment ses mots, gérer son temps et survivre plus longtemps que les autres.

WCB doit être immédiatement compréhensible, rapide à rejoindre et agréable à rejouer. Le jeu ne nécessite aucun compte. Un pseudonyme suffit pour rejoindre une partie.

### 1.1 Objectifs du produit

- Permettre de rejoindre une partie en quelques secondes.
- Proposer des manches courtes, dynamiques et compétitives.
- Récompenser à la fois le vocabulaire, la rapidité et la stratégie.
- Maintenir des règles simples, cohérentes et vérifiables.
- Offrir une interface soignée, fluide et parfaitement utilisable sur mobile comme sur ordinateur.

### 1.2 Principes fondamentaux

1. **Simplicité :** une règle principale, facile à comprendre.
2. **Équité :** le serveur est l'autorité pour le temps, les mots, les tours et les effets.
3. **Lisibilité :** le joueur doit toujours savoir à qui est le tour, quelle lettre est attendue et combien de temps il lui reste.
4. **Fluidité :** les transitions et retours visuels ne doivent jamais ralentir le jeu.
5. **Compétition :** chaque action doit pouvoir avoir une conséquence claire sur la partie.

---

## 2. Accès et organisation des parties

### 2.1 Accès sans inscription

Aucun compte n'est nécessaire pour jouer.

À son arrivée, le joueur choisit un pseudonyme. Celui-ci est associé à sa présence dans la session en cours et n'a pas besoin d'être enregistré durablement.

Le pseudonyme doit :
- contenir entre 2 et 16 caractères ;
- être affiché dans la partie et le classement ;
- être unique au sein d'une même partie ;
- être nettoyé des caractères dangereux et des espaces superflus.

Un joueur peut changer de pseudonyme avant de rejoindre une partie, mais pas pendant une manche.

### 2.2 Matchmaking public

Le bouton principal **Play** place le joueur dans la file d'attente publique.

- Une partie peut accueillir de 2 à 5 joueurs.
- Le système privilégie une partie en attente qui n'a pas encore atteint sa capacité.
- Si aucune partie n'est disponible, une nouvelle salle est créée.
- Une salle complète n'accepte plus de nouveaux joueurs.
- Un joueur ne peut appartenir qu'à une seule salle à la fois.

Une salle en attente passe à l'état **Ready** dès qu'elle compte au moins deux joueurs. Le lancement se fait après un court compte à rebours de 5 secondes. Les joueurs peuvent encore rejoindre pendant ce compte à rebours, dans la limite de cinq participants.

Si un joueur quitte avant le début, le compte à rebours est annulé si la salle retombe sous deux joueurs.

### 2.3 États d'une salle

Une salle peut être dans l'un des états suivants :

- **Waiting :** la salle attend des joueurs.
- **Starting :** le compte à rebours de lancement est actif.
- **Playing :** la manche est en cours.
- **Finished :** la manche est terminée et le résultat est affiché.

Les joueurs éliminés restent spectateurs jusqu'à la fin de la manche. Ils ne peuvent plus envoyer de mots ni influencer le déroulement.

### 2.4 Déconnexion et reconnexion

Une déconnexion ne doit pas permettre d'éviter une élimination.

- Le serveur conserve temporairement la place du joueur pendant 15 secondes.
- Le joueur peut reprendre sa partie avec le même identifiant de session.
- Son chronomètre continue de s'écouler pendant son absence.
- Si son délai expire avant sa reconnexion, il est éliminé.
- Après 15 secondes, sa place est libérée. S'il revient ensuite, il ne peut pas reprendre la manche terminée ou en cours.

Un joueur qui ferme volontairement la page est traité comme déconnecté. Une reconnexion ne réinitialise jamais son temps.

---

## 3. Déroulement d'une manche

### 3.1 Début de partie

Lorsque le compte à rebours se termine :

1. Le serveur mélange l'ordre des joueurs.
2. Il attribue à chaque joueur une réserve initiale de 10 secondes.
3. Le premier joueur est désigné.
4. La partie commence.

Le premier joueur peut proposer n'importe quel mot anglais accepté par le dictionnaire du jeu.

### 3.2 Règle de la chaîne

À partir du deuxième mot, chaque proposition doit commencer par la dernière lettre du mot précédent.

Exemple :

`APPLE` → `ELEPHANT` → `TIGER` → `RABBIT` → `TURTLE`

Les mots sont affichés dans leur forme normalisée en majuscules dans l'historique, mais le joueur peut les saisir en minuscules ou en majuscules.

### 3.3 Ordre des joueurs

Le tour passe au joueur vivant suivant dans l'ordre de la salle.

L'ordre est circulaire : après le dernier joueur, le tour revient au premier joueur encore en jeu.

L'effet **Inversion** change immédiatement le sens de rotation. Il ne change pas l'ordre initial des joueurs ; il inverse simplement le sens dans lequel le prochain joueur est recherché.

Si un joueur est éliminé, il est retiré de l'ordre actif.

### 3.4 Validation d'un mot

Un mot est accepté uniquement si toutes les conditions suivantes sont remplies :

1. Il contient uniquement les lettres anglaises `A` à `Z`.
2. Il respecte la lettre de départ attendue.
3. Il est présent dans le dictionnaire anglais retenu par WCB.
4. Il n'a pas déjà été utilisé pendant la manche.
5. Il respecte les éventuelles contraintes actives, notamment la longueur minimale imposée.

La validation est effectuée côté serveur. Le navigateur peut afficher un retour immédiat, mais seul le résultat du serveur fait foi.

### 3.5 Mots refusés

Un mot est refusé si :
- il n'existe pas dans le dictionnaire retenu ;
- il commence par une mauvaise lettre ;
- il a déjà été joué ;
- il ne respecte pas la longueur minimale imposée ;
- il contient un caractère non autorisé.

Un mot refusé entraîne normalement l'élimination du joueur. Si le joueur possède un Bouclier, celui-ci peut absorber cette élimination selon les règles de défense.

Un champ vide ou une tentative annulée ne constitue pas un mot : le chronomètre continue.

### 3.6 Fin de manche

La manche se termine lorsqu'il ne reste qu'un seul joueur vivant.

Ce joueur est déclaré **Winner**.

Si tous les joueurs sont éliminés dans une même résolution serveur, le classement est établi selon l'ordre des éliminations enregistré par le serveur. En cas d'égalité stricte impossible à départager, les joueurs concernés partagent la position.

---

## 4. Chronomètre et réserve de temps

Le temps est une ressource personnelle. Chaque joueur gère sa propre réserve.

### 4.1 Valeurs

- Réserve initiale : **10 secondes**.
- Gain de temps à chaque tour validé : **10 secondes**.
- Réserve maximale : **50 secondes**.
- Réserve minimale : **0 seconde**.

La réserve disponible au début du tour constitue le temps maximal dont le joueur dispose pour répondre.

### 4.2 Calcul du temps

Après un mot valide, le temps non utilisé est conservé et 10 secondes sont ajoutées, dans la limite de 50 secondes.

**Formule :**

`Nouvelle réserve = min(50, réserve actuelle - temps utilisé + 10)`

Exemples :

| Réserve au début | Temps utilisé | Réserve suivante |
|---:|---:|---:|
| 10 s | 4 s | 16 s |
| 10 s | 8 s | 12 s |
| 20 s | 5 s | 25 s |
| 45 s | 3 s | 50 s |
| 50 s | 2 s | 50 s |

Le temps utilisé est mesuré par le serveur, depuis le début effectif du tour jusqu'à la réception de la proposition.

### 4.3 Expiration

Si la réserve atteint zéro avant qu'un mot valide soit reçu, le joueur est éliminé.

Le serveur décide de l'expiration. Le chronomètre affiché dans le navigateur est une représentation visuelle synchronisée, et non une source de vérité.

### 4.4 Effet Gel du chrono

Lorsqu'il est actif, le Gel du chrono neutralise les trois premières secondes du prochain tour du joueur.

Pendant ces trois secondes :
- le joueur peut saisir et envoyer un mot ;
- le temps affiché reste stable ;
- le serveur ne déduit pas ces secondes de sa réserve.

Si le joueur répond pendant cette période, le temps utilisé pour le calcul de sa réserve commence à être compté à partir de la fin de la période protégée. Le Gel ne donne pas trois secondes supplémentaires à la réserve : il protège simplement les trois premières secondes du tour.

---

## 5. Bonus et malus

Les effets sont déclenchés automatiquement après la validation d'un mot. Ils doivent être annoncés clairement à l'écran.

### 5.1 Bouclier — bonus défensif

**Déclenchement :** mot valide de 8 lettres ou plus.

**Effet :** protège son détenteur contre une seule élimination causée par un mot invalide ou par l'expiration du temps.

Règles :
- Un joueur ne peut détenir qu'un seul bonus défensif à la fois.
- Le Bouclier est consommé lorsqu'il sauve le joueur.
- Lorsqu'il est consommé, le joueur est sauvé et son tour est considéré comme terminé.
- Le joueur suivant prend alors son tour normalement.
- Le Bouclier ne protège pas contre une déconnexion prolongée, un abandon volontaire ou une exclusion administrative.

Si le joueur possède déjà un bonus défensif, un nouveau Bouclier n'est pas ajouté.

### 5.2 Gel du chrono — bonus défensif

**Déclenchement :** valider un mot en moins de 2 secondes.

**Effet :** les trois premières secondes du prochain tour du joueur ne sont pas décomptées.

Le Gel et le Bouclier utilisent le même emplacement de bonus défensif : un joueur ne peut pas stocker les deux simultanément.

Si l'emplacement est déjà occupé, le nouveau bonus défensif n'est pas stocké. Le bonus déjà détenu est conservé.

### 5.3 Inversion — effet tactique

**Déclenchement :** utiliser au moins une fois la lettre `Q`, `X` ou `Z` dans un mot valide.

**Effet :** inverse immédiatement le sens de rotation des joueurs.

Règles :
- Un mot contenant plusieurs lettres rares ne déclenche qu'une seule inversion.
- L'inversion s'applique au passage de tour suivant.
- Elle ne change pas la lettre que le prochain joueur doit utiliser.
- Le sens de rotation inversé reste actif jusqu'à une nouvelle inversion.

### 5.4 Lettre maudite — malus

**Déclenchement :** terminer un mot valide par `Q`, `X` ou `Z`.

**Effet :** le joueur suivant doit commencer son mot par cette lettre.

Ce malus est particulièrement dangereux car certaines lettres offrent moins de possibilités lexicales.

### 5.5 Longueur imposée — malus

**Déclenchement :** mot valide de 9 lettres ou plus.

**Effet :** le joueur suivant doit proposer un mot d'au moins 5 lettres.

Règles :
- La contrainte ne concerne que le prochain joueur.
- Elle disparaît dès qu'un mot conforme est validé ou lorsque le joueur est éliminé.
- Si plusieurs contraintes de longueur devaient être appliquées simultanément, seule la contrainte la plus élevée est conservée.

### 5.6 Brouillard — malus

**Déclenchement :** un même joueur valide trois mots rapides consécutifs lors de ses trois derniers tours personnels, chaque mot ayant été envoyé en moins de 3 secondes.

**Effet :** lors du prochain tour du joueur suivant, les caractères saisis sont masqués à l'écran par des astérisques.

Règles :
- Le joueur peut toujours saisir son mot normalement.
- Le serveur reçoit et valide le mot réel.
- Seul l'affichage est masqué ; le joueur n'est pas empêché de saisir.
- Le brouillard prend fin à la validation ou à l'expiration de ce tour.
- Une erreur ou un tour non validé réinitialise la série de rapidité.

### 5.7 Amputation — malus

**Déclenchement :** proposer un palindrome valide, c'est-à-dire un mot qui se lit de la même façon dans les deux sens (`LEVEL`, `RADAR`, `REFER`).

**Effet :** le joueur suivant perd immédiatement 3 secondes de sa réserve.

Règles :
- La réserve ne peut jamais devenir négative.
- Si elle tombe à zéro, le joueur est éliminé, sauf s'il est protégé par un Bouclier.
- La pénalité est appliquée avant le début de son tour.
- Si le joueur suivant est protégé par un Bouclier, le Bouclier absorbe la pénalité et est consommé.

### 5.8 Priorité et cumul des effets

Un mot peut déclencher plusieurs effets simultanément.

Exemple : un mot de 9 lettres contenant `X` et se terminant par `Z` peut déclencher :
- le Bouclier, si l'emplacement défensif est libre ;
- l'Inversion ;
- la Lettre maudite ;
- la Longueur imposée.

Les effets tactiques et les malus peuvent se cumuler. Le seul plafond de stockage concerne l'emplacement défensif.

**Ordre de résolution côté serveur :**

1. Vérifier et enregistrer le mot.
2. Calculer le score du mot.
3. Calculer le temps restant et ajouter le bonus de temps de base.
4. Déclencher les bonus et malus obtenus.
5. Mettre à jour le sens de rotation.
6. Déterminer le prochain joueur vivant.
7. Appliquer à ce joueur les malus en attente avant le début de son tour.
8. Démarrer son chronomètre.

---

## 6. Système de points

Les points représentent la performance du joueur pendant une manche. Ils servent à établir le classement de la partie et à mesurer la contribution de chaque joueur.

### 6.1 Nom de l'unité

L'unité de score de WCB est le **Link**, abrégé **LK**.

Exemples :
- `10 LK`
- `125 LK`
- `Winner — 240 LK`

Le nom fait directement référence au principe du jeu : chaque mot crée un nouveau lien dans la chaîne.

Les LK sont des points de score, pas une monnaie achetable et pas un système d'expérience.

### 6.2 Points gagnés à chaque mot

Chaque mot valide rapporte :

| Action | Points |
|---|---:|
| Mot valide | +10 LK |
| Mot de 8 lettres ou plus | +2 LK par lettre au-delà de 7, maximum +10 LK |
| Mot validé en moins de 3 secondes | +5 LK |
| Mot contenant Q, X ou Z | +5 LK |
| Mot palindrome | +5 LK |

Les bonus de longueur, de rapidité, de lettre rare et de palindrome sont cumulables.

Exemples :
- `APPLE`, validé en 4 secondes : **10 LK**.
- `ELEPHANT`, validé en 2 secondes : **15 LK** (10 + 5 rapidité).
- Un mot de 10 lettres validé en 4 secondes : **16 LK** (10 + 6 longueur).
- Un palindrome de 5 lettres validé en 2 secondes : **20 LK** (10 + 5 rapidité + 5 palindrome).
- Un mot de 9 lettres contenant `X`, validé en 2 secondes : **23 LK** (10 + 4 longueur + 5 rapidité + 5 lettre rare).

Le joueur ne gagne aucun point pour une proposition refusée ou une élimination.

### 6.3 Points de classement final

À la fin de la manche :

| Résultat | Bonus |
|---|---:|
| 1er — Winner | +30 LK |
| 2e | +15 LK |
| 3e | +5 LK |
| 4e et 5e | +0 LK |

Le bonus est adapté au nombre de participants : seules les positions effectivement occupées sont attribuées.

### 6.4 Score total

`Score total = points des mots valides + bonus de classement`

Le score est calculé par le serveur et affiché à la fin de la manche.

### 6.5 Classement de la partie

Le classement final est établi selon :
1. la position de survie ;
2. le total de LK obtenu.

Le vainqueur est toujours le dernier joueur vivant, même si un autre joueur a marqué davantage de LK pendant la manche. Les LK mesurent la performance, mais ne remplacent jamais la condition de victoire.

### 6.6 Persistance des scores

Dans la première version, les LK sont propres à la manche et ne nécessitent pas de compte utilisateur. Ils sont affichés dans l'écran de résultat.

Une éventuelle fonctionnalité de statistiques globales pourra être ajoutée ultérieurement, avec un identifiant anonyme persistant ou un compte facultatif. Elle ne fait pas partie du périmètre initial.

---

## 7. Dictionnaire et politique linguistique

### 7.1 Langue

La seule langue acceptée est l'anglais.

Les accents ne sont pas gérés. Les caractères autorisés sont les lettres ASCII `A` à `Z`.

### 7.2 Normalisation

Avant validation :
- retirer les espaces au début et à la fin ;
- convertir le mot en majuscules ;
- refuser les espaces internes, chiffres, apostrophes, traits d'union et symboles ;
- vérifier que le mot contient uniquement `A` à `Z`.

### 7.3 Dictionnaire de référence

WCB doit utiliser un dictionnaire anglais local et versionné, embarqué ou accessible côté serveur. La validation ne doit pas dépendre d'une API externe lente au moment du tour.

La politique recommandée :
- accepter les noms communs et les formes lexicales présentes dans le dictionnaire ;
- accepter les pluriels et formes conjuguées lorsqu'ils sont répertoriés ;
- refuser les noms propres, marques, sigles et abréviations ;
- refuser les mots contenant des caractères spéciaux ;
- ne pas accepter une variante uniquement parce qu'elle ressemble à un mot anglais.

La version du dictionnaire doit être identique pour tous les joueurs d'une même manche.

### 7.4 Unicité

Un mot ne peut être joué qu'une seule fois pendant une manche, quel que soit le joueur qui l'a proposé.

La comparaison se fait après normalisation. `Apple`, `APPLE` et `apple` sont donc considérés comme le même mot.

L'historique des mots utilisés est conservé jusqu'à la fin de la manche.

---

## 8. Interface et expérience utilisateur

### 8.1 Direction générale

WCB adopte une interface sombre, minimaliste et moderne.

Le design doit privilégier :
- une hiérarchie visuelle nette ;
- une typographie lisible ;
- des contrastes maîtrisés ;
- des animations courtes et utiles ;
- des transitions fluides ;
- une interface responsive pensée aussi bien pour le tactile que pour le clavier.

L'interface ne doit pas être surchargée de décorations, de panneaux ou d'effets lumineux inutiles.

### 8.2 Écran d'accueil

L'écran d'accueil comprend :
- le logo et le nom WCB ;
- un champ de pseudonyme ;
- un bouton principal **Play** ;
- un accès aux règles ;
- un indicateur de connexion au serveur.

Le parcours pour lancer une partie doit être aussi court que possible.

### 8.3 Écran d'attente

L'écran d'attente affiche :
- le pseudonyme du joueur ;
- les participants déjà présents ;
- le nombre de places occupées sur cinq ;
- l'état de la salle ;
- un indicateur de lancement lorsque deux joueurs sont présents.

### 8.4 Écran de jeu

L'écran principal doit mettre en évidence, dans cet ordre :

1. **La lettre attendue**, élément visuel le plus important.
2. **Le chronomètre du joueur actif** et sa réserve.
3. **Le champ de saisie** et l'action de validation.
4. **Les joueurs**, leur ordre et leur statut.
5. **La chaîne de mots**, avec l'auteur de chaque mot.
6. **Les effets actifs**, bonus et contraintes.

Sur mobile, la zone de saisie doit rester facilement accessible et ne pas être masquée par le clavier virtuel.

### 8.5 Retours visuels et sonores

- Mot accepté : confirmation visuelle positive.
- Mot refusé : signal visuel négatif et motif précis.
- Bonus obtenu : animation courte et identifiable.
- Malus reçu : avertissement clair.
- Temps faible : changement progressif de l'indicateur du chronomètre.
- Élimination : transition distincte, sans bloquer les autres joueurs.
- Victoire : écran de résultat clair et satisfaisant.

Les sons sont discrets, cohérents et désactivables. Aucun son ne doit être indispensable à la compréhension d'une action.

### 8.6 Saisie

- `Entrée` valide le mot.
- Le collage (`Ctrl + V`, menu contextuel et collage tactile) est désactivé dans le champ de jeu.
- La saisie reste possible au clavier et sur mobile.
- Le champ est automatiquement focalisé au début du tour lorsque cela est possible.
- Les touches de navigation et de suppression restent fonctionnelles.

La désactivation du collage est une mesure d'ergonomie et de dissuasion, pas une garantie anti-triche. Le serveur doit toujours valider les propositions et appliquer les limites de temps.

### 8.7 Accessibilité

- Les informations ne doivent jamais être transmises uniquement par la couleur.
- Les états importants doivent aussi disposer d'un libellé ou d'une icône.
- Les animations doivent respecter la préférence de réduction des animations du système.
- Les commandes doivent être utilisables au clavier.
- Les textes et contrôles doivent conserver des contrastes suffisants.

---

## 9. Règles anti-triche et autorité serveur

Le navigateur est considéré comme un environnement non fiable.

Le serveur est responsable de :
- l'ordre des joueurs ;
- la validation lexicale ;
- l'unicité des mots ;
- la lettre attendue ;
- la réserve de temps ;
- l'expiration des tours ;
- l'attribution des points ;
- l'activation et la résolution des effets ;
- la fin de manche et le classement.

Le client ne doit jamais pouvoir annoncer lui-même qu'un mot est valide, qu'un bonus est obtenu ou qu'un joueur est éliminé.

### 9.1 Chronométrage

Le serveur utilise une horloge monotone pour mesurer les durées. Il enregistre le début de chaque tour et calcule le temps écoulé à la réception du mot.

Le navigateur affiche une estimation synchronisée avec le serveur. Une différence d'affichage ne doit pas modifier le résultat officiel.

### 9.2 Anti-spam

- Une seule proposition peut être en cours de traitement par joueur.
- Les propositions répétées ou envoyées hors tour sont ignorées.
- Les événements sont associés à l'identifiant de la salle et du joueur.
- Le serveur limite les messages anormalement fréquents.
- Un mot ne peut être validé qu'une fois.

### 9.3 Protection des sessions

Les identifiants de session doivent être imprévisibles. Les événements reçus sont vérifiés pour s'assurer que le joueur appartient bien à la salle et qu'il est autorisé à effectuer l'action demandée.

---

## 10. Architecture technique cible

### 10.1 Stack

| Couche | Choix |
|---|---|
| Framework web | Next.js |
| Langage | TypeScript |
| Interface | React |
| Styles | Tailwind CSS |
| Temps réel | Socket.IO |
| Serveur de jeu | Node.js |
| État temporaire des salles | Redis |
| Base de données | PostgreSQL, uniquement si nécessaire pour les statistiques futures |
| Validation | Dictionnaire anglais local côté serveur |

### 10.2 Responsabilités

**Next.js**
- pages d'accueil, d'attente, de jeu et de résultat ;
- composants d'interface ;
- adaptation mobile et desktop ;
- gestion de l'état visuel côté client.

**Serveur temps réel**
- matchmaking ;
- gestion des salles ;
- chronométrage ;
- moteur de règles ;
- validation des mots ;
- scores et effets ;
- synchronisation des événements.

**Redis**
- état des salles actives ;
- présence des joueurs ;
- données temporaires de partie ;
- expiration des sessions et nettoyage des salles terminées.

L'utilisation d'un serveur Socket.IO dédié est recommandée. Le serveur de jeu ne doit pas dépendre d'une fonction serverless éphémère pour maintenir des connexions persistantes.

### 10.3 Événements temps réel indicatifs

Événements client vers serveur :
- `queue:join`
- `room:leave`
- `game:submit-word`
- `game:request-state`
- `player:reconnect`

Événements serveur vers client :
- `queue:matched`
- `room:updated`
- `game:starting`
- `game:turn-started`
- `game:word-accepted`
- `game:word-rejected`
- `game:effect-triggered`
- `player:eliminated`
- `game:finished`

Chaque événement doit contenir les identifiants nécessaires et être validé côté serveur.

---

## 11. Déroulement complet d'un tour

Pour garantir un comportement identique dans toutes les situations, chaque tour suit cet ordre :

1. Le serveur identifie le prochain joueur vivant.
2. Il applique les malus en attente sur ce joueur.
3. Il vérifie si un Bouclier peut absorber une pénalité létale.
4. Il vérifie si le joueur est encore en vie.
5. Il active le Gel du chrono s'il est stocké.
6. Il annonce la lettre attendue et démarre le chronomètre.
7. Le joueur envoie un mot.
8. Le serveur normalise et valide le mot.
9. Si le mot est invalide, le serveur consomme le Bouclier si disponible ; sinon, le joueur est éliminé.
10. Si le mot est valide, le serveur l'ajoute à l'historique et calcule les LK.
11. Le serveur met à jour la réserve de temps.
12. Il déclenche les effets liés au mot.
13. Il passe au prochain joueur vivant.
14. Il vérifie la condition de fin de manche.

Un joueur ne peut jamais jouer deux fois de suite, sauf si tous les autres joueurs sont éliminés, auquel cas la manche se termine immédiatement.

---

## 12. Périmètre de la première version

### Inclus

- Accès sans compte.
- Choix d'un pseudonyme.
- Matchmaking public automatique.
- Salles de 2 à 5 joueurs.
- Parties en temps réel.
- Dictionnaire anglais et unicité des mots.
- Chronomètre cumulable plafonné à 50 secondes.
- Tous les bonus et malus définis dans ce document.
- Score en LK.
- Classement de fin de manche.
- Reconnexion temporaire.
- Interface responsive.
- Retours visuels et sonores.

### Non inclus dans la première version

- Comptes utilisateurs.
- Classement mondial permanent.
- Amis et invitations privées.
- Chat textuel ou vocal.
- Boutique et achats.
- Monnaie virtuelle achetable.
- Système de niveaux ou d'expérience.
- Classements saisonniers.
- Mode solo contre une intelligence artificielle.
- Plusieurs langues de jeu.

Ces fonctionnalités pourront être envisagées après validation du cœur du jeu.

---

## 13. Critères de qualité et de validation

La première version est considérée comme prête lorsque :

- Deux à cinq joueurs peuvent rejoindre et terminer une manche.
- Une salle complète refuse correctement les nouveaux participants.
- La lettre attendue est toujours calculée à partir du dernier mot valide.
- Un mot déjà utilisé est systématiquement refusé.
- Le chronomètre et la réserve sont cohérents sur tous les clients.
- Les bonus et malus sont déclenchés exactement selon leurs conditions.
- Une déconnexion ne permet pas de récupérer du temps.
- Les points sont identiques pour tous les clients et calculés côté serveur.
- Un joueur éliminé ne peut plus envoyer de proposition.
- Le jeu reste utilisable sur mobile et ordinateur.
- Une perte de connexion et une reconnexion ne corrompent pas l'état de la manche.

---

## 14. Résumé des règles essentielles

1. Une partie accueille de 2 à 5 joueurs.
2. Le premier mot est libre.
3. Chaque mot suivant commence par la dernière lettre du précédent.
4. Un mot ne peut être utilisé qu'une seule fois par manche.
5. Chaque joueur commence avec 10 secondes.
6. Après un mot valide, le joueur récupère 10 secondes, en conservant le temps non utilisé, sans dépasser 50 secondes.
7. Un mot invalide ou un temps écoulé élimine le joueur, sauf protection applicable.
8. Les bonus et malus se déclenchent automatiquement.
9. Les points sont comptabilisés en LK.
10. Le dernier joueur vivant gagne la manche.

**WCB — Think fast. Link words. Stay alive.**
