# RADAR tesztjelentés

- A kiadási változat elkészült az npm run build paranccsal.
- 7 sikeres automatikus teszt ellenőrzi a névváltozatokat, a helyi névjegyzéket, a magyar névrészeket, a névgenerátort, az exportot, a téves átirányítást és a címellenőrzést.
- Chromium alatt 10 ismételt sorral szimulált hálózati hiba és újrapróbálás után a sorok frissültek. 50 soros helyi listán a kijelölés, a listára vétel, a vágólap, az 51 soros CSV a fejléccel együtt, az újratöltés és a statisztika működött.
- A gyorskeresés eredményoldalán 320, 390, 768, 1024 és 1440 képpontos szélességnél nem jelent meg vízszintes túlfutás. A telefonos és az asztali elrendezést Chromiumban ellenőriztem.
- Élő, 10 soros keresésnél mind a 10 sor feldolgozása befejeződött. A Michael Townley név több valós személyt és egy karaktert adott vissza. A karakterhez tartozó átirányítás szűrése után a játék ismertetője már nem jelent meg személyleírásként.
- Az első élő próbán hibás névcímke miatt a Cristiano Ronaldo találatok között egy baseballjátékos szerepelt. A szócikkcím ellenőrzésének beépítése után a megismételt próbán csak a labdarúgó jelent meg. A külső API külön ellenőrzéskor forgalmi korlátot is jelzett.
- Az 50 soros teszt helyi módban futott. Az élő források teljes lefedettségét, az 50 külön névre mért hálózati teljesítményt és a publikus tárhelyet nem ellenőriztem. A helyi névjegyzék saját elemeire végzett próba az algoritmus működését méri, nem igazolja minden név és névváltozat helyességét.

## Szabályzatsúgó

A kibővített tesztcsomag mind a 11 tesztje sikeres. A fórumról lekért 159 szabálypont minden azonosítója és változata egyezett az összefoglalókéval. A mentett mutatóban mind a 159 pontos cím a megfelelő pontot adta elsőként. A teszt 18 kérdésre ellenőrzi az első találatot, továbbá ellenőrzi a többértelmű kérdés kezelését, az ismeretlen pontot és a módosított forrás felismerését.

A Chromium-próba élő fórumkapcsolattal ellenőrizte a boltrablást, a teljes szabálypont lenyitását, a hivatkozásos másolást és a rablástípus kiválasztását. Szimulált hálózati hibánál a mentett változat 360 képpontos nézetben is megjelenítette a választ. A teszt nem fedi le az összes magyar megfogalmazást és kivételt.

## Helyi AI

A 15 automatikus teszt és a böngészős ellenőrzés sikeres. A böngészőteszt szimulált AI-kieséskor is ellenőrzi a gyorskereső használhatóságát. A helyi Qwen3 4B processzoron futott. A szabad szöveges próbaválasz tévesen kezdő szintet feltételezett. A kiadott változatban a modell forrásrészleteket választhat, a saját maga által írt válasz nem jelenhet meg.

Az élő Chromium-próba során a Discordon szerzett információ a 3.1-es pontot adta (20,2 mp), a három civil ATM-rablása a 15.9-es és 15.7-es pontot (14,8 mp), a kétfős közért kérdése pedig a 15.6-os pontot (12,2 mp). Ezek egyedi mérések, nem garantált válaszidők.

## Vercelre szánt böngészős AI

17 sikeres egységteszt. Statikus kiszolgálón, Chromiumban a géptől való távollét az 5.11., az előző napi halál megbosszulása a 3.3., a boltrablás a 15.6., a civil ATM-rablás a 15.9. és 15.7. pontot adta. Az idegen témájú kérdésre a súgó bizonytalan egyezést jelzett. A folyamat nem indított POST kérést. A modell betöltésének szimulált hibája mellett a gyorskeresés sikerült. Asztali és 360 képpont széles nézetben is futott próba. Az első válasz ezen a kapcsolaton kb. 4,8 másodperc, a következők 0,13–0,14 másodperc alatt érkeztek. A tényleges Vercel-telepítést nem vizsgáltuk.
