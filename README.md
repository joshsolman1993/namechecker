# RADAR · FiveM RP névellenőrző

A [helyi alkalmazás](http://localhost:4173/) böngészőből használható. A szerverhez nincs hozzáférése. Minden jelzés tájékoztatás, a döntést az admin a FiveM szerveren hozza meg.

## Indítás Windows alatt

A projekt mappájában kattints duplán a **RADAR.cmd** fájlra. Az indító Node.js-t és npm-et igényel. Ha már fut a helyi előnézet, elég megnyitni a fenti címet. Leállításhoz nyomj Ctrl+C-t az indító ablakában.

Az indító a legutóbbi elkészített változatot nyitja meg. Forrásmódosítás után futtasd az `npm run build` parancsot. A fejlesztői nézet az `npm run dev` paranccsal érhető el. Új gépen a forrásmappában először `npm ci` szükséges. A tesztelt környezet Node.js 26 és npm 11 vagy újabb.

## Használat

1. A gyorskeresőbe írj egy nevet, vagy illessz be legfeljebb 50 sort. Több sor esetén a felület átvált a tömeges nézetre. A keresést az Ellenőrzés gomb indítja.
2. A bal oldali listában válassz egy sort. A Találat szűrő a névegyezéseket, a Jelzés a névformátumot, magyar névrészt vagy saját listát érintő sorokat mutatja. A két csoport átfedhet. A jobb oldali panel a név mellett a jelzés okát is megmutatja.
3. A Másolás az aktuális sorból, a Mind a teljes listából készít jelentést. Hosszabb szöveget több Discord-üzenetbe kell szétosztani. A CSV a teljes ellenőrzés pillanatnyi állapotát tartalmazza. A végleges exporthoz várd meg az online lekéréseket.
4. A jobb felső billentyűzetikon vagy a kérdőjel megmutatja a gyorsbillentyűket. A nyílbillentyűkhöz előbb lépj ki a szövegmezőből.

## Adatok és korlátok

A helyi névjegyzék 306 rekordból és névváltozatokból áll. A hasonlósági keresés rövid neveknél szigorúbb. Az algoritmus a teljes és vegyes magyar névalakokat szótár alapján becsüli. A magyar névjegyzék részleges. Gyakori nevek, kulturálisan vegyes névalakok és rövid becenevek esetében ellenőrizd a forrást is. A javasolt RP-neveket kattintással ellenőrizheted.

A hibrid mód a karakterneveket elküldi a Wikimediának. A Beállításokban kikapcsolható. A böngésző helyben őrzi a saját listákat, beállításokat és legfeljebb 500 előzményt. Eltérő böngésző, profil vagy webcím külön tárhelyet használ. Az előzménymentés kikapcsolása után a meglévő adatok külön törölhetők. A saját tiltás vagy kivétel megjegyzésként látszik, a forrásokat nem rejti el.

A keresés nyelvenként legfeljebb hat Wikidata-jelöltet vizsgál, és kiszűri az egyértelműen eltérő című cikkeket. A szűrés valódi találatot is kihagyhat. A források változhatnak. A teljes adatbázis hiányában a „Nincs találat” sem bizonyítja, hogy a név szabad. A rate limit vagy hálózati hiba esetén a helyi eredmények megmaradnak. A Hiba szűrőből az érintett nevek újrapróbálhatók. Nagyobb listáknál a külső ellenőrzés percekig tarthat.

## Közzététel

A **RADAR-web.zip** tartalmát bontsd ki egy statikus HTTPS-tárhely nyilvános mappájába. Az index.html és az assets mappa azonos szintre kerüljön. A tárhelynek nem kell Node.js. Közvetlen fájlmegnyitás helyett használj webszervert. A Vite előnézet helyi tesztelésre való. Közzététel után ellenőrizd a Wikimedia-kapcsolatot, a vágólapot és a CSV-t. A közzétett változat nem veszi át a localhost előzményeit.

## Frissítés és tesztelés

A src/names.js groups mezőjében a függőleges vonal választja el a neveket, a hullámjel az alternatív alakokat. Ellenőrzött Wikidata-azonosító a rekord végén adható meg, például Michael De Santa~Michael Townley@Q15008050. A saját listák az alkalmazáson belül szerkeszthetők. A forrásjegyzék módosításakor ellenőrizd a szócikkeket, futtasd az `npm test` és az `npm run build` parancsot, majd frissítsd a tárhelyen a dist tartalmát.

A böngészős teszthez telepítsd a Chromiumot az `npx playwright install chromium` paranccsal, vagy állítsd a RADAR_CHROME környezeti változót a böngésző futtatható fájljára. A 4173-as porton futó előnézet mellett az `npm run ui` futtatja a tesztet.

## Források

A névadatok forrása a [Wikidata](https://www.wikidata.org/) és a helyi válogatás. A Wikipédia-előnézetek forrása a találatnál hivatkozott szócikk és annak szerzői, [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/). A szövegek rövidítve jelenhetnek meg. A képek felhasználási feltételei az egyes fájlok adatlapján találhatók. A csomag helyi betűtípusokat és Lucide ikonokat használ.

## ClassRPG szabályzatsúgó

Az oldalsáv Szabályzat gombjával, Alt+S kombinációval vagy a [közvetlen helyi címen](http://localhost:4173/#szabalyzat) nyitható meg. Írj kérdést, keresőkifejezést vagy pontszámot, például „15.6”. A keresés gépelés közben fut. A kivonat és a hozzá tartozó fórumhivatkozás külön is másolható. A keresés helyben, magyar kulcsszótövekkel, témákkal és rangsorolással működik. A kérdéseket nem küldi el külső szolgáltatónak. A rövid összefoglaló nem tartalmaz minden kivételt.

A [ClassRPG szabályzat](https://forum.classrpg.com/pages/fivem-rules/) 2026. december 19-i változata alapján 159 pont és 17 fejezet kereshető. A RADAR.cmd, az npm run dev és az npm run preview az /api/classrules útvonalon a szerverről ellenőrzi a fórumot a súgó megnyitásakor. A sikeres választ 30 percig gyorsítótárazza. Az online névellenőrzés kapcsolója csak a Wikimedia-keresést szabályozza. Aktív fórumkapcsolatnál a Teljes szabálypont alatt a felsorolás szövege is olvasható. A megváltozott pont korábbi összefoglalóját a rendszer elrejti. A forrásoldal szerkezeti változása esetén ellenőrizd a scripts/forum.js feldolgozóját.

A RADAR-web.zip statikus tárhelyen a mentett szómutatót, a kivonatokat és a fórumlinkeket használja. Az élő lekérdezéshez azonos útvonalon működő kiszolgáló szükséges. A Vite fejlesztői és előnézeti szerverét ne tedd nyilvánossá. Statikus frissítéshez futtasd az npm run rules parancsot, hasonlítsd össze a src/forum-index.json módosult pontjait a fórummal, ellenőrizd a src/answers.json szövegeit, majd csak az átnézett kivonatok version mezőjét igazítsd az indexhez. Új vagy törölt pontoknál frissítsd a teszteseteket is. Futtasd az npm run embeddings, npm test és npm run build parancsot, majd cseréld a tárhelyen a dist tartalmát.

## Helyi AI-válasz

A Windows-indítóval megnyitott [szabályzatsúgóban](http://localhost:4173/#szabalyzat) írd le a helyzetet magyarul, majd kattints az AI-válasz gombra, vagy nyomj Ctrl+Entert. A sima Enter a gyorskeresőé. Az AI külön kérésre fut. Az X megszakítja az aktuális kérést. Minden kérdés önálló, a korábbi ügyeket nem kell törölni. Ne adj meg személyes adatokat.

A helyi kiszolgáló az Ollama [Qwen3 4B](https://ollama.com/library/qwen3:4b) modelljét használja. Az eredeti gépen a modell már telepítve van. Új gépen az Ollama telepítése és elindítása után egyszer futtasd az `ollama pull qwen3:4b` parancsot (kb. 2,5 GB). A ZIP nem tartalmaz modellsúlyokat. A RADAR induláskor megpróbálja elindítani a helyi Ollamát, ha még nem fut. A RADAR_NO_OLLAMA=1 környezeti változó letiltja az automatikus indítást. A modell öt CPU-szálon fut. Tétlenség esetén a memóriában tartás ideje 3 perc. Nincs fizetős API vagy felhős modell.

A program a 127.0.0.1:11434 helyi végpontot hívja. A fórum lekéréséhez nincs szükség a kérdés elküldésére. A modell új keresőkifejezéseket javasolhat és forrásrészleteket rangsorol. A megjelenített szöveget a RADAR a kiválasztott fórumrészletekből és az adott verzióhoz ellenőrzött kivonatokból állítja össze. A szűrés korlátozza az önkényes válaszokat, de a modell kiválaszthat nem odaillő pontot és kihagyhat kivételt. Ellenőrizd a linkeket.

Az Ollama csak a saját gépen futtatott RADAR-ban érhető el. A statikus változat külön böngészős modellt használ. Ne tedd nyilvánosan elérhetővé az Ollama vagy a Vite portját.

## Böngészős AI Vercelen

A Git-alapú Vercel-projektnél a forrás gyökeréből a Vite buildet használd. A build parancsa `npm run build`, a kimenet `dist`. Sem AI-kulcs, sem Ollama nem kell. A build a kész src/semantic-index.json fájlt használja. A verziózott forrás része legyen ez a fájl is. A statikus csomag a mentett fórumváltozat kivonatait használja, a dátum a súgó tetején látszik.

A webes Szabályzat felületen az AI-válasz vagy Ctrl+Enter kérésre a böngésző letölti a [többnyelvű MiniLM](https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2) rögzített változatát a Hugging Face-ről. A futtató és a nyelvi adatok a modellel együtt első használatkor körülbelül 165 MB-ot igényelnek. A böngésző gyorsítótárazhatja a fájlokat. A számítás a felhasználó gépén történik. A szabályzati kérdés nem kerül modell-API-hoz. A letöltési szolgáltatás hálózati kapcsolatot igényel, és a tárhely adatforgalmi kerete továbbra is számít. Ha a modell nem elérhető, a gyorskereső használható marad.

A [Transformers.js](https://huggingface.co/docs/transformers.js/en/index) a kérdés jelentését a pontok előre kiszámított vektoraival hasonlítja össze. A RADAR a hagyományos egyezéseket is figyelembe veszi, és kivonatot ad forráshivatkozással. Ez nem beszélgetőmodell. A hasonló szövegek összekeverhetők. A döntést a fórum alapján ellenőrizd.

A szabályzat frissítése után az ellenőrzött kivonatokból az `npm run embeddings` parancs készít új indexet. Ehhez egyszer le kell tölteni a modellt a fejlesztői gépre. Az indexet is frissítsd a tárolóban. A böngészős mód helyben a `/?ai=browser#szabalyzat` útvonalon próbálható. A statikus próbához a dist mappát a 127.0.0.1:4182 címen kiszolgálva futtasd az `npm run static-test` parancsot.
