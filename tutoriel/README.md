# Installer « Mon accueil » sur une télé Samsung

Tutoriel pas à pas, sans connaissance technique. Kris BRUNEAU, MarketSolutions, 22 décembre 2026.

Version à imprimer : [Tutoriel-MonAccueil-TV-Samsung.docx](Tutoriel-MonAccueil-TV-Samsung.docx)

![L'écran « Mon accueil »](images/ecran.jpg)

*Photo : Ctseelig, Wikimedia Commons, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), recadrée.*

## Avant de commencer

« Mon accueil » est une appli qui affiche l'heure, la météo et vos cinq applis sur un seul écran. Elle n'est pas dans la boutique de Samsung : vous allez la fabriquer sur votre PC, la signer à votre nom, puis l'envoyer sur la télé.

![Le PC envoie l'appli signée à la télé par le réseau de la maison](images/ensemble.png)

*Schéma 1. Le PC fabrique l'appli, la télé la reçoit par le réseau de la maison.*

### Ce qu'il vous faut

| Élément | Précision |
|---|---|
| Une télé Samsung | Modèle de 2019 ou plus récent. La méthode a été essayée sur un modèle de 2020 (UE43TU7125) ; les menus peuvent varier sur les autres. |
| Un PC sous Windows | Prévoyez environ 3 Go libres. Le PC et la télé doivent être reliés à la même box. |
| Un compte Samsung | Adresse e-mail et mot de passe. Il sert à créer votre certificat. |
| Le fichier de l'appli | À télécharger sur la page GitHub du projet : bouton vert **Code**, puis **Download ZIP**. |

### Les mots à connaître

| Mot | Ce que cela veut dire |
|---|---|
| PowerShell | La fenêtre de Windows où l'on tape des commandes. Vous n'aurez qu'à copier et coller. |
| Adresse IP | Le numéro d'un appareil sur le réseau de la maison, par exemple 192.168.1.20. |
| Mode développeur | Un réglage de la télé qui autorise un seul PC, le vôtre, à y installer des applis. |
| Certificat | Votre signature numérique. Sans elle, la télé refuse l'appli. |
| DUID | Le numéro unique de votre télé. Le certificat est lié à ce numéro. |
| Fichier .wgt | L'appli emballée et signée, prête à être installée. |

### Le chemin en six étapes

![Les six étapes : outils, télé, liaison, certificat, signature, installation](images/parcours.png)

*Schéma 2. Suivez les étapes dans l'ordre : chacune a besoin de la précédente.*

### Ouvrir PowerShell et coller une commande

1. Cliquez sur le bouton **Démarrer** de Windows.
2. Tapez `powershell`, puis ouvrez **Windows PowerShell**.
3. Copiez la commande dans ce tutoriel (**Ctrl + C**).
4. Cliquez dans la fenêtre PowerShell, collez (**Ctrl + V**), puis appuyez sur **Entrée**.

Dans ce tutoriel, les commandes à copier ressemblent à ceci. Copiez une ligne à la fois :

```powershell
Get-Date
```

Les adresses 192.168.1.20 (le PC) et 192.168.1.50 (la télé) sont des **exemples**. Remplacez-les par les vôtres.

## Étape 1 : installer les outils Samsung

Ces outils gratuits viennent de Samsung et s'appellent **Tizen Studio** (Tizen est le système des télés Samsung). Ils créent le certificat, signent l'appli et l'envoient sur la télé.

> **Pourquoi cette méthode ?** Les guides habituels passent par le gestionnaire **Package Manager**. Pendant nos essais, il a lancé une très grosse mise à jour de tous les modules, qui n'a pas abouti. La méthode ci-dessous s'en passe : trois fichiers officiels, rangés à la main. Nous avons refait cette étape de zéro le 22 décembre 2026.

![Trois fichiers, outils.exe, module.zip et extension.zip, se rangent dans C:\TizenTV](images/gestionnaire.png)

*Schéma 3. Les trois fichiers et leur dossier d'arrivée.*

Collez toutes les commandes de cette étape **dans la même fenêtre PowerShell**, une par une.

### 1.1 Télécharger les trois fichiers

Indiquez d'abord où ranger les outils et les téléchargements :

```powershell
$outils = "C:\TizenTV"
```

```powershell
$dl = "C:\MonAccueil\telechargements"
```

```powershell
New-Item -ItemType Directory -Force $dl
```

Téléchargez les fichiers depuis le site officiel de Tizen. Attendez la fin de chaque téléchargement avant de coller la ligne suivante.

**Fichier 1 :** les outils (295 Mo).

```powershell
curl.exe -L -o "$dl\outils.exe" https://download.tizen.org/sdk/Installer/tizen-studio_6.1/web-cli_Tizen_Studio_6.1_windows-64.exe
```

**Fichier 2 :** le module du certificat (90 Mo).

```powershell
curl.exe -L -o "$dl\module.zip" https://download.tizen.org/sdk/tizenstudio/official/binary/certificate-manager-product_1.3.11_windows-64.zip
```

**Fichier 3 :** l'extension Samsung (44 Mo).

```powershell
curl.exe -L -o "$dl\extension.zip" https://download.tizen.org/sdk/extensions/tizen-certificate-extension_2.0.75.zip
```

### 1.2 Contrôler les fichiers

Chaque fichier possède une empreinte unique. Ces trois commandes la comparent à celle des fichiers que nous avons utilisés :

```powershell
(Get-FileHash "$dl\outils.exe").Hash -eq "4055f0e4a30f34fd60b66b85aad4179d563b852419a8bdaea7cb924a040d0043"
```

```powershell
(Get-FileHash "$dl\module.zip").Hash -eq "cfea80d6cf73474280c3b11992b65f9a3a870a53dd78720200cd3a5447ae9658"
```

```powershell
(Get-FileHash "$dl\extension.zip").Hash -eq "49f1aa8697e1c98a70a47c4ed232a29538340167bd9cceb121c7bea755045303"
```

Chaque ligne doit répondre **True**. Si l'une répond **False**, téléchargez de nouveau ce fichier et ne l'ouvrez pas.

### 1.3 Installer les outils

La première ligne évite de demander les droits d'administrateur. La seconde lance l'installation.

```powershell
$env:__COMPAT_LAYER = "RunAsInvoker"
```

```powershell
Start-Process "$dl\outils.exe" -ArgumentList "--accept-license","$outils" -Wait
```

Une fenêtre noire s'ouvre et les fichiers défilent. Quand elle affiche **Installation has been completed!**, appuyez sur **Entrée** pour la fermer.

> **Attention.** L'option `--accept-license` **accepte la licence de Samsung en votre nom**. Pour la lire avant, ouvrez `outils.exe` par un double clic : elle s'affiche au début, et vous pouvez ensuite annuler.

> **À savoir.** Le dossier `C:\TizenTV` ne doit pas déjà exister, sinon l'installateur le refuse. Dans ce cas, choisissez un autre nom dans la ligne `$outils` et gardez-le jusqu'au bout.

### 1.4 Ajouter le module et l'extension

Décompressez le module, puis copiez-le dans les outils :

```powershell
Expand-Archive "$dl\module.zip" "$dl\module"
```

```powershell
Copy-Item "$dl\module\data\tools\certificate-manager" "$outils\tools" -Recurse
```

L'extension est un fichier compressé qui en contient un autre. Il faut donc deux lignes pour l'ouvrir, puis une pour la copier :

```powershell
Expand-Archive "$dl\extension.zip" "$dl\extension"
```

```powershell
Expand-Archive "$dl\extension\binary\cert-add-on_2.0.75_windows-64.zip" "$dl\extension\contenu"
```

```powershell
Copy-Item "$dl\extension\contenu\data\tools\certificate-manager\*" "$outils\tools\certificate-manager" -Recurse -Force
```

### 1.5 Vérifier que tout est là

```powershell
Test-Path "$outils\tools\sdb.exe", "$outils\tools\ide\bin\tizen.bat", "$outils\tools\certificate-manager\eclipse.exe"
```

Vous devez voir :

```text
True
True
True
```

Un **False** sur les deux premières lignes : reprenez l'étape 1.3. Sur la troisième : reprenez l'étape 1.4.

> **Attention.** N'ouvrez pas **Package Manager** dans ce dossier et n'acceptez pas de mise à jour des outils. Une mise à jour interrompue supprime des fichiers indispensables, et il faut tout réinstaller.

## Étape 2 : préparer la télé

### 2.1 Relever l'adresse de votre PC

Si vous utilisez un VPN, coupez-le d'abord : il change l'adresse du PC. Collez ensuite cette commande :

```powershell
ipconfig
```

Repérez la ligne **Adresse IPv4** de votre connexion Wi-Fi ou Ethernet, par exemple 192.168.1.20. **Notez-la.**

### 2.2 Activer le mode développeur

![Applications, roue dentée, chiffres 12345, puis Developer mode sur On avec adresse du PC](images/devmode.png)

*Schéma 4. Activer le mode développeur avec la télécommande.*

1. Appuyez sur la touche **Accueil** de la télécommande, puis ouvrez **Applications**.
2. Allez sur la **roue dentée**, en haut à droite, et ouvrez-la.
3. Tapez **1 2 3 4 5**. Sans touches chiffrées, appuyez sur la touche **123** pour les afficher à l'écran.
4. Dans la petite fenêtre, mettez **Developer mode** sur **On**.
5. Dans **Host PC IP**, tapez l'adresse de votre PC, puis validez avec **OK**.
6. Gardez la touche **marche/arrêt** appuyée jusqu'à ce que la télé s'éteigne et se rallume avec le logo Samsung.

Quand vous rouvrez **Applications**, la mention **Develop mode** s'affiche en haut de l'écran.

> **À savoir.** Ce mode ne modifie ni vos applis ni vos réglages. Pour le désactiver, refaites le même chemin et choisissez **Off**.

### 2.3 Relever l'adresse de la télé

1. Ouvrez **Paramètres**, **Général**, **Réseau**, puis **État du réseau**.
2. Choisissez **Param. IP** et notez l'**adresse IP**, par exemple 192.168.1.50.

## Étape 3 : relier le PC à la télé

Laissez la télé allumée. Collez d'abord ces deux lignes, l'une après l'autre. La première indique où sont les outils, la seconde contient **l'adresse de votre télé** : corrigez-la.

```powershell
$outils = "C:\TizenTV"
```

```powershell
$tele = "192.168.1.50"
```

> **À savoir.** PowerShell oublie ces deux lignes quand vous fermez la fenêtre. Si vous la rouvrez plus tard, collez-les de nouveau avant toute autre commande.

Reliez ensuite le PC à la télé :

```powershell
& "$outils\tools\sdb.exe" connect $tele
```

Vous devez voir :

```text
connected to 192.168.1.50:26101
```

Contrôlez que la télé est bien reconnue :

```powershell
& "$outils\tools\sdb.exe" devices
```

Vous devez voir :

```text
List of devices attached
192.168.1.50:26101     device     UE43TU7125KXXC
```

Le mot **device** et le modèle de votre télé doivent apparaître. S'ils manquent, consultez le chapitre « En cas de problème ».

## Étape 4 : créer votre certificat Samsung

La télé n'accepte que les applis signées. Le certificat comporte deux parties : l'une dit **qui** a fait l'appli, l'autre dit **sur quelle télé** elle peut aller.

![Certificat d'auteur plus certificat de diffusion donnent l'appli signée](images/certificat.png)

*Schéma 5. Les deux parties du certificat.*

### 4.1 Ouvrir l'outil de certificat

Gardez la télé allumée et reliée au PC (étape 3). Collez ces deux lignes dans PowerShell :

```powershell
Set-Location "$outils\tools\certificate-manager"
```

```powershell
.\eclipse.exe -clean -data "$outils-data\certificate-manager"
```

La fenêtre **Tizen Certificate Manager** s'ouvre au bout d'**une minute environ** la première fois. Du texte technique peut s'afficher dans PowerShell : c'est normal.

![La fenêtre Tizen Certificate Manager à la première ouverture, sans profil](images/outil-vide.png)

*Image 1. L'outil de certificat à la première ouverture.*

1. Si une fenêtre **Migration for Certificate Profile** apparaît, cliquez sur **Cancel**.
2. Cliquez sur le **+**, puis choisissez **Samsung**.

> **À savoir.** N'utilisez pas `certificate-manager.exe`, dans le même dossier : chez nous, il ne s'est pas ouvert. La commande ci-dessus lance directement le bon programme.

> **Attention.** Choisissez bien **Samsung**, et non Tizen. Si « Samsung » n'apparaît pas, l'extension manque : fermez la fenêtre et reprenez l'étape 1.4.

### 4.2 Remplir l'assistant

L'assistant est en anglais. Le schéma montre, en orange, ce qu'il faut choisir à chaque écran.

![Les quatre écrans de l'assistant : type d'appareil, profil, certificat d'auteur, certificat de diffusion](images/assistant.png)

*Schéma 6. Les quatre écrans de l'assistant.*

1. **Step 1.** Choisissez **TV**, puis **Next**.
2. **Step 2.** Gardez **Create a new certificate profile**. Dans le nom, tapez `MonAccueil`, sans espace, puis **Next**.
3. **Step 3.** Gardez **Create a new author certificate**, puis **Next**.
4. Dans **Author name**, tapez votre prénom sans accent.
5. Dans **Password**, inventez un mot de passe : au moins 8 caractères, avec une minuscule, une majuscule et un chiffre. Retapez-le dans **Confirm password**.
6. Cochez **Apply the same password for the distributor certificate**, puis **Next**.
7. Votre navigateur s'ouvre sur la page de Samsung : connectez-vous à votre **compte Samsung**, puis revenez à l'assistant.
8. Gardez le dossier de sauvegarde proposé (**Backup path**), puis **Next**.
9. **Step 4.** Gardez **Create a new distributor certificate**, puis **Next**.
10. Laissez **Privilege** sur **Public**. Sous **Add individual DUIDs**, vérifiez que le numéro de votre télé est présent et coché.
11. Cliquez sur **Next**, puis sur **Finish**.

> **Attention.** Prenez un mot de passe **différent** de celui de votre compte Samsung, et notez-le. Personne ne pourra le retrouver pour vous.

Le profil **MonAccueil** apparaît alors dans la fenêtre :

![Fenêtre Tizen Certificate Manager avec le profil MonAccueil, ses certificats author et distributor](images/3.png)

*Image 2. Le certificat est créé : le profil contient « author » et « distributor ».*

### 4.3 Mettre le certificat à l'abri

Le certificat est rangé dans le dossier **SamsungCertificate** de votre session Windows. Cette commande l'ouvre :

```powershell
explorer "$HOME\SamsungCertificate"
```

- **Copiez ce dossier sur une clé USB.** Sans lui, une mise à jour de l'appli est impossible : il faudrait la supprimer, puis la réinstaller.
- **Ne l'envoyez à personne.** Il permet de signer des applis en votre nom.
- **Notez sa date de création.** Celui de notre essai, créé le 21 décembre 2026, est valable jusqu'au 21 décembre 2027. Il faut le renouveler pour signer une mise à jour après cette date.

## Étape 5 : préparer et signer l'appli

### 5.1 Copier l'appli sur le PC

![Le dossier C:\MonAccueil contient le dossier appli et le fichier MonAccueil.wgt](images/dossiers.png)

*Schéma 7. Le rangement des fichiers sur votre PC.*

Créez le dossier de travail :

```powershell
New-Item -ItemType Directory -Force C:\MonAccueil\appli
```

Sur la page `https://github.com/KrisTomcat/SamsungTV-MonAccueil`, cliquez sur le bouton vert **Code**, puis sur **Download ZIP**. Le fichier arrive dans **Téléchargements**. Décompressez-le :

```powershell
Expand-Archive "$HOME\Downloads\SamsungTV-MonAccueil-main.zip" C:\MonAccueil\projet
```

Copiez ensuite l'appli dans le dossier de travail :

```powershell
Copy-Item "C:\MonAccueil\projet\SamsungTV-MonAccueil-main\appli\*" C:\MonAccueil\appli -Recurse
```

### 5.2 Régler votre ville et votre décodeur

Ouvrez le fichier des réglages :

```powershell
notepad C:\MonAccueil\appli\reglages.js
```

| Réglage | Exemple | À quoi il sert |
|---|---|---|
| **ville** | `ville: 'Paris'` | Le nom affiché à côté de la météo. Laissez vide pour ne pas afficher la météo. |
| **latitude** et **longitude** | 48.86 et 2.35 | La position de la ville. Écrivez un point, et non une virgule. |
| **hdmi** | hdmi: 0 | La prise du décodeur Orange. 0 choisit la première prise branchée ; 1, 2 ou 3 désigne une prise précise. |
| Ordre des lignes | Orange TV, Netflix… | L'ordre des lignes est l'ordre des tuiles à l'écran. |

Ne touchez ni aux guillemets ni aux virgules de fin de ligne. Enregistrez avec **Ctrl + S**, puis fermez.

### 5.3 Signer l'appli

```powershell
& "$outils\tools\ide\bin\tizen.bat" package -t wgt -s MonAccueil -o C:\MonAccueil -- C:\MonAccueil\appli
```

Vous devez voir :

```text
Package File Location: C:\MonAccueil\Mon accueil.wgt
```

Retirez l'espace du nom du fichier, pour éviter une erreur à l'étape suivante :

```powershell
Move-Item "C:\MonAccueil\Mon accueil.wgt" C:\MonAccueil\MonAccueil.wgt -Force
```

## Étape 6 : installer et ouvrir l'appli

### 6.1 Envoyer l'appli sur la télé

L'installation coupe ce qui passe à l'écran. Vérifiez que personne ne regarde la télé, puis collez :

```powershell
& "$outils\tools\ide\bin\tizen.bat" install -s "${tele}:26101" --name MonAccueil.wgt -- C:\MonAccueil
```

Vous devez voir :

```text
Tizen application is successfully installed.
```

### 6.2 L'ouvrir une première fois

```powershell
& "$outils\tools\sdb.exe" -s "${tele}:26101" shell 0 execute MonAccuTV1.Accueil
```

Vous devez voir :

```text
... successfully launched
```

L'écran « Mon accueil » apparaît sur la télé, comme sur la page de garde de ce tutoriel.

### 6.3 La placer dans la barre de Samsung

1. Appuyez sur **Accueil**, puis ouvrez **Applications** et la **roue dentée**.
2. Choisissez **Mon accueil**, puis **Ajouter à l'accueil**.
3. Dans la barre du bas, déplacez-la en première position.

![La barre des applis Samsung avec Mon accueil en première position](images/barre.png)

*Schéma 8. « Mon accueil » en première position dans la barre de Samsung.*

## Utiliser « Mon accueil »

![Les touches utiles de la télécommande Samsung](images/telecommande.png)

*Schéma 9. Les touches utiles de la télécommande.*

### Ce qui se passe à l'allumage

Quand vous rallumez la télé avec la télécommande, l'écran de Samsung s'affiche un instant, puis « Mon accueil » s'ouvre tout seul.

Après une coupure de courant, ouvrez « Mon accueil » **une fois** depuis la barre de Samsung. L'ouverture automatique reprend ensuite.

### Si vous avez un décodeur Orange

La tuile Orange affiche la prise HDMI du décodeur. Pour que la télécommande Samsung puisse en sortir, désactivez **Anynet+** :

1. Ouvrez **Paramètres**, **Général**, puis **Gestionnaire de périphériques externes**.
2. Mettez **Anynet+ (HDMI-CEC)** sur **Arrêt**.

En contrepartie, la télécommande Samsung ne pilote plus le décodeur, et les deux appareils ne s'allument plus ensemble.

## En cas de problème

| Ce que vous voyez | Ce qu'il faut faire |
|---|---|
| **sdb connect** échoue ou reste bloqué | Vérifiez que la télé est allumée, que le VPN est coupé et que les deux appareils sont sur la même box. Contrôlez aussi l'adresse du PC avec `ipconfig` : si elle a changé, corrigez **Host PC IP** dans le mode développeur, puis redémarrez la télé. |
| La liste des appareils est vide | Relancez la commande **connect** de l'étape 3. Vérifiez que **Develop mode** est bien affiché en haut d'Applications. |
| Rien ne se passe après 12345 | Vérifiez que vous êtes dans la page ouverte par la **roue dentée**, puis retapez les chiffres. |
| « Samsung » est absent de l'outil de certificat | Fermez la fenêtre, reprenez les trois lignes de l'extension (étape 1.4), puis rouvrez l'outil (étape 4.1). |
| L'outil de certificat ne s'ouvre pas | Attendez une minute complète. Vérifiez ensuite que vous avez bien lancé `eclipse.exe` avec les deux lignes de l'étape 4.1. |
| L'installateur affiche **Invalid the destination directory** | Le dossier choisi existe déjà. Prenez un autre nom dans la ligne `$outils`, par exemple `C:\TizenTV2`. |
| Le DUID de la télé est vide | Refaites l'étape 3, puis recommencez l'assistant. Sinon, relevez le numéro sur la télé, dans **Assistance**, **Contacter Samsung**, et tapez-le. |
| La télé refuse l'installation avec un message qui parle de **certificate** | Le certificat ne correspond pas à cette télé, ou il a changé depuis la dernière installation. Vérifiez le DUID. Si l'appli était signée avec un autre certificat, supprimez-la avant de la réinstaller. |
| « $outils » n'est pas reconnu, ou le chemin commence par \tools | Vous avez rouvert PowerShell : collez de nouveau les deux premières lignes de l'étape 3. |
| Une tuile affiche « n'est pas installée sur cette télé » | Installez cette appli depuis la boutique de Samsung, puis réessayez. |
| La tuile Orange reste bloquée | Appuyez sur la touche **Source**, ou éteignez puis rallumez la télé. Mettez ensuite **Anynet+** sur **Arrêt**. |

## Mettre à jour ou supprimer

### Mettre à jour l'appli

1. Ouvrez `C:\MonAccueil\appli\config.xml` et augmentez le numéro **version** de la ligne **widget**, par exemple de 1.5.2 à 1.5.3.
2. Refaites l'étape 3, puis les étapes 5.3, 6.1 et 6.2, avec **le même certificat**.

### Installer sur une deuxième télé

Le certificat ne vaut que pour les télés dont le DUID a été enregistré. Refaites les étapes 2 et 3 avec la nouvelle télé, puis créez un certificat de diffusion qui contient son DUID. Signez ensuite l'appli de nouveau.

### Supprimer l'appli

À la télécommande : **Applications**, **roue dentée**, **Mon accueil**, puis **Supprimer**. Depuis le PC, après l'étape 3 :

```powershell
& "$outils\tools\ide\bin\tizen.bat" uninstall -s "${tele}:26101" -p MonAccuTV1.Accueil
```

## Aide-mémoire

### Les commandes à la suite

Une fois les outils installés et le certificat créé, voici tout ce qu'il faut pour signer et installer l'appli. Corrigez l'adresse de la télé et collez une ligne à la fois.

```powershell
$outils = "C:\TizenTV"
```

```powershell
$tele = "192.168.1.50"
```

```powershell
& "$outils\tools\sdb.exe" connect $tele
```

```powershell
& "$outils\tools\ide\bin\tizen.bat" package -t wgt -s MonAccueil -o C:\MonAccueil -- C:\MonAccueil\appli
```

```powershell
Move-Item "C:\MonAccueil\Mon accueil.wgt" C:\MonAccueil\MonAccueil.wgt -Force
```

```powershell
& "$outils\tools\ide\bin\tizen.bat" install -s "${tele}:26101" --name MonAccueil.wgt -- C:\MonAccueil
```

```powershell
& "$outils\tools\sdb.exe" -s "${tele}:26101" shell 0 execute MonAccuTV1.Accueil
```

### Les pages de Samsung

Elles décrivent la méthode habituelle, avec Package Manager. Elles restent utiles pour comprendre les certificats et le mode développeur.

- Outils : `https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html`
- Certificat : `https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html`
- Mode développeur : `https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html`

### Crédits

L'appli reprend l'idée et le style du projet **tv-home** de Mihir Gupta, sous licence MIT. La photo de la page de garde est « Área de Proteção Ambiental da Baleia Franca », de Ctseelig (Wikimedia Commons), sous licence CC BY-SA 4.0. Les auteurs des douze photos sont cités dans le fichier `CREDITS.md` du projet.

Samsung, Tizen, Netflix, HBO Max, Disney+, Prime Video, YouTube et Orange sont des marques de leurs propriétaires. Ce projet est indépendant de ces sociétés.
