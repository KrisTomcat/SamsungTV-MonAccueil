// Écran d'accueil : heure, météo et applis. JavaScript ancien (ES5), pour le navigateur des télés de 2020.
(function () {
  'use strict';
  var applis = REGLAGES.applis, choisie = 0, tuiles = [];
  // Présent seulement dans une version Windows, non fournie ici, qui ouvre les sites dans la même fenêtre.
  var programme = window.chrome && window.chrome.webview;
  function el(id) { return document.getElementById(id); }

  function ajuster() {
    var e = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    el('ecran').style.transform = 'translate(' + (window.innerWidth - 1920 * e) / 2 + 'px,' +
      (window.innerHeight - 1080 * e) / 2 + 'px) scale(' + e + ')';
    // Bouton inutile quand la page occupe déjà tout l'écran (F11, bouton ou télé).
    el('plein').style.display = TELE || (!programme && window.innerHeight >= screen.height) ? 'none' : '';
  }

  // ---------------------------------------------------------------- heure
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function deux(n) { return (n < 10 ? '0' : '') + n; }
  function horloge() {
    var d = new Date(), h = d.getHours();
    el('bonjour').textContent = h >= 5 && h < 18 ? 'Bonjour' : 'Bonsoir';
    el('heure').textContent = deux(h) + ':' + deux(d.getMinutes());
    el('date').textContent = JOURS[d.getDay()] + '  ' + d.getDate() + ' ' + MOIS[d.getMonth()];
  }

  // ---------------------------------------------------------------- météo (Open-Meteo, gratuit et sans compte)
  var SOLEIL = '<circle cx="24" cy="24" r="9" fill="#ffc83d"/><path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5" stroke="#ffc83d" stroke-width="3" stroke-linecap="round"/>';
  var LUNE = '<path d="M31 6a18 18 0 1 0 11 27A15 15 0 0 1 31 6z" fill="#ffe3a0"/>';
  var NUAGE = '<path d="M14 36a9 9 0 0 1 0-18 12 12 0 0 1 22-1 9.5 9.5 0 0 1 0 19z" fill="#e8edf3"/>';
  var PETIT_SOLEIL = '<circle cx="33" cy="14" r="8" fill="#ffc83d"/>';
  function gouttes(c) { return '<path d="M16 39l-2 6M25 39l-2 6M34 39l-2 6" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>'; }
  function ciel(code, jour) {
    if (code === 0) return [jour ? SOLEIL : LUNE, jour ? 'Ensoleillé' : 'Ciel dégagé'];
    if (code === 1) return [jour ? SOLEIL : LUNE, 'Peu nuageux'];
    if (code === 2) return [(jour ? PETIT_SOLEIL : '') + NUAGE, 'Partiellement nuageux'];
    if (code === 3) return [NUAGE, 'Couvert'];
    if (code <= 48) return [NUAGE, 'Brouillard'];
    if (code <= 57) return [NUAGE + gouttes('#6cb8ff'), 'Bruine'];
    if (code <= 67) return [NUAGE + gouttes('#6cb8ff'), 'Pluie'];
    if (code <= 77) return [NUAGE + gouttes('#ffffff'), 'Neige'];
    if (code <= 82) return [(jour ? PETIT_SOLEIL : '') + NUAGE + gouttes('#6cb8ff'), 'Averses'];
    if (code <= 86) return [NUAGE + gouttes('#ffffff'), 'Averses de neige'];
    return [NUAGE + '<path d="M26 30l-7 9h6l-3 8 9-11h-6l3-6z" fill="#ffc83d"/>', 'Orage'];
  }
  var recueLe = 0;
  function montrerMeteo(oui) { el('meteo').style.display = el('prevision').style.display = oui ? '' : 'none'; }
  function meteo() {
    if (!REGLAGES.ville) { montrerMeteo(false); return; }
    var x = new XMLHttpRequest();
    x.open('GET', 'https://api.open-meteo.com/v1/forecast?latitude=' + REGLAGES.latitude + '&longitude=' + REGLAGES.longitude +
      '&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1');
    x.timeout = 10000;
    x.onload = function () {
      try {
        var r = JSON.parse(x.responseText), c = ciel(r.current.weather_code, r.current.is_day === 1);
        el('icone').innerHTML = '<svg viewBox="0 0 48 48">' + c[0] + '</svg>';
        el('temps').textContent = Math.round(r.current.temperature_2m) + '°  ' + c[1] + '  ·  ' + REGLAGES.ville;
        el('prevision').textContent = "Aujourd'hui : " + ciel(r.daily.weather_code[0], true)[1].toLowerCase() + ', ' +
          Math.round(r.daily.temperature_2m_min[0]) + '° à ' + Math.round(r.daily.temperature_2m_max[0]) + '°';
        recueLe = Date.now();
        montrerMeteo(true);
      } catch (e) { echec(); }
    };
    x.onerror = x.ontimeout = echec;
    x.send();
  }
  function echec() { if (Date.now() - recueLe > 3 * 3600 * 1000) montrerMeteo(false); }

  // ---------------------------------------------------------------- photos
  var fond = Math.floor(Math.random() * REGLAGES.nombreDeFonds), devant = 'fond1';
  function photo() {
    var image = new Image();
    fond = fond % REGLAGES.nombreDeFonds + 1;
    image.onload = function () {
      var avant = el(devant);
      devant = devant === 'fond1' ? 'fond2' : 'fond1';
      el(devant).style.backgroundImage = 'url(' + image.src + ')';
      el(devant).className = 'fond visible';
      avant.className = 'fond';
    };
    image.src = 'fonds/' + deux(fond) + '.jpg';
  }

  // ---------------------------------------------------------------- applis
  var enHaut = false; // sur la télé, la flèche du haut choisit le bouton des casques
  function choisir(i) {
    choisie = Math.max(0, Math.min(applis.length - 1, i));
    for (var j = 0; j < tuiles.length; j++) tuiles[j].className = 'tuile' + (j === choisie && !enHaut ? ' choisie' : '');
    el('casques').className = enHaut ? 'choisi' : '';
    el('titre').textContent = applis[choisie].nom;
    el('lueur').style.background = 'radial-gradient(ellipse 57% 57% at 50% 100%, ' + applis[choisie].couleur + ', transparent)';
  }
  var cache;
  function dire(texte, duree) {
    el('message').textContent = texte;
    el('message').className = 'visible';
    clearTimeout(cache);
    cache = setTimeout(function () { el('message').className = ''; }, duree);
  }
  var enHdmi = false; // la prise HDMI du décodeur est à l'écran ; Retour revient aux tuiles
  function montrerHdmi(oui) {
    enHdmi = oui;
    document.documentElement.className = oui ? 'hdmi' : '';
    if (!oui) TELE.cacherHdmi();
  }
  function ouvrir() {
    var appli = applis[choisie];
    if (TELE && appli.hdmi !== undefined) {
      dire('Ouverture de ' + appli.nom + '…', 2500);
      return TELE.hdmi(appli.hdmi, function () { montrerHdmi(true); }, function (texte) { dire(texte, 8000); });
    }
    dire('Ouverture de ' + appli.nom + '…', 2500);
    if (TELE) { TELE.ouvrir(appli, function (texte) { dire(texte, 6000); }); verifierSurveillance(); }
    else if (programme) programme.postMessage(appli.site);
    else window.open(appli.site, '_blank', 'noopener'); // "noopener" : le site ouvert n'a aucun accès à cette page
  }
  function casques() {
    dire('Ouverture de la liste Bluetooth…', 2500);
    TELE.casques(function (texte) { dire(texte, 6000); });
  }
  function creerTuile(i) {
    var t = document.createElement('div');
    if (applis[i].image) t.style.backgroundImage = 'url(images/' + applis[i].image + ')';
    else { t.style.backgroundColor = applis[i].couleur; t.textContent = applis[i].nom; }
    t.onmouseenter = function () { choisir(i); };
    t.onclick = function () { choisir(i); ouvrir(); };
    tuiles.push(t);
    el('barre').appendChild(t);
  }

  document.addEventListener('keydown', function (e) {
    if (enHdmi) { // le décodeur se pilote avec sa propre télécommande ; Retour de la Samsung revient aux tuiles
      if (e.keyCode === 10009) montrerHdmi(false);
      e.preventDefault();
      return;
    }
    if (e.keyCode === 38 && TELE) { enHaut = true; choisir(choisie); }
    else if (e.keyCode === 40 || (enHaut && (e.keyCode === 37 || e.keyCode === 39))) { enHaut = false; choisir(choisie); }
    else if (e.keyCode === 37) choisir(choisie - 1);
    else if (e.keyCode === 39) choisir(choisie + 1);
    else if (e.keyCode === 13) { if (!e.repeat) { if (enHaut) casques(); else ouvrir(); } }
    else if (e.keyCode === 10009 && TELE) TELE.quitter(); // touche Retour de la télécommande Samsung
    else return;
    e.preventDefault();
  });
  window.addEventListener('resize', ajuster);
  // Retour sur l'accueil après une appli : la télé avait mis la page en pause.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    if (enHdmi) montrerHdmi(false); // télé éteinte pendant Orange : on retrouve les tuiles, pas une prise peut-être sans image
    horloge(); meteo();
  });
  if (programme) el('plein').textContent = 'Quitter';
  el('plein').onclick = function () {
    if (programme) programme.postMessage('quitter');
    else document.documentElement.requestFullscreen();
  };

  if (TELE) {
    el('casques').style.display = 'block';
    el('casques').onclick = function () { enHaut = true; choisir(choisie); casques(); };
  }
  for (var i = 0; i < applis.length; i++) creerTuile(i);
  // Pour l'essai : prévenir si la partie invisible qui ramène l'accueil n'a pas démarré.
  if (TELE) setTimeout(function () { var p = TELE.probleme(); if (p) dire('Surveillance non démarrée (' + p + ')', 8000); }, 16000);
  // Pareil juste après l'ouverture d'une appli (le message reste visible en revenant).
  function verifierSurveillance() { setTimeout(function () { var p = TELE.probleme(); if (p) dire('Surveillance non démarrée (' + p + ')', 15000); }, 2000); }
  ajuster(); choisir(0); montrerMeteo(false);
  horloge(); setInterval(horloge, 1000);
  meteo(); setInterval(meteo, 30 * 60 * 1000);
  photo(); setInterval(photo, REGLAGES.minutesParFond * 60 * 1000);
})();
