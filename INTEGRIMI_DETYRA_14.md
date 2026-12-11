# AutoNova — Integrimi i detyrave 1–14

## Nisja e projektit

1. Shpaketo arkivin.
2. Hap folderin `AutoNova/Project_Structure` në Visual Studio Code.
3. Hap `index.html` me Live Server.
4. Kërkohet internet për bibliotekat CDN dhe fotografitë e jashtme.

## Integrimi

- Baza: `AutoNova_Showroom_Final(1).zip` (detyrat 1–7).
- Detyra 8: kategoritë dinamike, `categories.html`, `categories-data.js`, `categories.js`.
- Detyra 9: katalogu me 62 automjete dhe 25 marka, `vehicles.html`, `vehicles-data.js`, `vehicle-catalog.js`.
- Detyra 10: `vehicle.html`, `vehicle-detail.js`.
- Detyra 11: `Vehicle_Gallery_UI.html`, `gallery.js`.
- Detyra 12: `Vehicle_Data_Guide.md`, `Certification_UI.html`.
- Detyra 13: `compare.html`, `vehicle-compare.js`.
- Detyra 14: `main.js`, `Interactive_UI.html`.
- Përditësuar `enhancements.js` për maksimum dy automjete në krahasim.
- Shtuar lidhje për galerinë dhe certifikimet në detajet e automjetit dhe në footer; demonstrimi i navigimit është gjithashtu në footer.
- Shtuar `css/interactive-accessibility.css` për fokusin dhe lëvizjen në menunë mobile. CSS-i origjinal `styles.css` është ruajtur.
- Ruajtur pesë modelet GLB dhe autosallonin origjinal. Arkivi i vjetër i brendshëm `Project_Structure.zip` është hequr për të shmangur ngatërrimin me versionin aktual.
- Riformatuar skedarët e vjetër HTML/JS që ishin të ngjeshur.

## Kontrolli dhe kufizimet

- Kontrolli i sintaksës së skedarëve JavaScript me Node.js: kaluar.
- Inventari: 62 ID unike, 25 marka, 8 kategori (me mbivendosje).
- Kontrolli i lidhjeve lokale statike në HTML: kaluar.
- Të dhënat e inventarit, çmimet dhe disa specifikime janë demonstrative. Përmasat e pakonfirmuara nuk janë sajuar. Regjistri i certifikimeve nuk përmban dokumente të verifikuara.
- Fotografitë e jashtme dhe miratimi i tyre nuk janë verifikuar përfundimisht; disa modele nuk kanë foto.
- Testimi në Chromium u bllokua me ERR_BLOCKED_BY_ADMINISTRATOR. Testimi vizual, 3D dhe ndërveprimet me tastierë duhet të kontrollohen në Live Server.
