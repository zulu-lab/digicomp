/*
 * Quiz Vero/Falso – Competenze digitali di base
 * Nessuna libreria esterna: funziona su GitHub Pages e anche aprendo index.html dal computer.
 */
(function () {
  "use strict";

  /* ───────── Impostazioni (modificabili) ───────── */
  const CONFIG = {
    numeroDomande: 30,          // domande estratte a ogni avvio
    sogliaSuperamento: 26,      // risposte corrette necessarie per superare il test (30 - 26 = massimo 4 errori)
    distribuzioneEquilibrata: true, // true = estrae domande da tutte le aree in modo bilanciato
    avanzamentoAutomatico: true // true = dopo la risposta passa da solo alla domanda successiva
  };

  /* ───────── Controllo dati ───────── */
  if (typeof DOMANDE === "undefined" || !Array.isArray(DOMANDE)) {
    document.getElementById("app").innerHTML =
      '<div class="scheda"><p>Errore: il file <code>domande.js</code> non è stato caricato.</p></div>';
    return;
  }
  const numDomande = Math.min(CONFIG.numeroDomande, DOMANDE.length);
  const soglia = Math.min(CONFIG.sogliaSuperamento, numDomande);

  /* ───────── Stato ───────── */
  let domandeTest = [];   // le domande estratte per questo test
  let risposte = [];      // true / false / null per ogni domanda
  let indice = 0;         // domanda corrente
  let inizio = 0;         // ora di inizio (ms)
  let timerAvanti = null;

  /* ───────── Riferimenti al DOM ───────── */
  const $ = (id) => document.getElementById(id);
  const schermate = {
    start: $("schermata-start"),
    quiz: $("schermata-quiz"),
    risultati: $("schermata-risultati")
  };
  const btnScelte = Array.from(document.querySelectorAll(".btn-scelta"));

  /* ───────── Utilità ───────── */
  function mescola(array) {
    const a = array.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(testo) {
    return String(testo)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function etichetta(valore) {
    if (valore === true) return "Vero";
    if (valore === false) return "Falso";
    return "Nessuna risposta";
  }

  function formattaTempo(ms) {
    const sec = Math.round(ms / 1000);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + " min " + String(s).padStart(2, "0") + " s";
  }

  function mostra(nome) {
    Object.entries(schermate).forEach(([chiave, el]) => {
      el.classList.toggle("attiva", chiave === nome);
    });
    window.scrollTo({ top: 0 });
  }

  /* ───────── Estrazione delle domande ───────── */
  function estraiDomande() {
    if (!CONFIG.distribuzioneEquilibrata) {
      return mescola(DOMANDE).slice(0, numDomande);
    }
    // Raggruppa per area e prende lo stesso numero di domande da ciascuna,
    // poi completa con domande casuali tra quelle rimaste.
    const gruppi = {};
    DOMANDE.forEach((d) => {
      (gruppi[d.categoria] = gruppi[d.categoria] || []).push(d);
    });
    const aree = Object.keys(gruppi);
    const perArea = Math.floor(numDomande / aree.length);
    let scelte = [];
    let rimaste = [];
    aree.forEach((area) => {
      const mescolate = mescola(gruppi[area]);
      scelte = scelte.concat(mescolate.slice(0, perArea));
      rimaste = rimaste.concat(mescolate.slice(perArea));
    });
    scelte = scelte.concat(mescola(rimaste).slice(0, numDomande - scelte.length));
    return mescola(scelte);
  }

  /* ───────── Avvio ───────── */
  function avvia() {
    clearTimeout(timerAvanti);
    domandeTest = estraiDomande();
    risposte = new Array(domandeTest.length).fill(null);
    indice = 0;
    inizio = Date.now();
    $("avviso-consegna").hidden = true;
    costruisciMappa();
    mostra("quiz");
    mostraDomanda();
  }

  /* ───────── Domanda corrente ───────── */
  function mostraDomanda() {
    const d = domandeTest[indice];
    $("contatore").textContent = "Domanda " + (indice + 1) + " di " + domandeTest.length;
    $("categoria").textContent = d.categoria;
    $("testo-domanda").textContent = d.testo;

    btnScelte.forEach((btn) => {
      const selezionato = String(risposte[indice]) === btn.dataset.valore;
      btn.setAttribute("aria-pressed", selezionato ? "true" : "false");
    });

    $("btn-indietro").disabled = indice === 0;
    $("btn-avanti").hidden = indice === domandeTest.length - 1;
    aggiornaAvanzamento();
    $("testo-domanda").focus({ preventScroll: true });
  }

  function rispondi(valore) {
    clearTimeout(timerAvanti);
    risposte[indice] = valore;
    btnScelte.forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.valore === String(valore) ? "true" : "false");
    });
    aggiornaAvanzamento();
    $("avviso-consegna").hidden = true;

    if (CONFIG.avanzamentoAutomatico && indice < domandeTest.length - 1) {
      const corrente = indice;
      timerAvanti = setTimeout(() => {
        if (indice === corrente) vaiA(indice + 1);
      }, 350);
    }
  }

  function vaiA(nuovoIndice) {
    if (nuovoIndice < 0 || nuovoIndice >= domandeTest.length) return;
    clearTimeout(timerAvanti);
    indice = nuovoIndice;
    mostraDomanda();
  }

  function aggiornaAvanzamento() {
    const date = risposte.filter((r) => r !== null).length;
    const tot = domandeTest.length;
    $("risposte-date").textContent = date + (date === 1 ? " risposta data" : " risposte date");
    $("barra").style.width = (date / tot * 100) + "%";
    const barra = document.querySelector(".barra");
    barra.setAttribute("aria-valuenow", date);
    barra.setAttribute("aria-valuemax", tot);

    Array.from($("mappa").children).forEach((li, i) => {
      const btn = li.firstChild;
      btn.classList.toggle("data", risposte[i] !== null);
      btn.classList.toggle("corrente", i === indice);
      btn.setAttribute("aria-current", i === indice ? "step" : "false");
    });
  }

  function costruisciMappa() {
    const mappa = $("mappa");
    mappa.innerHTML = "";
    domandeTest.forEach((_, i) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = i + 1;
      btn.setAttribute("aria-label", "Domanda " + (i + 1));
      btn.addEventListener("click", () => vaiA(i));
      li.appendChild(btn);
      mappa.appendChild(li);
    });
  }

  /* ───────── Consegna ───────── */
  function richiediConsegna() {
    const vuote = risposte.filter((r) => r === null).length;
    if (vuote > 0) {
      $("avviso-testo").textContent = vuote === 1
        ? "C'è ancora 1 domanda senza risposta. Le domande senza risposta contano come errate."
        : "Ci sono ancora " + vuote + " domande senza risposta. Le domande senza risposta contano come errate.";
      $("avviso-consegna").hidden = false;
      $("btn-torna").focus();
    } else {
      consegna();
    }
  }

  function consegna() {
    clearTimeout(timerAvanti);
    const durata = Date.now() - inizio;
    let corrette = 0, errate = 0, vuote = 0;

    const voci = domandeTest.map((d, i) => {
      const r = risposte[i];
      let stato;
      if (r === null) { vuote++; stato = "vuota"; }
      else if (r === d.risposta) { corrette++; stato = "corretta"; }
      else { errate++; stato = "errata"; }

      const simbolo = stato === "corretta" ? "✔" : (stato === "errata" ? "✖" : "–");
      return '<li class="voce ' + stato + '">' +
        '<div class="voce-testa"><span class="voce-num">' + (i + 1) + '</span>' +
        '<span class="voce-stato" aria-hidden="true">' + simbolo + '</span>' +
        '<span class="voce-cat">' + escapeHtml(d.categoria) + '</span></div>' +
        '<p class="voce-testo">' + escapeHtml(d.testo) + '</p>' +
        '<p class="voce-risposte">La tua risposta: <strong>' + etichetta(r) + '</strong>' +
        ' · Risposta corretta: <strong>' + etichetta(d.risposta) + '</strong></p>' +
        (d.spiegazione ? '<p class="voce-spiegazione">' + escapeHtml(d.spiegazione) + '</p>' : '') +
        '</li>';
    });

    const superato = corrette >= soglia;
    const percentuale = Math.round(corrette / domandeTest.length * 100);
    const nome = $("nome").value.trim();
    const oggi = new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

    $("candidato").textContent = (nome ? nome + " · " : "") + oggi;
    $("punteggio").textContent = corrette;
    $("esito").textContent = (superato ? "Test superato" : "Test non superato") + " · " + percentuale + "%";
    $("esito").className = "esito " + (superato ? "ok" : "ko");
    $("n-corrette").textContent = corrette;
    $("n-errate").textContent = errate;
    $("n-vuote").textContent = vuote;
    $("tempo").textContent = formattaTempo(durata);
    $("correzione").innerHTML = voci.join("");
    $("solo-errori").checked = false;
    $("correzione").classList.remove("solo-errori");

    mostra("risultati");
    $("titolo-risultati").setAttribute("tabindex", "-1");
    $("titolo-risultati").focus({ preventScroll: true });
  }

  /* ───────── Eventi ───────── */
  function init() {
    document.querySelectorAll(".js-num-domande").forEach((el) => { el.textContent = numDomande; });
    document.querySelectorAll(".js-tot-domande").forEach((el) => { el.textContent = DOMANDE.length; });
    document.querySelectorAll(".js-soglia").forEach((el) => { el.textContent = soglia; });

    const conteggio = {};
    DOMANDE.forEach((d) => { conteggio[d.categoria] = (conteggio[d.categoria] || 0) + 1; });
    $("lista-argomenti").innerHTML = Object.entries(conteggio)
      .map(([cat, n]) => "<li>" + escapeHtml(cat) + " <span>(" + n + " domande)</span></li>")
      .join("");

    $("btn-start").addEventListener("click", avvia);
    $("nome").addEventListener("keydown", (e) => { if (e.key === "Enter") avvia(); });
    btnScelte.forEach((btn) => {
      btn.addEventListener("click", () => rispondi(btn.dataset.valore === "true"));
    });
    $("btn-indietro").addEventListener("click", () => vaiA(indice - 1));
    $("btn-avanti").addEventListener("click", () => vaiA(indice + 1));
    $("btn-consegna").addEventListener("click", richiediConsegna);
    $("btn-torna").addEventListener("click", () => {
      $("avviso-consegna").hidden = true;
      const primaVuota = risposte.indexOf(null);
      vaiA(primaVuota >= 0 ? primaVuota : indice);
    });
    $("btn-conferma").addEventListener("click", consegna);
    $("btn-nuovo").addEventListener("click", avvia);
    $("btn-stampa").addEventListener("click", () => window.print());
    $("solo-errori").addEventListener("change", (e) => {
      $("correzione").classList.toggle("solo-errori", e.target.checked);
    });

    // Scorciatoie da tastiera durante il quiz
    document.addEventListener("keydown", (e) => {
      if (!schermate.quiz.classList.contains("attiva")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tasto = e.key.toLowerCase();
      if (tasto === "v") { rispondi(true); e.preventDefault(); }
      else if (tasto === "f") { rispondi(false); e.preventDefault(); }
      else if (e.key === "ArrowRight") { vaiA(indice + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { vaiA(indice - 1); e.preventDefault(); }
    });

    // Avvisa prima di chiudere la pagina a test in corso
    window.addEventListener("beforeunload", (e) => {
      if (schermate.quiz.classList.contains("attiva") && risposte.some((r) => r !== null)) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
  }

  init();
})();
