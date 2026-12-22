# Mon accueil, pour télé Samsung

Un écran d'accueil simple pour les télés Samsung (Tizen) : l'heure, la météo et vos cinq applis, sur un seul écran. Et surtout, **la méthode pas à pas pour l'installer soi-même**, écrite pour quelqu'un qui n'y connaît rien.

![L'écran « Mon accueil » : heure, météo et cinq tuiles](tutoriel/images/ecran.jpg)

*Photo : Ctseelig, Wikimedia Commons, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), recadrée.*

## Par où commencer

**[Ouvrir le tutoriel pas à pas](tutoriel/README.md)**, ou le télécharger en version Word à imprimer : [Tutoriel-MonAccueil-TV-Samsung.docx](tutoriel/Tutoriel-MonAccueil-TV-Samsung.docx).

![Les six étapes : outils, télé, liaison, certificat, signature, installation](tutoriel/images/parcours.png)

Il vous faut un PC sous Windows, une télé Samsung de 2019 ou plus récente, un compte Samsung gratuit et les deux appareils sur la même box.

## Ce que cette méthode a de différent

La plupart des guides installent les outils de Samsung avec le gestionnaire **Package Manager**. Pendant nos essais, il a lancé une très grosse mise à jour, qui a été interrompue et a laissé une installation inutilisable. Nous ne disons pas que cette voie ne marche jamais : nous en avons trouvé une plus courte.

Ici, on télécharge **trois fichiers officiels** de Samsung et on les range soi-même dans un seul dossier. Le tutoriel donne chaque commande, l'empreinte de chaque fichier et ce que vous devez voir à l'écran.

## Ce que fait l'appli

- Elle affiche l'heure, la météo (service gratuit [Open-Meteo](https://open-meteo.com), sans compte) et cinq tuiles.
- Elle s'ouvre toute seule quand on rallume la télé avec la télécommande, après un passage par l'écran de Samsung.
- Elle revient à l'écran quand on quitte une appli avec **Exit** ou un appui long sur **Retour**.
- Elle peut afficher la prise HDMI d'un décodeur dans une tuile.
- Elle ouvre la liste des casques Bluetooth de Samsung.

## Ses limites

- **Un seul modèle essayé :** UE43TU7125, de 2020 (Tizen 5.5). Elle peut se comporter autrement sur les autres.
- **La touche Accueil** ouvre toujours l'écran de Samsung. Une appli ne peut pas la changer.
- **Après une coupure de courant**, il faut ouvrir l'appli une fois à la main.
- **Avec un décodeur sur la prise HDMI**, il faut désactiver Anynet+ (HDMI-CEC), sinon la télécommande Samsung ne permet plus d'en sortir.
- **Le certificat Samsung expire :** le nôtre est valable un an. Il faut le renouveler pour signer une mise à jour après cette date.

## Adapter l'appli

Tout se règle dans [`appli/reglages.js`](appli/reglages.js) : la ville, la prise HDMI et les tuiles. Les numéros des applis ont été lus sur une télé française de 2020. Si une tuile ne s'ouvre pas, affichez la liste de votre télé, une fois le PC relié (étape 3 du tutoriel) :

```powershell
& "$outils\tools\sdb.exe" -s "${tele}:26101" shell 0 applist
```

Copiez le numéro de votre appli dans le réglage `tele`.

## À ne jamais publier

Votre certificat (le dossier `SamsungCertificate`), son mot de passe et l'appli signée (`.wgt`). Ce dépôt n'en contient aucun : chacun crée les siens.

## Crédits et licences

- **Code :** licence MIT, voir [LICENSE](LICENSE). Ce projet reprend l'idée et le style de [tv-home](https://github.com/mihirgupta0900/tv-home), de Mihir Gupta.
- **Photos :** licences Creative Commons BY-SA, auteurs cités dans [CREDITS.md](CREDITS.md).
- **Tutoriel :** © 2026 Kris BRUNEAU, MarketSolutions.

Projet indépendant, sans lien avec Samsung, Netflix, HBO Max, Disney+, Prime Video, YouTube ou Orange. Ces noms sont des marques de leurs propriétaires. L'appli est fournie sans garantie.
