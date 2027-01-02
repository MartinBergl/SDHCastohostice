# SDH Častohostice – živé výsledky hasičských soutěží

Web Sboru dobrovolných hasičů Častohostice pro soutěže v požárním útoku. Diváci i soutěžící na něm
sledují startovní listinu a výsledky živě, bez obnovování stránky.

**➡️ [sdhcastohostice.cz](https://sdhcastohostice.cz)** · [Archiv výsledků](https://sdhcastohostice.cz/archiv.html)

## Pořádané soutěže

- **Noční soutěž** – muži, ženy a PS12
- **O pohár starostky obce Častohostice** – mladší a starší děti

## Co web umí

### Pro návštěvníky

- pozvánka s odpočtem do začátku soutěže
- startovní listina a průběžné pořadí podle kategorií, časy obou terčů a ztráta na vedoucí družstvo
- finále a oznámení o nových výsledcích
- živý videopřenos z YouTube nebo Facebooku
- archiv soutěží od roku 2020 včetně Memoriálu Káje Hochmana, s videi a stažením výsledků do Excelu
- zobrazení pro mobil, tmavý režim a instalace na plochu telefonu

### Pro pořadatele

- zápis časů a správa startovní listiny po přihlášení
- import listiny z Excelu, export výsledků
- zápis pokračuje i při výpadku internetu a po připojení se sám odešle
- TV režim, který na obrazovce střídá listinu, výsledky a finále

## Jak se počítá výsledek

- Výsledný čas je **horší z obou terčů**.
- **DSQ** (diskvalifikace) nebo **NP** (neplatný pokus) na kterémkoli terči ruší celý pokus.
- Pořadí: platné časy od nejrychlejšího, potom DSQ a NP.

## Technologie

HTML, CSS a JavaScript bez frameworku a bez sestavování. Data jsou ve Firebase Realtime Database,
přihlášení pořadatelů zajišťuje Firebase Authentication a web běží na GitHub Pages.

| Soubor | Obsah |
| --- | --- |
| `index.html` | Živá aplikace |
| `archiv.html`, `archiv/` | Archiv minulých soutěží a jejich výsledky |
| `sw.js`, `manifest.json` | Offline režim a instalace na plochu |
| `images/` | Loga a ikony |
| `ROADMAP.md` | Plánované úpravy |

---

© Martin Bergl · SDH Častohostice
