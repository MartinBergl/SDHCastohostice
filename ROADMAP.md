# Roadmap webu SDH Častohostice

Stav k 2. 1. 2027. Soupis nedokončených bodů a technického dluhu — podklad pro zadávání práce.

## Nedokončené body z plánu

Řazeno podle toho, co přinese nejvíc užitku za nejméně práce.

| Bod | Oblast | Co to řeší | Odhad |
| --- | --- | --- | --- |
| Enter = ulož a skoč na další družstvo | Rychlé zadávání časů | Po zapsání obou terčů otevřít rovnou následující neodběhnuté družstvo. U 30 družstev za večer desítky ťuknutí navíc | Malý |
| Tiskový stylesheet | CSS | `@media print`: skrýt admin lištu, bannery a TV prvky, nechat čisté výsledkové tabulky pro vyvěšení na nástěnku | Malý |
| Výchozí téma podle systému | `index.html` | Na noční soutěž respektovat `prefers-color-scheme`. Pozor: v archivu jsme to záměrně zrušili, tady by to bylo opačné rozhodnutí | Malý |
| Automatická pojistná záloha | Admin | Každých pár minut uložit snapshot dat do `localStorage`, v nastavení nabídnout „obnovit ze zálohy". Pojistka proti omylem potvrzenému importu | Střední |
| Validace ve Firebase rules | Bezpečnost | K `.write` doplnit `.validate` na typy: `start` číslo, `cas1`/`cas2` číslo nebo DSQ/NP. Ani chybný kód pak neuloží rozbitou strukturu | Střední |
| Síň slávy nad archivem | `archiv.html` | Statistiky napříč ročníky: kdo vyhrál nejvíckrát, nejrychlejší čas historie, počty účastníků po letech. Data už v archivu jsou | Větší |
| Stabilní ID družstev | Datová vrstva | Viz Technický dluh níže — největší zásah, ale odešle i několik dalších problémů naráz | Větší |

Mimo kód zůstává ještě QR kód s adresou výsledků na plakát k vyvěšení u základny a výčepu.

## Technický dluh a známá omezení

**Patche se adresují indexem v poli, ne ID týmu.** `saveTeamPatch()` zapisuje na cestu `data/{index}/cas1`. Když druhý admin mezitím přeuspořádá listinu, patch dopadne na jiné družstvo. Zámek editace riziko zmenšil, ale neodstranil. Řešením je přechod na `teams/{id}` se stabilním ID přiděleným při založení — startovní číslo se pak stane obyčejným polem záznamu. Odpadne tím i riziko děr v poli a problémy s offline frontou po importu kratší listiny. Zásah do všech míst pracujících s `data`, včetně importu, exportu a bezpečnostních pravidel.

**Kategorie jsou napevno v kódu.** Pole `CATEGORIES` a mapa barev `BADGE` se dají měnit jen úpravou souboru. Nová kategorie navíc potřebuje vlastní CSS třídu. Při přechodu na konfiguraci v databázi bude třeba přidělovat barvy automaticky z palety.

**Sponzoři jsou napevno v HTML.** Název soutěže, datum a text pozvánky už řídí profily soutěží v uzlu `config` (admin → Nastavení → Profil soutěže). Sponzoři a kategorie zatím zůstávají v kódu.

## Rozšíření pro více sborů

Cílem je podstránka pro každý pořádající sbor s vlastní listinou, logy, názvem a pozvánkou. Zatím se zjišťuje zájem mezi sbory, ale první dvě etapy mají smysl i bez něj — zjednoduší i vlastní provoz.

1. **Vytáhnout konfiguraci do databáze.** Název soutěže, podtitul, datum, kategorie, text pozvánky a sponzory přesunout z HTML do uzlu `config`. Aplikace jede dál pro Častohostice přesně jako dnes, jen řízená daty. V admin nastavení přibude panel s políčky. Nejriskantnější část se tím otestuje na vlastním provozu.
2. **Přidat parametr sboru do adresy.** Data přesunout do `sbory/castohostice/`, adresa ve tvaru `?sbor=castohostice`. Pořád jediný sbor, ale architektura hotová.
3. **Pilot s jedním spřáteleným sborem.** Jedna soutěž na zkoušku. Ukáže, kolik podpory to reálně stojí a jak se chová databáze při dvojím provozu.
4. **Otevřít víc sborům.** Rozcestník se seznamem sborů, nahrávání loga přes Firebase Storage se zmenšením na straně prohlížeče, placený tarif.

To, co rozhodne o životaschopnosti, není kód, ale tři věci mimo něj: bezpečnostní pravidla musí sednout napoprvé (admin sboru A nesmí zapisovat sboru B), bezplatný Firebase zvládne 100 současných připojení — tři soutěže naráz s televizemi a diváky ho přetečou — a podporu v sobotu večer bude někdo muset držet.
