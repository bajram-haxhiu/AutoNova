# Checklist testimi — rezultate reale

| Kontrolli | Rezultati |
|---|---|
| Sintaksa JavaScript (node --check, të gjithë skedarët JS/data) | PASS |
| Lidhjet lokale href/src në 11 faqet HTML | PASS — asnjë skedar i referuar nuk mungon |
| Inventari | PASS — 20 automjete, 12 marka, ID unike |
| Filtrim i të dhënave BMW + SUV | PASS — 1 rezultat në testin Node, jo në UI |
| Aritmetika 0% (35,000 EUR, 20% parapagim, 60 muaj) | PASS — 466.67 EUR, kontroll i pavarur i formulës |
| Chromium / Playwright | Bllokuar — ERR_BLOCKED_BY_ADMINISTRATOR gjatë navigimit |
| Shkarkimi i fotos Pexels | Bllokuar — DNS/URL e paaksesueshme |
| Verifikimi i fotove, licencave dhe galerive | Nuk u krye |
| 3D GLB/GLTF dhe rotacion real | Nuk është implementuar; alternativë fotografike |
| Teste UI: navigim, filtra, renditje, kategori, detaje, krahasim, preferenca, LocalStorage, gjuhë, formularë, studio | Nuk u kryen për shkak të bllokimit të shfletuesit |
| Viewport 1920/1440/1024/768/390/320 dhe screenshot | Nuk u verifikuan |
| Console runtime | Nuk u verifikua; sintaksa nuk garanton mungesën e gabimeve runtime |

Para prezantimit kontrollo të gjitha funksionet në VS Code Live Server dhe fotografinë e secilit model. Testet statike nuk zëvendësojnë testet end-to-end.
