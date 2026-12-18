'use strict';

window.CATEGORIES = [
    {
        key: 'Premium',
        en: 'Premium models',
        sq: 'Modele premium',
        coverId: '3',
        description: [
            'Refined comfort and quality',
            'Komoditet dhe cilësi e rafinuar'
        ],
        matches: car => car.collection === 'Premium'
    },
    {
        key: 'Budget',
        en: 'Affordable models',
        sq: 'Modele të përballueshme',
        coverId: '63',
        description: [
            'Affordable vehicles under €10,000',
            'Automjete ekonomike nën 10 000 €'
        ],
        matches: car => car.collection === 'Budget'
    },
    {
        key: 'Electric',
        en: 'Electric vehicles',
        sq: 'Automjete elektrike',
        coverId: '13',
        description: [
            'Fully electric driving',
            'Udhëtime me motor plotësisht elektrik'
        ],
        matches: car => car.collection === 'Electric'
    },
    {
        key: 'SUV',
        en: 'SUV',
        sq: 'SUV',
        coverId: '59',
        description: [
            'Space for every journey',
            'Hapësirë për çdo udhëtim'
        ],
        matches: car => car.collection === 'SUV'
    },
    {
        key: 'Sports',
        en: 'Sports models',
        sq: 'Modele sportive',
        coverId: '99',
        description: [
            'Performance-focused driving',
            'Drejtim me fokus te performanca'
        ],
        matches: car => car.collection === 'Sports'
    },
    {
        key: 'Family',
        en: 'Family models',
        sq: 'Modele familjare',
        coverId: '128',
        description: [
            'Space and practicality for everyday journeys',
            'Hapësirë dhe prakticitet për udhëtimet e përditshme'
        ],
        matches: car => car.collection === 'Family'
    }
];

window.NovaCategories = {
    keysFor: car => window.CATEGORIES
        .filter(category => category.matches(car))
        .map(category => category.key),

    matches: (car, key) => !key ||
        window.CATEGORIES.some(category =>
            category.key === key && category.matches(car)
        )
};