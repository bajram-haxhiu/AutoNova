# AutoNova – fotografitë e automjeteve

Ky version ruan të 141 automjetet dhe gjithë projektin origjinal. 121 automjete kishin `photo: null`; tani kanë identifikues individualë dhe kërkime sipas modelit, vitit, gjeneratës e variantit. 20 identifikuesit ekzistues ruhen. Fotot lokale kanë përparësi, pastaj burimet origjinale dhe Wikimedia Commons.

## Hapja

1. Shpaketo ZIP-in plotësisht.
2. Hape `AutoNova/Project_Structure/index.html` ose përdor Live Server në VS Code.
3. Me internet, fotografitë kërkohen automatikisht kur kartat hyjnë në ekran. Nëse nuk gjendet foto që plotëson kriteret, mbetet njoftimi i mungesës.

## Ruajtja e fotografive në kompjuter (Windows)

1. Sigurohu që Python 3 është i instaluar.
2. Hap `SHKARKO_FOTOT.bat` brenda `Project_Structure`, me internet aktiv. Alternativisht në terminal: `python tools/download_photos.py`.
3. Skedari shkarkon fotot e mundshme në `assets/images/vehicles/photos/` dhe përditëson `data/local-photos.js`. Mund të rifillohet; fotot e ruajtura nuk shkarkohen përsëri.
4. Hape `PHOTO_REVIEW.html` për të kontrolluar imazhet, modelin, gjeneratën dhe burimet; `PHOTO_DOWNLOAD_REPORT.csv` tregon çfarë u shkarkua dhe çfarë mungon.
5. Rifresko website-in. Fotografitë e ruajtura lokalisht nuk kërkojnë internet për t'u shfaqur.

## Saktësia dhe licenca

Kërkimi përdor metadata të Wikimedia Commons. Rezultatet janë kandidatë për fotografi të familjes së modelit; nuk janë verifikuar vizualisht dhe nuk garantojnë ngjyrën, versionin, vitin e saktë apo automjetin konkret. Nuk zëvendësohen me imazhe të makinave të tjera në mënyrë të pakushtëzuar. Për çdo rezultat kontrollo faqen e burimit, autorin dhe kushtet e licencës para publikimit. Burimet ekzistuese Pexels ruhen. Shkarkimi lokal nuk u ekzekutua në mjedisin e përgatitjes, sepse lidhja DNS me Pexels/Wikimedia nuk funksionoi. Asnjë fotografi e re nuk pretendohet e shkarkuar apo e verifikuar.
