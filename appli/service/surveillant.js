// Partie invisible de « Mon accueil » sur la télé Samsung (un « service » Tizen, sans écran).
// Elle continue de tourner quand Netflix ou une autre appli est à l'écran, alors que l'accueil, lui, est mis en pause.
// Quand l'appli ouverte depuis l'accueil quitte l'écran (Exit, appui long sur Retour), elle ramène « Mon accueil »
// devant, une seule fois par appli ouverte. Elle l'ouvre aussi à l'allumage de la télé.
// La touche Accueil : le menu Samsung s'affiche par-dessus l'appli sans que la télé nous prévienne (essayé le 22/12/2026).
// Écrit en JavaScript ancien : la télé de 2020 a une vieille version de Node.
'use strict';

var http = require('http');
var ACCUEIL = 'MonAccuTV1.Accueil';
var SAMSUNG = ['com.samsung.tv.csfs', 'org.tizen.menu']; // l'écran d'accueil de Samsung
var API = process.env.MONACCUEIL_API || 'http://127.0.0.1:8001/api/v2/applications/'; // la télé dit si une appli est à l'écran

// ---------------------------------------------------------------- journal en mémoire (les 80 derniers événements), utile pour un dépannage
var journal = [];
function noter(texte) {
  var t = new Date();
  journal.push(('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) + ':' + ('0' + t.getSeconds()).slice(-2) + ' ' + texte);
  if (journal.length > 80) journal.shift();
}

// Les 5 applis, lues dans reglages.js : "tele" est le numéro Tizen, "numero" celui que la télé donne à l'écran.
var applis = [];
try {
  var vm = require('vm'), fs = require('fs'), ctx = {};
  vm.runInNewContext(fs.readFileSync(__dirname + '/../reglages.js', 'utf8'), ctx);
  applis = ctx.REGLAGES.applis;
} catch (e) { noter('reglages illisibles : ' + e.message); }
function appliDe(id) {
  for (var i = 0; i < applis.length; i++) if (applis[i].tele === id) return applis[i];
  return null;
}

// ---------------------------------------------------------------- ce qu'on surveille
var suivie = null;      // numéro Tizen de l'appli ouverte depuis l'accueil
var vue = false;        // l'appli a bien été à l'écran (elle met quelques secondes à s'ouvrir)
var autre = false;      // une autre appli a pris l'écran : l'utilisateur est allé ailleurs, on ne revient pas
var attente = null;
var hdmi = false;       // le décodeur est affiché dans l'accueil
var fermee = 0;         // nombre de fois de suite où l'accueil a été vue fermée

function suivre(id) {
  if (!id || id === suivie) return;
  suivie = id; vue = false; autre = false; clearTimeout(attente); attente = null;
  noter('suit ' + id);
}
function oublier(raison) {
  if (suivie) noter('oublie ' + suivie + ' (' + raison + ')');
  suivie = null; vue = false; clearTimeout(attente); attente = null;
}
function revenir(raison) {
  noter('retour sur l\'accueil (' + raison + ')');
  oublier('retour fait');
  try {
    tizen.application.launch(ACCUEIL, function () { noter('accueil relance'); }, function (e) { noter('relance refusee : ' + (e && e.name)); });
  } catch (e) { noter('relance impossible : ' + e.message); }
}
// L'appli suivie n'est plus à l'écran : on laisse 1,5 seconde pour voir si une autre appli prend sa place.
function partie(raison) {
  if (!suivie || !vue || attente) return;
  noter('appli partie (' + raison + ')');
  attente = setTimeout(function () {
    attente = null;
    if (!suivie) return;
    if (autre) oublier('autre appli ouverte');
    else revenir(raison);
  }, 1500);
}

// 1) Les avis de la télé : une appli passe devant ou derrière.
try {
  tizen.application.addAppStatusChangeListener(function (id, active) {
    if (!suivie) return;
    if (id === ACCUEIL) { if (active) oublier('accueil revenu'); return; }
    if (id === suivie) { if (active) vue = true; else partie('avis de la tele'); return; }
    if (!active || !vue) return;
    if (SAMSUNG.indexOf(id) >= 0) revenir('accueil Samsung');
    else { autre = true; noter('autre appli : ' + id); }
  });
  noter('ecoute des avis : oui');
} catch (e) { noter('ecoute des avis : non (' + e.message + ')'); }

// 2) Toutes les secondes, on demande à la télé si l'appli suivie est encore à l'écran.
setInterval(function () {
  var appli = suivie && appliDe(suivie);
  if (!appli || !appli.numero) return;
  http.get(API + appli.numero, function (r) {
    var texte = '';
    r.on('data', function (d) { texte += d; });
    r.on('end', function () {
      var etat; try { etat = JSON.parse(texte); } catch (e) { return; }
      if (!suivie || suivie !== appli.tele) return;
      if (etat.visible) { if (!vue) noter(appli.nom + ' a l\'ecran'); vue = true; }
      else if (vue) partie(etat.running ? 'cachee' : 'fermee');
    });
  }).on('error', function () {});
}, 1000);

// ---------------------------------------------------------------- messages de l'accueil
function recevoir(donnees) {
  for (var i = 0; i < (donnees || []).length; i++) {
    var d = donnees[i], v = d.value instanceof Array ? d.value[0] : d.value;
    if (d.key === 'appli') { if (v) suivre(v); else { hdmi = false; oublier('accueil demande'); } }
    if (d.key === 'hdmi') { hdmi = v === '1'; fermee = 0; noter('decodeur ' + (hdmi ? 'a l\'ecran' : 'cache')); }
  }
}
try {
  tizen.messageport.requestLocalMessagePort('MonAccueil').addMessagePortListener(function (donnees) { recevoir(donnees); });
  noter('boite aux lettres : oui');
} catch (e) { noter('boite aux lettres : non (' + e.message + ')'); }

function demande() {
  try {
    var r = tizen.application.getCurrentApplication().getRequestedAppControl();
    if (r && r.appControl) recevoir(r.appControl.data);
  } catch (e) {}
}

// ---------------------------------------------------------------- allumage de la télé
// La télé s'allume sur l'accueil Samsung : on ouvre « Mon accueil » une fois, puis on laisse l'utilisateur tranquille.
// Arrêt à la télécommande : cette partie invisible est seulement endormie, elle voit la télé se rallumer.
// Vrai redémarrage (télé débranchée) : la télé 2020 ne nous relance pas, malgré « on-boot » dans config.xml (essayé le
// 22/12/2026). Il faut alors ouvrir « Mon accueil » une fois à la main.
var os = require('os');
var BASE = API.replace(/applications\/$/, '');
function lire(adresse, suite) {
  http.get(adresse, function (r) {
    var texte = '';
    r.on('data', function (d) { texte += d; });
    r.on('end', function () { var o = null; try { o = JSON.parse(texte); } catch (e) {} suite(o); });
  }).on('error', function () { suite(null); });
}
var ouverture = false;
function ouvrirAccueil(raison, essais) {
  if (essais === undefined) { if (ouverture) return; ouverture = true; essais = 10; noter('allumage : ' + raison); }
  lire(API + ACCUEIL, function (etat) { // la télé met quelques secondes à répondre après l'allumage
    if (etat && etat.visible) { ouverture = false; noter('accueil deja a l\'ecran'); return; }
    if (!etat && essais > 0) { setTimeout(function () { ouvrirAccueil(raison, essais - 1); }, 1000); return; }
    ouverture = false;
    revenir(raison);
  });
}
var eteinte = false, dernier = Date.now();
setInterval(function () {
  var trou = Date.now() - dernier; dernier = Date.now();
  if (trou > 15000) { noter('reveil apres ' + Math.round(trou / 1000) + ' s'); eteinte = true; }
  lire(BASE, function (tele) {
    var etat = tele && tele.device && tele.device.PowerState;
    if (etat === 'standby') { if (!eteinte) noter('tele eteinte'); eteinte = true; }
    else if (etat === 'on' && eteinte) { eteinte = false; ouvrirAccueil('tele rallumee'); }
  });
}, 2000);

// ---------------------------------------------------------------- décodeur (prise HDMI)
// Il s'affiche dans « Mon accueil » : Exit et l'appui long sur Retour ferment donc « Mon accueil » elle-même.
// On la rouvre, sauf si la télé s'éteint. Seulement cachée (une autre appli choisie dans le menu Samsung) : on ne fait rien.
setInterval(function () {
  if (!hdmi) return;
  lire(API + ACCUEIL, function (etat) {
    if (!hdmi || !etat) return;
    if (etat.running !== false) { fermee = 0; return; }
    if (++fermee < 2) return;
    hdmi = false; fermee = 0;
    lire(BASE, function (tele) {
      var alim = tele && tele.device && tele.device.PowerState;
      if (alim === 'standby' || eteinte) noter('accueil fermee, tele eteinte');
      else revenir('fermee pendant le decodeur');
    });
  });
}, 1000);

module.exports.onStart = function () {
  noter('demarre, ' + applis.length + ' applis, tele allumee depuis ' + Math.round(os.uptime()) + ' s');
  demande();
  if (os.uptime() < 180) ouvrirAccueil('demarrage de la tele');
};
module.exports.onRequest = function () { demande(); };
module.exports.onStop = module.exports.onExit = function () { noter('arrete'); };
