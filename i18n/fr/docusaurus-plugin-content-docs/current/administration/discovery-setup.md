---
sidebar_position: 16
title: Configurer la découverte locale
---

# Configurer la découverte locale

Ce guide s’adresse à l’administrateur qui prépare un poste pour la découverte. Activez d’abord les sources souhaitées dans **Supervision > Inventaire IA**, puis vérifiez les accès ci-dessous. Activer une source dans la console ne lui accorde pas de droits supplémentaires sur le poste.

Une VM doit être visible par le compte du service et en cours d’exécution avant toute tentative d’accès invité. Milvago ne démarre pas une VM arrêtée. Les outils invités sont facultatifs : utilisez un accès existant autorisé pour examiner les applications dans la VM. Ne placez aucun identifiant invité dans les signatures de reconnaissance.

Pour comprendre les résultats, revenez à [Inventaire IA](../monitoring/ai-applications.md).

Les noms et images de conteneurs restent des indices de présence. Une exécution n’est affichée que si le canal d’accès disponible permet une vérification suffisante. Sous Linux, un moteur de conteneurs appartenant à un utilisateur exige aussi des informations de processus concordantes fournies par le système. Sous Windows, les observations de l’API de conteneurs apportent actuellement des indices de présence ; elles ne prouvent pas une exécution dans la VM Linux du moteur.

Avec Podman rootless, un conteneur peut être recensé sans que son exécution soit confirmée si le système ne permet pas de relier le processus à ce conteneur, par exemple lorsque le suivi par groupes de contrôle (cgroups) est désactivé. Consultez **Visibilité**, puis vérifiez la configuration du moteur et les accès du compte de service avant d’interpréter une exécution non confirmée comme une absence d’IA.

Pour containerd sans privilèges sous Linux, y compris dans un environnement isolé par RootlessKit, le collecteur doit accéder au socket API local et pouvoir vérifier les processus depuis le système hôte. Le chemin standard est `/run/user/<uid>/containerd-rootless/containerd.sock`. Le propriétaire du processus et son groupe de contrôle doivent correspondre aux informations du moteur pour confirmer une exécution. Si un espace de noms, les permissions ou un socket personnalisé empêche cette vérification, consultez **Visibilité** : le nom ou l’image du conteneur reste un indice de présence. Cela ne rend pas accessible un socket caché dans une VM Desktop.

Pour K3s sous Linux, Milvago vérifie aussi le socket containerd local `/run/k3s/containerd/containerd.sock`. Activez la source des conteneurs pour le poste, puis consultez **Visibilité**. Confirmer une exécution nécessite l’accès à l’API du moteur et des informations de processus concordantes dans le système. Si K3s tourne dans une VM Desktop, ce socket ne devient pas automatiquement accessible depuis le poste hôte.

## Accéder aux conteneurs

Docker Desktop et ses équivalents sont visibles par les API compatibles accessibles au compte du service. Un moteur caché dans leur VM ne devient pas accessible automatiquement. Une VM sans interface exposée peut produire une observation de fournisseur via une source réseau disponible ; cela n’identifie pas son application invitée.

Sous Windows, les canaux API locaux pris en charge sont `\\.\pipe\docker_engine`, `\\.\pipe\dockerDesktopLinuxEngine` et `\\.\pipe\podman-machine-default`. Le canal propre à Podman permet la découverte lorsque Docker utilise déjà son canal par défaut. Les noms de pipe Podman personnalisés nécessitent une configuration locale par un administrateur. Rancher Desktop exige une API compatible Docker ou un socket containerd accessible au collecteur ; un moteur caché dans sa VM reste hors de cette visibilité. Sous Linux, les liens symboliques vers le même socket sont collectés comme un seul environnement. Des sockets distincts et les pipes Windows restent séparés, même s’ils annoncent le même identifiant de moteur ; un moteur exposé par des canaux distincts peut donc encore apparaître plusieurs fois.

Pour une API locale compatible Docker sur un canal personnalisé, créez `config/discovery-runtime-channels.json` dans le répertoire privé de l’agent. Renseignez `version: 1`, le `device_id` enrôlé et un tableau `channels` de chemins absolus de sockets Unix ou de pipes Windows locaux, par exemple `\\.\pipe\podman-custom` (échappez les barres inverses dans le JSON). Le fichier est limité à 16 Kio et 32 canaux. Sous Linux, le fichier et tous ses parents doivent appartenir à root et être protégés contre l’écriture utilisateur ; le fichier doit avoir le mode `0600`. Sous Windows, réservez son accès aux administrateurs et au service agent. Les URL réseau, les pipes distants et les commandes sont refusés. La découverte des conteneurs doit aussi être autorisée dans Milvago. La source « Canaux de moteurs configurés » indique si cette configuration locale a été acceptée ; la visibilité des conteneurs indique l’accès effectif aux API. Cette configuration ne démarre ni moteur ni VM. La découverte automatique de canaux personnalisés arbitraires reste indisponible.

```json
{"version":1,"device_id":"<enrolled-device-id>","channels":["/run/custom/podman.sock"]}
```

Les noms des conteneurs, références d’images et publications de ports sont des déclarations de l’API du moteur. Ils aident l’investigation sans attester du logiciel. Une interface reconnue sur un port publié du poste ne prouve pas, à elle seule, une exécution dans le conteneur déclaré.

## Configurer l’accès aux machines virtuelles

Sous Windows, les agents prenant en charge l’inventaire des VM par utilisateur peuvent compléter l’inventaire du compte de service avec les inscriptions VirtualBox et les VM VMware Workstation en cours d’exécution d’un compte non administrateur dont la session est ouverte. Cet accès ne donne aucun droit à l’intérieur des VM et ne prouve pas qu’une application IA y tourne. Les comptes déconnectés et les emplacements de configuration VirtualBox personnalisés peuvent rester hors de cette visibilité. Consultez **Visibilité** avant d’interpréter un résultat vide.

Configurez les accès invités dans le répertoire privé de données de l’agent, fichier `config/discovery-guests.json`, lié à son `device_id` enrôlé. Autorisez uniquement des UUID de VM connus. Hyper-V exige aussi un identifiant protégé dans `config/discovery-secrets/<nom>.xml`, créé pour l’identité du service agent. Aucun secret ne doit aller dans le YAML ou une requête API. Seules les VM observées en cours d’exécution sont interrogées. Après un refus d’authentification confirmé, corrigez la configuration ou l’identifiant local avant de réessayer. Les erreurs temporaires, comme un délai dépassé ou des outils encore en cours de démarrage, sont retentées lors des collectes autorisées suivantes. QEMU Guest Agent utilise un canal local du poste sans identifiants invités : un canal indisponible est retenté lors des exécutions autorisées suivantes et peut redevenir accessible lorsque les outils sont prêts.

Pour VirtualBox sous Windows, renseignez `hypervisor` avec `virtualbox`, `vm_id` avec l’UUID de la VM, `username` avec le compte invité autorisé et `credential_file` avec un nom `<nom>.password`. Stockez uniquement le mot de passe de ce compte dans le fichier protégé `config/discovery-secrets/<nom>.password`, accessible seulement aux administrateurs et au service agent. La VM doit être visible par le compte du service, avec les Guest Additions actives et `/usr/bin/python3` installé. Ce canal ne démarre pas une VM arrêtée. Un inventaire invité partiel conserve les détections positives tout en indiquant une visibilité incomplète.

Lorsque l’agent installé prend en charge la découverte HTTP invitée, activez la reconnaissance HTTP ainsi que les deux autorisations d’accès invité pour examiner aussi les services HTTP qui écoutent sur la boucle locale IPv4 dans l’invité Linux VirtualBox autorisé. Aucune redirection de port vers l’hôte ni installation de Milvago dans la VM n’est nécessaire. L’agent utilise les ports réellement en écoute, y compris les ports modifiés, et les chemins du catalogue de reconnaissance. Une interface reconnue apparaît dans cette VM ; elle ne prouve ni l’exécution de son application ni une connexion à un fournisseur externe. Cette voie ne couvre pas les services uniquement IPv6 ou HTTPS, les autres espaces réseau de l’invité, ni les invités sans accès Guest Additions autorisé et fonctionnel. Consultez **Visibilité** lorsqu’un résultat manque. Un service lent, une redirection ou une réponse trop volumineuse laisse une visibilité incomplète ; cela ne signifie pas qu’aucun service IA n’est présent.

Sur un hôte Linux, les agents qui prennent en charge la découverte HTTP invitée peuvent effectuer les mêmes vérifications par un canal libvirt/QEMU Guest Agent déjà configuré. Renseignez `hypervisor` avec `libvirt` et `vm_id` avec l’UUID de la VM dans le fichier local d’accès invité. L’invité Linux doit disposer de `/usr/bin/python3` et d’un canal QEMU Guest Agent disponible qui autorise la commande fixe de découverte. Activez la reconnaissance HTTP et les deux autorisations d’accès invité. Les ports réellement en écoute sont examinés sans les exposer à l’hôte. Cette opération ne démarre pas une VM arrêtée et n’installe pas Milvago dans l’invité. Un canal refusé ou indisponible laisse une visibilité incomplète ; vérifiez les outils invités et les accès hôte avec l’administrateur du poste.

Pour VMware Workstation sous Windows, renseignez `hypervisor` avec `vmware`, `vmx_file` avec le chemin local exact du fichier `.vmx` déjà présent dans l’inventaire, `vm_id` avec l’identifiant de cet enregistrement d’inventaire et `credential_file` avec un nom `<nom>.json`. Le fichier protégé `config/discovery-secrets/<nom>.json` contient uniquement `username` et `password`. Réservez son accès aux administrateurs et au service agent. VMware Tools doit fonctionner dans l’invité Linux. Le fichier de configuration de la VM et tous ses répertoires parents sous la racine du disque doivent être administrés, par exemple dans une arborescence protégée de Program Files. Protéger seulement le dernier répertoire dans un profil utilisateur ne suffit pas. Les configurations modifiables par un utilisateur sont refusées. Ce canal lit les métadonnées des processus sans exécuter de commande invitée ni démarrer une VM arrêtée. Les deux activations d’accès invité restent requises. Une destination fournisseur ne suffit toujours pas à identifier l’application invitée.

Après modification d’un identifiant, actualisez la date de modification de son fichier ou modifiez la configuration locale des invités pour débloquer un accès en échec. Les outils de déploiement qui préservent à la fois la taille et la date de modification ne le débloquent pas automatiquement.

## Examiner les distributions WSL

L’existence d’une distribution WSL et la lecture de ses applications sont deux résultats distincts. Sur une installation Windows compatible disposant d’un collecteur système de découverte associé, la lecture des processus vise actuellement WSL 2.6.3. La distribution doit déjà fonctionner et son propriétaire Windows doit avoir une session ouverte. Milvago ne démarre pas une distribution arrêtée. Une autre version ou une session inaccessible peut limiter le résultat à l’inventaire.

Activez la source des machines virtuelles et les deux autorisations d’accès invité avant de configurer une distribution autorisée. Dans le fichier local des accès invités, utilisez `hypervisor: "wsl"` et un `vm_id` formé du SID du compte Windows et de l’UUID de la distribution, séparés par `/`. Ces identifiants désignent le propriétaire et la distribution ; leurs noms affichés ne les remplacent pas. Aucun identifiant Linux n’est fourni. La distribution doit disposer de `/usr/bin/python3`, Python 3.9 ou ultérieur avec son module standard `ctypes`. Le collecteur exécute une lecture fixe des métadonnées de processus, sans installer d’agent Milvago dans la distribution.

Après une collecte autorisée, consultez **Visibilité** avant d’interpréter une liste d’applications vide. Un accès manquant, une version non compatible ou une liste de processus incomplète ne prouve pas une absence. Cette voie de découverte ne collecte ni prompts ni conversations.

## Associer le collecteur système Linux

L’installateur Linux prépare la connexion des navigateurs des comptes locaux, dont Firefox, et conserve la configuration existante de l’administrateur. Rouvrez le navigateur après l’installation. Si l’extension indique encore un agent déconnecté, demandez à l’administrateur du poste de vérifier le paquet installé et le service navigateur avant d’activer d’autres sources de découverte.

Les paquets Linux qui incluent le collecteur système le séparent du service navigateur sans privilèges. Une nouvelle installation d’organisation provisionne son identité depuis une configuration protégée, détenue par l’administrateur. La capture réseau et l’accès aux processus des autres utilisateurs nécessitent toujours les autorisations des sources correspondantes. Un collecteur absent ou refusé reste une visibilité incomplète.

Une installation existante conserve son identité enrôlée. Avec `discovery.manage` et `devices.read`, ouvrez son poste Linux dans **Environnements**, puis choisissez **Télécharger l’association du collecteur Linux**. Transmettez le fichier à l’administrateur du poste, qui l’importe localement :

```sh
sudo /opt/milvago-discovery/milvago-discovery-system install-anchor < milvago-linux-binding.json
sudo systemctl start milvago-discovery-enroll.service
```

Le fichier contient l’identifiant du poste, l’adresse du serveur et la clé publique de vérification, sans identifiant secret du poste. L’installation locale protégée fournit le compte de service. L’import refuse une autre organisation ou une association existante incompatible ; corrigez le profil d’installation avant de réessayer. Cette action n’active aucune source de découverte.

Le collecteur est mis à jour par le paquet Linux ; mettre à jour uniquement l’exécutable navigateur ne met pas à jour ce composant distinct. Sa connexion d’enrôlement utilise `/etc/milvago-discovery/milvago.toml` pour une autorité privée ou un proxy configuré par l’administrateur. Les accès invités et les canaux API de moteurs personnalisés de ce collecteur se configurent sous `/var/lib/milvago-discovery/config/`, avec l’identifiant du poste. Les installations Windows sans collecteur de découverte distinct associé conservent le répertoire de données de l’agent. La suppression du composant Linux conserve l’identité et les fichiers modifiés par l’administrateur.

## Préparer l’association du collecteur Windows

Avec `discovery.manage` et `devices.read`, ouvrez le poste Windows dans **Environnements**, puis choisissez **Télécharger l’association du collecteur Windows**. Remettez `milvago-windows-binding.json` à l’administrateur du poste. Ce fichier contient uniquement l’identifiant du poste, l’adresse du serveur, la clé publique de vérification et la version du fichier. Il ne contient aucun identifiant secret du poste.

Télécharger ce fichier n’installe ni ne démarre de service, n’accorde aucun droit Windows et n’active aucune source de découverte. Le collecteur distinct doit être présent et associé localement par un administrateur. Vérifiez la présence de **Milvago Discovery Community** en Community ou de **Milvago Discovery** en Enterprise. S’il manque, demandez à l’administrateur de vérifier le paquet et la version installés ; le téléchargement ne peut pas ajouter le composant à une ancienne installation. Un collecteur indisponible conserve une visibilité incomplète dans **Visibilité**.

Lorsque ce collecteur distinct est utilisé, ses configurations administrées d’accès invités et de canaux de moteurs se placent dans `%ProgramData%\MilvagoDiscovery\community\config` ou `%ProgramData%\MilvagoDiscovery\commercial\config`, selon l’édition. Utilisez l’identifiant du poste enrôlé. La configuration existante dans le répertoire de l’agent navigateur n’est pas importée automatiquement dans ce composant privilégié. Découverte, accès invités et collecte des conversations conservent leurs autorisations séparées.
