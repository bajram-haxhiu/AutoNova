# AutoNova — Udhëzuesi i të dhënave të automjeteve

**Detyra 12 – Certifikimet dhe testimi**  
Versioni: 1.0 · 03.12.2026 (data e udhëzuesit, jo data e certifikimit)

## 1. Qëllimi

AutoNova është projekt demonstrativ. Katalogu `data/vehicles-data.js` identifikon modelet, por çmimet, pajisjet, kilometrat dhe specifikimet e tij nuk përbëjnë prova certifikimi. Faqja `pages/Certification_UI.html` shfaq vetëm pretendime të mbështetura nga dokumente të kontrolluara. Mungesa e dokumentacionit nuk nënkupton se automjeti ka dështuar në test apo nuk është i certifikuar.

## 2. Fushat e dokumentacionit

| Fusha | Tipi | Përshkrimi |
|---|---|---|
| `documentId` | string | Identifikues unik i dokumentit |
| `documentTitle` | string | Titulli i dokumentit ose raportit të testimit |
| `documentType` | string | Lloji: homologim, kontroll teknik, test sigurie, etj. |
| `sourceName` | string | Institucioni ose botuesi përgjegjës |
| `sourceUrl` | string | Adresë HTTPS e dokumentit të aksesueshëm |
| `issuedDate` | string | Data e dokumentit, YYYY-MM-DD |
| `reviewedDate` | string | Data kur dokumenti është kontrolluar |
| `scope` | string | `model` ose `vehicle` |
| `vehicleId` | string | ID ekzistuese në katalog |
| `brand`, `model`, `year` | string/string/number | Identiteti i modelit të mbuluar |
| `variant` | string | Varianti i saktë i mbuluar nga dokumenti |
| `vehicleIdentifier` | string/null | Identifikues i njësisë individuale, i kontrolluar nga përgjegjësi; jo për publikim |
| `claimSq`, `claimEn` | string | Pretendimi i mbështetur, në shqip dhe anglisht |
| `evidenceLocator` | string | Faqja, seksioni ose tabela që mbështet pretendimin |
| `verified` | boolean | `true` vetëm pas kontrollit njerëzor të dokumentit dhe përputhjes |

## 3. Shembull i strukturës së regjistrimit

Ky është model bosh, jo certifikim real. Nuk duhet shfaqur si pretendim.

```json
{
    "documentId": null,
    "documentTitle": null,
    "documentType": null,
    "sourceName": null,
    "sourceUrl": null,
    "issuedDate": null,
    "reviewedDate": null,
    "scope": null,
    "vehicleId": null,
    "brand": null,
    "model": null,
    "year": null,
    "variant": null,
    "vehicleIdentifier": null,
    "claimSq": null,
    "claimEn": null,
    "evidenceLocator": null,
    "verified": false
}
```

## 4. Rregullat e verifikimit

1. Merr dokumentin origjinal nga institucioni përgjegjës dhe kontrollo burimin, datën, vlefshmërinë dhe seksionin përkatës.
2. Për testet e modelit, kontrollo gjeneratën, vitin, variantin dhe konfigurimin. Mos ia atribuo një njësie individuale rezultatin e modelit.
3. Për dokumentet individuale, kontrollo identitetin real të automjetit. ID-ja e katalogut është vetëm identifikues i brendshëm, jo VIN. Mos publiko VIN ose dokumente private.
4. Formulo pretendimin vetëm brenda kufijve të dokumentit. Mos nxirr përfundime të përgjithshme nga një test i vetëm.
5. Vendos `verified: true` vetëm pas shqyrtimit njerëzor. Kontrolli automatik i fushave nuk vërteton autenticitetin e dokumentit.
6. Dokumentet e skaduara, të revokuara ose të papërputhshme hiqen nga regjistri i miratuar. Rishiko regjistrin kur ndryshon burimi.
7. Nëse mungon ndonjë fushë e detyrueshme ose dokumenti, shfaq “Informacioni mungon / i pakonfirmuar”, jo një rezultat të sajuar.

## 5. Integrimi

- Vendos `Certification_UI.html` te `Project_Structure/pages/`.
- Faqja përdor `../data/vehicles-data.js`, `../css/styles.css` dhe `../js/main.js` të projektit.
- Regjistri `approvedDocuments` brenda HTML është qëllimisht bosh: asnjë raport certifikimi i lidhur me inventarin demonstrativ nuk është miratuar në këtë dorëzim.
- Për dokumentet individuale, katalogu aktual nuk përmban identifikues real të njësisë; prandaj ato nuk mund të shfaqen deri në shtimin e identifikuesit të kontrolluar `vehicleIdentifier` në të dhënat përkatëse dhe përputhjen me dokumentin.
- Për të hapur faqen e një automjeti përdor `Certification_UI.html?id=1` (zëvendëso 1 me ID-në përkatëse).
- Nuk kërkohet ndryshim i CSS-it apo i katalogut për këtë dorëzim.

## 6. Testet e pranimit

| Rasti | Rezultati i pritshëm |
|---|---|
| Zgjedhje e çdo automjeti nga katalogu | Shfaqet identiteti i saktë i modelit |
| Regjistër bosh | Informacioni shënohet si i pakonfirmuar |
| ID e panjohur | Mesazh gabimi, pa pretendime |
| Dokument i paverifikuar ose me fushë bosh | Nuk shfaqet pretendimi |
| Dokument për model tjetër | Nuk shfaqet pretendimi |
| Dokument individual pa identitet të përputhur | Nuk shfaqet pretendimi |
| Dokument i miratuar, i plotë dhe i përputhur | Shfaqen pretendimi, burimi, data dhe mbulimi |
| Ndërrim gjuhe | Ndërfaqja dhe mesazhet përkthehen |
| Tastierë dhe ekran i vogël | Përzgjedhja dhe lidhjet mbeten të përdorshme |

Testet funksionale nuk zëvendësojnë kontrollin real të dokumentacionit të automjeteve.
