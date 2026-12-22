// Présent seulement sur la télé Samsung : ouvre les applis installées. TELE vaut null sur l'ordinateur.
var TELE = (function () {
  'use strict';
  var api = window.tizen && window.tizen.application;
  if (!api) return null;
  var SERVICE = 'MonAccuTV1.Surveillant';
  var probleme = null; // raison si la partie invisible ne répond pas
  var refus = null;    // réponse de la télé au démarrage : elle peut dire « refusé » alors que la surveillance tourne

  // ---------------------------------------------------------------- partie invisible (service/surveillant.js)
  // Elle tourne pendant que l'appli ouverte est à l'écran, et ramène l'accueil quand on la quitte.
  // On la démarre comme TizenBrew (une demande de « service » sans rien d'autre : la télé refuse les données en plus),
  // puis on lui dit par sa boîte aux lettres quelle appli on vient d'ouvrir ('' : plus rien à surveiller).
  function demarrer() {
    try {
      api.launchAppControl(new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/service'), SERVICE,
        function () { refus = null; }, function (e) { refus = e && (e.name || e.message) || 'erreur'; });
    } catch (e) { refus = e.name || e.message; }
  }
  function ecrire(id, cle) { // cle : 'appli' (celle qu'on ouvre) ou 'hdmi' ('1' quand le décodeur est à l'écran)
    try { tizen.messageport.requestRemoteMessagePort(SERVICE, 'MonAccueil').sendMessage([{ key: cle || 'appli', value: id }]); return null; }
    catch (e) { return e.name || e.message || 'erreur'; }
  }
  function muette(r) { return 'boîte aux lettres : ' + r + (refus ? ', démarrage : ' + refus : ''); }
  demarrer(); // dès l'ouverture de l'accueil
  // Le vrai contrôle : la surveillance reçoit-elle nos messages ? Elle met quelques secondes à démarrer
  // (surtout juste après une installation) : on réessaie pendant 15 secondes avant de prévenir.
  var essais = 0;
  (function controler() {
    var r = ecrire('');
    if (!r) { probleme = null; return; }
    if (++essais < 6) { if (essais === 2) demarrer(); setTimeout(controler, 2500); }
    else probleme = muette(r);
  })();

  // ---------------------------------------------------------------- ouvrir une appli
  // rate(texte) est appelé si l'appli ne s'ouvre pas.
  function lancer(id, nom, rate, surveiller) {
    function echec(e) {
      if (surveiller) ecrire('');
      var raison = e && (e.name || e.message) || 'erreur';
      rate(raison === 'NotFoundError' ? nom + " n'est pas installée sur cette télé" : nom + " n'a pas pu s'ouvrir (" + raison + ')');
    }
    function partir() { try { api.launch(id, function () {}, echec); } catch (e) { echec(e); } }
    if (!surveiller) return partir();
    if (!ecrire(id)) { probleme = null; return partir(); }
    // Pas de réponse de la surveillance : on la relance et on réessaie avant d'ouvrir l'appli
    // (une fois l'appli ouverte, l'accueil est en pause et ne pourrait plus le faire).
    demarrer();
    setTimeout(function () { var r = ecrire(id); probleme = r ? muette(r) : null; partir(); }, 1200);
  }
  // ---------------------------------------------------------------- prise HDMI (décodeur)
  // La télé montre la prise en plein écran dans « Mon accueil » (fenêtre TV, permise aux applis comme la nôtre).
  // prise : 0 pour la première prise HDMI branchée, sinon son numéro. Si la télé refuse, on ouvre sa liste des sources.
  function hdmi(prise, montrer, rate) {
    var tv = window.tizen && tizen.tvwindow;
    function liste() { try { api.launch('com.samsung.tv.coba.source', function () {}, function () {}); } catch (e) {} }
    function echec(texte) { rate(texte + ' : choisis la prise dans la liste des sources'); liste(); }
    if (!tv) return echec('La télé ne permet pas de montrer la prise HDMI');
    try {
      tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (s) {
        var toutes = (s.connected || []).concat(prise ? s.disconnected || [] : []), choix = null;
        for (var i = 0; i < toutes.length && !choix; i++) if (toutes[i].type === 'HDMI' && (!prise || toutes[i].number === prise)) choix = toutes[i];
        if (!choix) return echec(prise ? 'Prise HDMI ' + prise + ' introuvable' : 'Aucune prise HDMI branchée');
        try {
          tv.setSource(choix, function () {
            tv.show(function () { ecrire('1', 'hdmi'); montrer(choix.number); }, function (e) { echec('Affichage HDMI refusé (' + (e && e.name) + ')'); },
              ['0px', '0px', '100%', '100%'], 'MAIN');
          }, function (e) { echec('Prise HDMI ' + choix.number + ' refusée (' + (e && e.name) + ')'); }, 'MAIN');
        } catch (e) { echec('Prise HDMI refusée (' + e.name + ')'); }
      }, function (e) { echec('Prises illisibles (' + (e && e.name) + ')'); });
    } catch (e) { echec('Prises illisibles (' + e.name + ')'); }
  }
  function cacherHdmi() { ecrire('0', 'hdmi'); try { tizen.tvwindow.hide(function () {}, function () {}, 'MAIN'); } catch (e) {} }

  return {
    hdmi: hdmi,
    cacherHdmi: cacherHdmi,
    ouvrir: function (appli, rate) { lancer(appli.tele, appli.nom, rate, true); },
    // La liste des casques et enceintes Bluetooth de Samsung : connecter, déconnecter, ajouter.
    casques: function (rate) { lancer('org.tizen.btaudiolist', 'La liste Bluetooth', rate, false); },
    // Pour l'essai : la raison si la surveillance ne répond pas, sinon null.
    probleme: function () { return probleme; },
    quitter: function () { ecrire(''); api.getCurrentApplication().exit(); }
  };
})();
