// Réglages de l'accueil (ordinateur, puis télé Samsung). L'ordre des lignes est l'ordre des tuiles.
// "site" est l'adresse ouverte sur l'ordinateur, "tele" le numéro de l'appli sur la télé Samsung (lu sur la télé),
// "numero" celui que la télé utilise pour dire si l'appli est à l'écran (lu sur la télé).
// "hdmi" : sur la télé, montrer la prise HDMI du décodeur au lieu d'ouvrir l'appli (0 : la première prise branchée,
// 1, 2, 3 : ce numéro de prise). Enlever "hdmi" pour revenir à l'appli.
// "image" (facultatif) : une image du dossier images à la place du nom, par exemple image: 'ma-tuile.png'.
var REGLAGES = {
  ville: 'Paris',         // laisser vide pour ne pas afficher la météo
  latitude: 48.86,
  longitude: 2.35,
  minutesParFond: 10,     // durée d'affichage de chaque photo
  nombreDeFonds: 12,
  applis: [
    { nom: 'Orange TV',   couleur: '#ff7900', site: 'https://tv.orange.fr', tele: 'eG4XpSuhpX.OrangeTV', numero: '3202105023867', hdmi: 0 },
    { nom: 'Netflix',     couleur: '#e50914', site: 'https://www.netflix.com/browse', tele: 'org.tizen.netflix-app', numero: '3201907018807' },
    { nom: 'HBO Max',     couleur: '#5b6b8c', site: 'https://play.hbomax.com', tele: '5b8c3eb16b.BeamCTVDev', numero: '3202301029760' },
    { nom: 'Disney+',     couleur: '#0a8f9c', site: 'https://www.disneyplus.com/fr-fr', tele: 'MCmYXNxgcu.DisneyPlus', numero: '3201901017640' },
    { nom: 'Prime Video', couleur: '#0a78ff', site: 'https://www.primevideo.com', tele: 'org.tizen.primevideo', numero: '3201910019365' }
  ]
};
