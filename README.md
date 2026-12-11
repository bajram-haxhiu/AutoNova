# AutoNova – Frontend Project

## 1. Pershkrimi
AutoNova eshte nje projekt frontend per faqen e nje salloni automjetesh. Faqja do t'u mundesoje vizitoreve te eksplorojne automjete, te filtrojne katalogun, te krahasojne modele dhe te dergojne kerkesa demonstrative per konsultim ose test drive.

**Moto:** “Çdo makine, nje udhetim qe te perket.”

## 2. Teknologjite
- HTML5 – struktura e faqeve.
- CSS3 – pamja vizuale dhe responsive design.
- JavaScript – nderveprimet dhe menaxhimi i te dhenave.
- Bootstrap – grid dhe komponente responsive (do te integrohet ne detyrat perkatese).

Projekti eshte frontend-only. Formularet do te demonstrojne validimin dhe konfirmimin ne nderfaqe; nuk do te dergojne te dhena ne server pa nje backend.

## 3. Struktura e dosjeve

```text
AutoNova/
├── index.html
├── pages/
│   ├── vehicles.html
│   ├── categories.html
│   ├── vehicle.html
│   ├── compare.html
│   ├── test-drive.html
│   ├── consultation.html
│   ├── financing.html
│   ├── after-sales.html
│   ├── about.html
│   └── contact.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── vehicle-catalog.js
│   ├── categories.js
│   ├── vehicle-detail.js
│   ├── vehicle-compare.js
│   ├── test-drive-validation.js
│   ├── buyer-preferences.js
│   ├── financing-data.js
│   └── warranty-data.js
├── data/
│   ├── vehicles-data.js
│   └── categories-data.js
└── assets/
    ├── images/
    │   ├── vehicles/
    │   ├── showroom/
    │   └── team/
    └── icons/
```

## 4. Rregullat e emertimit
- Perdorim emra te vegjel dhe te kuptueshem per skedaret.
- Perdorim `kebab-case` per emrat me disa fjale, p.sh. `test-drive.html`.
- Faqet HTML vendosen te `pages/`, perveç `index.html` qe eshte ne rrenjen e projektit.
- CSS vendoset te `css/`, JavaScript te `js/`, te dhenat te `data/` dhe fotografite te `assets/images/`.
- `vehicles-data.js` eshte burimi i perbashket i te dhenave per katalogun, detajet dhe krahasimin. Te dhenat e çmimeve, disponueshmerise dhe certifikimeve duhen verifikuar para publikimit.

## 5. Si hapet projekti lokalisht

### Menyra 1 – VS Code Live Server
1. Shkarko dhe nxirr (Extract) `Project_Structure.zip`.
2. Hap dosjen `AutoNova` ne Visual Studio Code.
3. Instalo/aktivizo extension-in **Live Server** nese nuk e ke.
4. Kliko me te djathten mbi `index.html`.
5. Zgjidh **Open with Live Server**.

### Menyra 2 – Shfletuesi
Mund te hapesh `index.html` direkt me Chrome, Edge ose Firefox. Megjithate, gjate zhvillimit rekomandohet Live Server per rifreskim me te lehte dhe per te shmangur disa kufizime te shfletuesit.

## 6. Kontrolli fillestar
- Kontrollo qe `index.html` hapet pa gabime.
- Kontrollo qe skedari `css/styles.css` ngarkohet.
- Hap Developer Tools ne shfletues (`F12`) dhe kontrollo Console.
- Mbaji emrat dhe rruget e skedareve te njejta kur shton kod ne detyrat e ardhshme.

## 7. Shenim
Ky eshte skeleti fillestar i projektit. Skedaret permbajne strukture baze ose komente orientuese; funksionalitetet dhe dizajni do te shtohen gradualisht ne detyrat pasuese.
