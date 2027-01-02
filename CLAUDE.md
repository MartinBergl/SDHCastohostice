# Web SDH Častohostice — živé výsledky soutěží

## O projektu

Web se živými výsledky hasičských soutěží. Běží na GitHub Pages, data v Firebase Realtime Database,
přihlášení adminů přes Firebase Auth. **Žádný build, žádné npm** — každý soubor je samostatný
a edituje se přímo.

| Soubor | Obsah |
| --- | --- |
| `index.html` | Celá živá aplikace (~4 800 řádků): CSS, HTML a jeden `<script type="module">` s Firebase SDK |
| `archiv.html` | Archiv minulých soutěží. Čte statické JSON, nepřipojuje se k Firebase. Seznam soutěží i videí je v poli `EVENTS` |
| `archiv/*.json` | Soutěže z let 2020–2026 ve formátu exportu z aplikace |
| `sw.js`, `manifest.json` | PWA — offline režim a instalace na plochu |
| `images/` | Loga v hlavičce, sponzoři, ikony PWA |
| `ROADMAP.md` | Plánované úpravy a technický dluh |

## Datový model

- `data` — pole družstev: `{ start, team, kategorie, cas1, cas2, zapisCas }`
- `doneSet` — množina startovních čísel odběhnutých družstev
- `phase` — `hidden` (pozvánka) nebo `results` (výsledky viditelné návštěvníkům)
- `finaleData` — finalisté, vazba na původní družstvo přes `sourceStart`
- Prázdná pozice ve startovní listině = prázdný název nebo samé pomlčky (`isEmptyTeam()`)
- `config/activeProfile` + `config/profiles/{nocni|detska}` — profily soutěží (hlavička, pozvánka,
  `startAt` pro datum/odpočet). Výchozí texty v `DEFAULT_PROFILES` platí, dokud profil v databázi není
  nebo když se `config` nenačte. Poslední stav se drží v `localStorage` (`sdh-config`).
  Přepnutí profilu nesmí sahat na `data`, `done` ani `finale`.
- `config/stream` — živý přenos `{ service, videoId, active }`, `service` je `youtube` nebo `facebook` (chybějící = `youtube`).
  Ukládá se jen ID videa (`parseStreamLink()`), nikdy celá adresa. Adresy přehrávačů jsou v `STREAM_SERVICES`.
  Přehrávač se návštěvníkovi načte až po kliknutí; admin a TV režim ho na stránce nemají.
  Facebook živé video na cizím webu v telefonu nepřehraje, proto tam návštěvník dostane jen odkaz (`IS_MOBILE`).
- Archiv, pole `EVENTS`: `video: { id, length }` připojí k soutěži video z YouTube, položka bez `file` nemá výsledky
  a ukáže jen video. Některá videa YouTube na `127.0.0.1` nepřehraje („Video není možné přehrát“), na webu hrají.
- Archivní JSON s `meta.jenVyslednyCas: true` má jen výsledný čas (v `cas1`, `cas2` je `null`). Archiv i export pak
  schovají sloupce terčů (a startovní čísla, pokud je žádné družstvo nemá).
- Archiv, Memoriál Káje Hochmana: kategorie `Sání` je zvláštní disciplína týchž družstev, do počtu družstev se nepočítá.
  `pokusy: [[levý, pravý], [levý, pravý]]` jsou dva pokusy, `cas1`/`cas2` je ten započítaný (lepší) — řadí se jen podle něj.
  Pokus zrušený i přes naměřené časy má třetí hodnotu: `[levý, pravý, 'NP']`.
- `localStorage` admina: `sdh_offline_queue` — zápisy, které Firebase ještě nepotvrdil;
  `sdh_admin_snapshot` — kopie posledního stavu soutěže. Použije se jen při načtení stránky bez internetu,
  nejvýš 12 hodin stará, a odhlášením se smaže. `sdh-admin-email` — e-mail posledního přihlášeného admina,
  předvyplní se do přihlášení a odhlášením se nemaže. Heslo se neukládá nikdy.

## Pravidla hodnocení — nikdy neměnit bez výslovného zadání

- **Výsledný čas je horší z obou terčů** (oba terče musí spadnout).
- **DSQ nebo NP na kterémkoli terči ruší celý pokus**, případný čas na druhém terči se nepočítá.
  DSQ má přednost před NP.
- **Řazení:** platné časy vzestupně → DSQ/NP → družstva bez zápisu.
- Ústřední funkce: `bestTime()`, `cmpBest()`, `parseTimeVal()`, `isEmptyTeam()`.
  Každá úprava, která se dotýká časů nebo pořadí, musí jít přes ně — nikdy nepočítat pořadí zvlášť.

## Pravidla při úpravách

- **Strukturní změny zapisovat okamžitě:** `saveData(true)` u přidání, mazání, přesunu
  a přečíslování. Odložený zápis u změny startovních čísel už jednou způsobil duplicitní
  startovní čísla — mezi pořízením změny a zápisem dorazil snapshot z Firebase a přepsal pole
  novými objekty. Debounce je jen pro drobné změny.
- **Soutěžní data zapisovat jen přes `dbWrite()`** (`data`, `done`, `finale`, `phase`, `history`),
  nikdy přímo přes `set()`/`update()`. Zápis se nejdřív uloží do fronty a smaže se až po potvrzení,
  odesílá se v pořadí fronty a až po dokončení celé úpravy — jinak se ztrácejí časy při výpadku.
- **Data z Firebase vždy filtrovat:** `(snap.val() || []).filter(Boolean)` — databáze vrací pole
  s `null` prvky, pokud v ní chybí některý index.
- **Rozdělení rolí držet:** editační režim je výhradně o složení listiny (názvy, kategorie, pořadí),
  hlavní stránka o zápisu průběhu (časy, odběhnutí). Časy ani označení odběhnutí se v editačním
  režimu nezadávají.
- **Escapovat přes `esc()`** všude, kde do HTML vstupuje název družstva, e-mail nebo kategorie.
- **TV režim (`?tv`) se vždy chová jako návštěvník,** i když je v jiném okně přihlášený admin
  (Firebase sdílí přihlášení mezi okny).
- **Lišta kategorií (`#catNav`, jen do 700 px)** se skládá z bloků `.category-block` v `renderCatNav()`, kterou volá `renderResults()`.
  Na mobilu se lepí k hornímu okraji — další lepivý prvek nahoře by se s ní překryl. Při změně její výšky upravit `scroll-margin-top`.
- **OG tagy pro sdílení** jsou napevno v hlavičce `index.html` i `archiv.html` (roboti nespouští JavaScript), texty proto musí platit pro
  obě soutěže. Obrázek `images/og-nahled.jpg` (1200×630) při výměně přejmenovat, Facebook si starý drží v mezipaměti.
- **Service worker (`sw.js`) bere stránky vždy nejdřív ze sítě,** uloženou kopii použije jen bez spojení.
  Po změně `index.html` nebo `archiv.html` se proto verze cache zvyšovat nemusí.
  Při změně verze knihovny (Firebase SDK, xlsx) upravit adresu i v seznamu `EXTRA` v `sw.js`
  a zvýšit `const CACHE = 'sdh-castohostice-vN'`.

## Ověření po každé změně

1. **Syntaxe modulu** — celá aplikace je jeden `<script type="module">`, překlep ji shodí celou:
   ```bash
   python3 -c "import re;h=open('index.html').read();m=re.search(r'<script type=\"module\">(.*?)</script>',h,re.S);open('/tmp/check.mjs','w').write(m.group(1))" && node --check /tmp/check.mjs
   ```
2. **Lokální test přes server,** ne otevřením souboru — z `file://` se nenačtou archivní JSON
   ani neběží service worker:
   ```bash
   python3 -m http.server 8000
   ```
3. U změn v hodnocení časů ověřit na reálných datech z `archiv/*.json`.

## Čeština

Komentáře v kódu, texty v UI i odpovědi píš česky.
