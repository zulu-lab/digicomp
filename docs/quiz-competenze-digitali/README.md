# Quiz Vero o Falso – Competenze digitali di base

Quiz di autovalutazione per corsi di **competenze digitali di base**.
La banca contiene **170 affermazioni**: ogni volta che si preme **Start** il quiz ne estrae **30 a caso**, e il candidato risponde **Vero** o **Falso**.

Funziona direttamente nel browser, senza installare nulla e senza librerie esterne: è pronto da pubblicare gratis con **GitHub Pages**.

## Caratteristiche

- 170 domande Vero/Falso suddivise in 8 aree (21-22 domande per area):
  1. Il computer: hardware e software
  2. Sistema operativo, file e cartelle
  3. Internet e navigazione web
  4. Posta elettronica e comunicazione
  5. Sicurezza e privacy
  6. Programmi per l'ufficio (videoscrittura, fogli di calcolo, presentazioni)
  7. Smartphone, app e cloud
  8. Cittadinanza digitale e servizi online (SPID, CIE, PEC, pagoPA…)
- 30 domande casuali a ogni avvio, **distribuite su tutte le aree** (almeno 3 per area)
- Barra di avanzamento e mappa delle domande per tornare indietro e cambiare risposta
- Avviso se si consegna lasciando domande senza risposta
- Risultato finale con punteggio, esito (superato / non superato), tempo impiegato
- **Correzione completa** con risposta giusta e breve spiegazione per ogni domanda, con filtro "Mostra solo errori"
- Pulsante **Stampa risultato** (anche in PDF), con nome del candidato e data
- Adatto a smartphone, tablet e computer; tema scuro automatico; utilizzabile da tastiera (`V` = vero, `F` = falso, frecce per spostarsi)

## File del progetto

| File          | Contenuto                                             |
|---------------|-------------------------------------------------------|
| `index.html`  | La pagina del quiz                                    |
| `style.css`   | L'aspetto grafico                                     |
| `app.js`      | Il funzionamento (estrazione, punteggio, correzione)  |
| `domande.js`  | La banca delle 170 domande                            |

## Pubblicazione su GitHub Pages

1. Accedi a [github.com](https://github.com) e crea un nuovo repository (pulsante **New**), per esempio `quiz-competenze-digitali`, impostato come **Public**.
2. Nella pagina del repository scegli **Add file → Upload files** e trascina i file del progetto (`index.html`, `style.css`, `app.js`, `domande.js`, `README.md`). Conferma con **Commit changes**.
3. Vai in **Settings → Pages**. In **Build and deployment** imposta *Source* su **Deploy from a branch**, scegli il branch **main** e la cartella **/ (root)**, poi **Save**.
4. Dopo uno o due minuti il quiz sarà online all'indirizzo:
   `https://TUO-NOME-UTENTE.github.io/quiz-competenze-digitali/`

> Il quiz funziona anche senza Internet: basta aprire `index.html` con un doppio clic.

## Personalizzazione

### Modificare o aggiungere domande

Apri `domande.js` (anche direttamente su GitHub, con l'icona della matita) e segui lo schema:

```js
{ categoria: "Sicurezza e privacy",
  testo: "Una password sicura è lunga e combina lettere, numeri e simboli.",
  risposta: true,   // true = VERO, false = FALSO
  spiegazione: "Lunghezza e varietà di caratteri la rendono difficile da indovinare." },
```

- Ogni domanda è separata dalla successiva da una virgola.
- Se nel testo servono le virgolette doppie, scrivile così: `\"`.
- Il nome della `categoria` deve essere scritto sempre allo stesso modo: serve per distribuire le domande tra le aree.

### Impostazioni del quiz

All'inizio di `app.js` si trovano le impostazioni:

```js
const CONFIG = {
  numeroDomande: 30,              // domande estratte a ogni avvio
  sogliaSuperamento: 26,          // risposte corrette per superare il test (max 4 errori)
  distribuzioneEquilibrata: true, // estrazione bilanciata tra le aree
  avanzamentoAutomatico: true     // passa alla domanda successiva dopo la risposta
};
```

### Titolo

Il titolo e il sottotitolo si cambiano in `index.html`, nelle righe con `<title>`, `sopratitolo` e `<h1>`.

## Note

- Le risposte non vengono inviate né salvate da nessuna parte: tutto avviene nel browser del candidato.
- Per indicare a quali condizioni altri possono riutilizzare il quiz, puoi aggiungere una licenza dal repository: **Add file → Create new file**, nome `LICENSE`, poi **Choose a license template**.
